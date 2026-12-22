"""Turn the raw Eurostat files into the dataset the page reads (data/budget.js and .json).

Run from the project root:  python3 -I scripts/build_data.py

Perimeter: all public administrations (S13 = State and central bodies S1311,
local authorities S1313, social security funds S1314), consolidated.
Amounts are in billions of euros (Md€).
"""
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import jsonstat  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
OUT = ROOT / "site" / "data"
WINDOW = 10  # number of years shown; the charts are drawn for about this many bars
SUBSECTORS = {"etat": "S1311", "secu": "S1314", "local": "S1313"}

cofog = jsonstat.load(RAW / "cofog.json")
main = jsonstat.load(RAW / "main.json")
taxes = jsonstat.load(RAW / "taxes.json")
debt = jsonstat.load(RAW / "debt.json")
gdp = jsonstat.load(RAW / "gdp.json")


def complete(y):
    """A year is shown once every source has it (spending by function comes last, around March of y+2)."""
    return all(v is not None for v in (
        cofog.get(na_item="TE", sector="S13", cofog99="TOTAL", time=y),
        main.get(na_item="TE", sector="S13", time=y),
        taxes.get(na_item="D211", sector="S13", time=y),
        debt.get(unit="MIO_EUR", time=y),
        gdp.get(time=y),
    ))


_years = sorted(y for y in cofog.labels["time"] if complete(y))
YEARS = _years[-WINDOW:]


def bn(x):
    return round(x / 1000, 3)


# ---------------------------------------------------------------- spending
# Each category: id, COFOG codes, children (id, codes). Labels live in the page.
SPENDING = [
    ("retraites", [("vieillesse", ["GF1002"]), ("reversion", ["GF1003"])]),
    ("sante", [("hopital", ["GF0703"]), ("ville", ["GF0702"]), ("medicaments", ["GF0701"]),
               ("prevention", ["GF0704", "GF0705", "GF0706"])]),
    ("social", [("maladie", ["GF1001"]), ("famille", ["GF1004"]), ("chomage", ["GF1005"]),
                ("pauvrete", ["GF1007"]), ("logement_aides", ["GF1006"]), ("social_autre", ["GF1008", "GF1009"])]),
    ("education", [("primaire", ["GF0901"]), ("secondaire", ["GF0902"]), ("superieur", ["GF0903", "GF0904"]),
                   ("edu_autre", ["GF0905", "GF0906", "GF0907", "GF0908"])]),
    ("economie", [("transports", ["GF0405"]), ("entreprises", ["GF0401"]), ("energie", ["GF0403"]),
                  ("recherche_appliquee", ["GF0408"]), ("agriculture", ["GF0402"]),
                  ("eco_autre", ["GF0404", "GF0406", "GF0407", "GF0409"])]),
    ("defense", [("armees", ["GF02"]), ("police", ["GF0301"]), ("justice", ["GF0303", "GF0304"]),
                 ("pompiers", ["GF0302"]), ("securite_autre", ["GF0305", "GF0306"])]),
    ("interets", []),  # GF0107, no breakdown
    ("autres", [("administration", ["GF0101", "GF0103", "GF0106", "GF0108"]),
                ("recherche", ["GF0104", "GF0105"]), ("aide_dev", ["GF0102"]),
                ("environnement", ["GF05"]), ("amenagement", ["GF06"]), ("culture", ["GF08"])]),
]
INTEREST = ["GF0107"]


def spending_by_category(get):
    """get(code) -> Md€. Returns {cat: {"v": total, "c": {child: v}}}."""
    out = {}
    for cat, children in SPENDING:
        if cat == "interets":
            out[cat] = {"v": sum(get(c) for c in INTEREST), "c": {}}
            continue
        kids = {cid: sum(get(c) for c in codes) for cid, codes in children}
        out[cat] = {"v": sum(kids.values()), "c": kids}
    return out


def add_to(cats, cat, child, amount):
    cats[cat]["c"][child] += amount
    cats[cat]["v"] += amount


# ---------------------------------------------------------------- revenue
def tax(item, sector, year):
    return taxes.get(na_item=item, sector=sector, time=year, default=0.0)


def m(item, sector, year):
    return main.get(na_item=item, sector=sector, time=year, default=0.0)


def received_from_gov(sector, year):
    """Transfers and property income paid to `sector` by the other subsectors (gross)."""
    total = 0.0
    for other in SUBSECTORS.values():
        if other != sector:
            total += sum(m(f"{t}PAY_{sector}", other, year) for t in ("D4", "D7", "D9"))
    return total


def paid_to_gov(sector, year):
    return sum(m(f"{t}PAY_{other}", sector, year)
               for t in ("D4", "D7", "D9") for other in SUBSECTORS.values() if other != sector)


def revenue_by_category(sector, year, consolidated):
    """Own revenue of a sector (or of S13) split into the site's categories (Md€)."""
    t = lambda item: tax(item, sector, year)  # noqa: E731
    total_taxes = t("D2") + t("D5") + t("D91")
    household_income = t("D51A_C1")
    # CSG and CRDS are recorded as taxes on household income received by social security
    csg = tax("D51A_C1", "S1314", year) if sector in ("S13", "S1314") else 0.0
    ir = household_income - csg
    corp = t("D51B_C2")
    vat = t("D211")
    other_taxes_total = total_taxes - vat - household_income - corp
    others = {
        "foncier": t("D29A"),
        "salaires": t("D29C"),
        "energie": t("D214A"),
        "immobilier": t("D214C"),
        "successions": t("D91"),
        "assurances": t("D214G"),
    }
    others["impots_autre"] = other_taxes_total - sum(others.values())
    contrib = {
        "employeurs": t("D611"),
        "salaries": t("D613") + t("D614") - t("D61SC"),
        "imputees": t("D612"),
    }
    tr = m("TR", sector, year)
    received = 0.0 if consolidated else received_from_gov(sector, year)
    non_tax_total = tr - total_taxes - t("D61") - received
    sales = m("P11_P12_P131", sector, year)
    prop = m("D4REC", sector, year) - (0.0 if consolidated else sum(
        m(f"D4PAY_{sector}", o, year) for o in SUBSECTORS.values() if o != sector))
    non_tax = {"ventes": sales, "patrimoine": prop}
    non_tax["transferts"] = non_tax_total - sales - prop
    cats = {
        "cotisations": {"v": t("D61"), "c": contrib},
        "csg": {"v": csg, "c": {}},
        "tva": {"v": vat, "c": {}},
        "ir": {"v": ir, "c": {}},
        "is": {"v": corp, "c": {}},
        "autres_impots": {"v": other_taxes_total, "c": others},
        "non_fiscal": {"v": non_tax_total, "c": non_tax},
    }
    return cats, received


def scale(cats, k=1 / 1000):
    return {cid: {"v": round(c["v"] * k, 3), "c": {kid: round(v * k, 3) for kid, v in c["c"].items()}}
            for cid, c in cats.items()}


# ---------------------------------------------------------------- build
def build_year(y):
    te = m("TE", "S13", y)
    tr = m("TR", "S13", y)
    deficit = -m("B9", "S13", y)

    # Consolidated spending by function; the small gap between the COFOG total and
    # total expenditure goes to general administration so that categories add up to TE.
    spend = spending_by_category(lambda c: cofog.get(na_item="TE", sector="S13", cofog99=c, time=y, default=0.0))
    gap = te - cofog.get(na_item="TE", sector="S13", cofog99="TOTAL", time=y)
    add_to(spend, "autres", "administration", gap)

    rev, _ = revenue_by_category("S13", y, consolidated=True)
    rev["emprunt"] = {"v": deficit, "c": {}}

    # Who receives each revenue category (own revenue per subsector)
    flows = {}
    for key, sector in SUBSECTORS.items():
        own, received = revenue_by_category(sector, y, consolidated=False)
        paid = paid_to_gov(sector, y)

        def direct(code, sector=sector):
            te_f = cofog.get(na_item="TE", sector=sector, cofog99=code, time=y, default=0.0)
            out = sum(cofog.get(na_item=f"{t}_{o}", sector=sector, cofog99=code, time=y, default=0.0)
                      for t in ("D4", "D7", "D9") for o in SUBSECTORS.values() if o != sector)
            return te_f - out

        sp = spending_by_category(direct)
        # Balance the node: direct spending + transfers paid = total expenditure
        residual = m("TE", sector, y) - paid - sum(c["v"] for c in sp.values())
        add_to(sp, "autres", "administration", residual)
        flows[key] = {
            "revenue": {cid: round(c["v"] / 1000, 3) for cid, c in own.items()},
            "borrowing": bn(-m("B9", sector, y)),
            "transfers_net": bn(received - paid),  # > 0: receives more than it pays
            "spending": {cid: round(c["v"] / 1000, 3) for cid, c in sp.items()},
            "total_spending": bn(m("TE", sector, y)),
            "total_revenue": bn(m("TR", sector, y)),
        }

    # Split of each consolidated revenue category among subsectors (for "who receives it")
    receivers = {}
    for cid in rev:
        if cid == "emprunt":
            receivers[cid] = {k: flows[k]["borrowing"] for k in SUBSECTORS}
        else:
            receivers[cid] = {k: flows[k]["revenue"][cid] for k in SUBSECTORS}

    return {
        "gdp": bn(gdp.get(time=y)),
        "spending_total": bn(te),
        "revenue_total": bn(tr),
        "deficit": bn(deficit),
        "interest": bn(sum(cofog.get(na_item="TE", sector="S13", cofog99=c, time=y) for c in INTEREST)),
        "debt": bn(debt.get(unit="MIO_EUR", time=y)),
        "debt_pc_gdp": debt.get(unit="PC_GDP", time=y),
        "spending": scale(spend),
        "revenue": scale(rev),
        "receivers": receivers,
        "flows": flows,
    }


def check(data):
    for y, d in data["years"].items():
        s = sum(c["v"] for c in d["spending"].values())
        r = sum(c["v"] for c in d["revenue"].values())
        assert abs(s - d["spending_total"]) < 0.05, (y, s, d["spending_total"])
        assert abs(r - d["spending_total"]) < 0.05, (y, r, d["spending_total"])
        for cid, c in list(d["spending"].items()) + list(d["revenue"].items()):
            if c["c"]:
                assert abs(sum(c["c"].values()) - c["v"]) < 0.05, (y, cid)
        for k, f in d["flows"].items():
            inflow = sum(f["revenue"].values()) + f["borrowing"] + max(f["transfers_net"], 0)
            outflow = sum(f["spending"].values()) + max(-f["transfers_net"], 0)
            assert abs(inflow - outflow) < 0.05, (y, k, inflow, outflow)
        net = sum(f["transfers_net"] for f in d["flows"].values())
        assert abs(net) < 1.0, (y, "transfers do not cancel", net)


def main_():
    data = {
        "meta": {
            "source": "Eurostat (gov_10a_exp, gov_10a_main, gov_10a_taxag, gov_10dd_edpt1, nama_10_gdp)",
            "updated": {"cofog": cofog.updated, "main": main.updated, "taxes": taxes.updated,
                        "debt": debt.updated, "gdp": gdp.updated},
            "years": YEARS,
        },
        "years": {y: build_year(y) for y in YEARS},
    }
    check(data)
    out = OUT
    text = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    (out / "budget.json").write_text(text)
    (out / "budget.js").write_text("window.BUDGET = " + text + ";\n")
    d = data["years"][YEARS[-1]]
    print(f"{YEARS[-1]}: spending {d['spending_total']:.1f}  revenue {d['revenue_total']:.1f}  "
          f"deficit {d['deficit']:.1f}  interest {d['interest']:.1f}  debt {d['debt_pc_gdp']}% GDP")
    for k, f in d["flows"].items():
        print(f"  {k:5s} revenue {sum(f['revenue'].values()):6.1f}  borrowing {f['borrowing']:6.1f}  "
              f"transfers {f['transfers_net']:6.1f}  spending {sum(f['spending'].values()):6.1f}")
    print(f"wrote {out/'budget.js'} ({len(text)//1024} KB)")


if __name__ == "__main__":
    main_()
