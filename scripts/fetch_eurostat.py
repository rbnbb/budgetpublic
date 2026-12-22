"""Download the Eurostat series the site needs into data/raw/ (JSON-stat 2.0).

Run from the project root:  python3 -I scripts/fetch_eurostat.py
Only the standard library is used.
"""
import datetime
import json
import pathlib
import urllib.request

BASE = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/"
# Enough past years for the ten-year window of build_data.py, whatever the latest year is
THIS_YEAR = datetime.date.today().year
YEARS = [str(y) for y in range(THIS_YEAR - 13, THIS_YEAR)]
SECTORS = ["S13", "S1311", "S1313", "S1314"]
RAW = pathlib.Path(__file__).resolve().parent.parent / "data" / "raw"

REQUESTS = {
    # Spending by function (COFOG), every function, per subsector, plus the part of it
    # that is a transfer to another subsector (to avoid double counting in the flows view)
    "cofog": ("gov_10a_exp", dict(
        geo="FR", unit="MIO_EUR", sector=SECTORS,
        na_item=["TE"] + [f"{t}_{s}" for t in ("D4", "D7", "D9") for s in ("S1311", "S1313", "S1314")],
    )),
    # Main aggregates: totals, balance, interest, transfers within government
    "main": ("gov_10a_main", dict(geo="FR", unit="MIO_EUR", sector=SECTORS)),
    # Taxes and social contributions in detail, by receiving subsector
    "taxes": ("gov_10a_taxag", dict(geo="FR", unit="MIO_EUR", sector=SECTORS + ["S212"])),
    # Maastricht gross debt
    "debt": ("gov_10dd_edpt1", dict(geo="FR", unit=["MIO_EUR", "PC_GDP"], na_item="GD", sector="S13")),
    # GDP at current prices
    "gdp": ("nama_10_gdp", dict(geo="FR", unit="CP_MEUR", na_item="B1GQ")),
}


def url_for(dataset, params):
    parts = ["format=JSON", "lang=EN"]
    for key, values in params.items():
        for v in values if isinstance(values, list) else [values]:
            parts.append(f"{key}={v}")
    parts += [f"time={y}" for y in YEARS]
    return BASE + dataset + "?" + "&".join(parts)


def main():
    RAW.mkdir(parents=True, exist_ok=True)
    for name, (dataset, params) in REQUESTS.items():
        url = url_for(dataset, params)
        with urllib.request.urlopen(url, timeout=180) as resp:
            payload = json.load(resp)
        out = RAW / f"{name}.json"
        out.write_text(json.dumps(payload))
        print(f"{name:6s} {dataset:15s} updated {payload.get('updated')}  {len(payload.get('value', {}))} values")


if __name__ == "__main__":
    main()
