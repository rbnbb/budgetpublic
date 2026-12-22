(() => {
  'use strict';

  const DATA = window.BUDGET;
  const YEARS = DATA.meta.years;
  const FIRST = YEARS[0];
  const LAST = YEARS[YEARS.length - 1];
  const NS = 'http://www.w3.org/2000/svg';

  // ------------------------------------------------------------------ vocabulary
  const C = {
    orange: '#ec7c0e', brique: '#b4514b', rose: '#de77ab', bleu: '#3c8ae7',
    vert: '#37a585', violet: '#876cca', ocre: '#c69612', gris: '#5d646d',
  };
  const OFF = '#252a30';
  const OFF_LINE = '#323840';
  const BG = '#171a1f';
  const MUTED = '#9ba1a9';

  const ADMINS = {
    secu: { label: 'Sécurité sociale', color: '#a3a9b1', by: 'par la Sécurité sociale' },
    etat: { label: 'État', color: '#d9d5cc', by: 'par l’État' },
    local: { label: 'Collectivités locales', color: '#6c737c', by: 'par les collectivités locales' },
  };
  const ADMIN_ORDER = ['secu', 'etat', 'local'];

  const SPEND = {
    id: 'dep', key: 'spending', root: 'Toutes les dépenses',
    order: ['retraites', 'sante', 'social', 'education', 'economie', 'defense', 'interets', 'autres'],
    cats: {
      retraites: { label: 'Retraites', to: 'aux retraites', color: C.orange,
        desc: 'Pensions de retraite et de réversion, tous régimes, y compris les fonctionnaires.',
        kids: { vieillesse: 'Pensions de retraite', reversion: 'Pensions de réversion' } },
      sante: { label: 'Santé', to: 'à la santé', color: C.brique,
        desc: 'Soins remboursés et hôpital public, surtout par l’Assurance maladie.',
        kids: { hopital: 'Hôpital', ville: 'Médecins et soins de ville', medicaments: 'Médicaments et matériel', prevention: 'Prévention et recherche' } },
      social: { label: 'Autres prestations sociales', to: 'aux autres prestations sociales', color: C.rose,
        desc: 'Allocations versées aux ménages, hors retraites et soins.',
        kids: { maladie: 'Arrêts maladie et invalidité', famille: 'Famille et enfants', chomage: 'Chômage', pauvrete: 'Pauvreté et exclusion', logement_aides: 'Aides au logement', social_autre: 'Autres' } },
      education: { label: 'Éducation', to: 'à l’éducation', color: C.bleu,
        desc: 'Écoles, collèges, lycées et universités.',
        kids: { primaire: 'Maternelle et primaire', secondaire: 'Collège et lycée', superieur: 'Enseignement supérieur', edu_autre: 'Cantines, transport scolaire et autres' } },
      economie: { label: 'Économie et transports', to: 'à l’économie et aux transports', color: C.vert,
        desc: 'Routes et rail, aides aux entreprises et à l’emploi, énergie, agriculture.',
        kids: { transports: 'Transports', entreprises: 'Emploi et aides aux entreprises', energie: 'Énergie', recherche_appliquee: 'Recherche appliquée', agriculture: 'Agriculture', eco_autre: 'Autres' } },
      defense: { label: 'Défense et sécurité', to: 'à la défense et à la sécurité', color: C.violet,
        desc: 'Armées, police, gendarmerie, justice et pompiers.',
        kids: { armees: 'Défense', police: 'Police et gendarmerie', justice: 'Justice et prisons', pompiers: 'Pompiers', securite_autre: 'Autres' } },
      interets: { label: 'Intérêts de la dette', to: 'aux intérêts de la dette', color: C.ocre,
        desc: 'Ce que coûte chaque année la dette déjà accumulée.', kids: {} },
      autres: { label: 'Autres services publics', to: 'aux autres services publics', color: C.gris,
        desc: 'Administration générale, recherche, environnement, logement, culture.',
        kids: { administration: 'Administration générale', recherche: 'Recherche fondamentale', aide_dev: 'Aide au développement', environnement: 'Environnement', amenagement: 'Logement et aménagement', culture: 'Culture, sport et loisirs' } },
    },
  };

  const REV = {
    id: 'rec', key: 'revenue', root: 'Toutes les ressources',
    order: ['cotisations', 'csg', 'tva', 'ir', 'is', 'autres_impots', 'non_fiscal', 'emprunt'],
    cats: {
      cotisations: { label: 'Cotisations sociales', from: 'des cotisations sociales', the: 'les cotisations sociales', pl: true, color: C.orange,
        desc: 'Prélevées sur les salaires et les revenus des indépendants. Elles ouvrent des droits : retraite, chômage, santé.',
        kids: { employeurs: 'Part employeur', salaries: 'Part salarié et indépendants', imputees: 'Retraites des fonctionnaires (cotisation de l’État employeur)' } },
      csg: { label: 'CSG et CRDS', from: 'de la CSG et de la CRDS', the: 'la CSG et la CRDS', pl: true, color: C.brique,
        desc: 'Prélevées sur presque tous les revenus : salaires, retraites, épargne. Entièrement versées à la Sécurité sociale.', kids: {} },
      tva: { label: 'TVA', from: 'de la TVA', the: 'la TVA', color: C.bleu,
        desc: 'Taxe sur la consommation, partagée entre l’État, la Sécurité sociale et les collectivités.', kids: {} },
      ir: { label: 'Impôt sur le revenu', from: 'de l’impôt sur le revenu', the: 'l’impôt sur le revenu', color: C.vert,
        desc: 'Payé par les ménages, y compris le prélèvement sur les revenus de l’épargne.', kids: {} },
      is: { label: 'Impôt sur les sociétés', from: 'de l’impôt sur les sociétés', the: 'l’impôt sur les sociétés', color: C.violet,
        desc: 'Impôt sur les bénéfices des entreprises.', kids: {} },
      autres_impots: { label: 'Autres impôts', from: 'des autres impôts', the: 'les autres impôts', pl: true, color: C.rose,
        desc: 'Taxe foncière, taxes sur l’énergie et les salaires, droits sur les ventes immobilières et les successions…',
        kids: { foncier: 'Taxe foncière', salaires: 'Taxes sur les salaires', energie: 'Énergie, tabac, alcool', immobilier: 'Ventes immobilières', successions: 'Successions et donations', assurances: 'Contrats d’assurance', impots_autre: 'Autres' } },
      non_fiscal: { label: 'Recettes hors impôts', from: 'des recettes hors impôts', the: 'les recettes hors impôts', pl: true, color: C.gris,
        desc: 'Ventes de services (cantines, péages, hôpitaux…), revenus du patrimoine, fonds européens.',
        kids: { ventes: 'Ventes de services', patrimoine: 'Dividendes, intérêts et loyers', transferts: 'Transferts et autres' } },
      emprunt: { label: 'Emprunt', from: 'de l’emprunt', color: C.ocre, hollow: true,
        desc: 'La part des dépenses que les recettes ne couvrent pas : le déficit, financé en empruntant.', kids: {} },
    },
  };

  const FLOW_EXTRA = {
    transferts_in: { label: 'Transferts reçus', color: C.gris },
    transferts_out: { label: 'Transferts versés', color: C.gris },
    excedent: { label: 'Excédent', color: C.gris },
  };

  const UNITS = [
    { id: 'pib', label: '% du PIB' },
    { id: 'md', label: 'milliards €' },
    { id: 'k', label: 'sur 1 000 €' },
  ];
  const DEFAULT_UNIT = UNITS[0].id;

  // ------------------------------------------------------------------ helpers
  const $ = (s) => document.querySelector(s);
  const nbsp = '\u202f';
  // Fira's narrow no-break space is almost invisible at large sizes: group thousands with a regular one
  const numberFormat = (opts) => {
    const f = new Intl.NumberFormat('fr-FR', opts);
    return { format: (x) => f.format(x).replace(/\u202f/g, '\u00a0') };
  };
  const nf0 = numberFormat({ maximumFractionDigits: 0 });
  const nf1 = numberFormat({ minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const nf2 = numberFormat({ minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function year(y = state.year) { return DATA.years[y]; }

  function conv(v, y = state.year, unit = state.unit) {
    const d = year(y);
    if (unit === 'k') return (v / d.spending_total) * 1000;
    if (unit === 'pib') return (v / d.gdp) * 100;
    return v;
  }

  function fmt(x, unit = state.unit) {
    const a = Math.abs(x);
    if (unit === 'md') return (a >= 100 ? nf0 : nf1).format(x) + nbsp + 'Md€';
    if (unit === 'k') return (a >= 10 ? nf0 : nf1).format(x) + nbsp + '€';
    return (a >= 0.1 || a === 0 ? nf1 : nf2).format(x) + nbsp + '%';
  }
  const fv = (v, y = state.year, unit = state.unit) => fmt(conv(v, y, unit), unit);
  const pct = (part, whole) => nf0.format(Math.round((part / whole) * 100)) + nbsp + '%';
  const md = (v) => nf0.format(Math.round(v)) + nbsp + 'Md€';

  function el(tag, attrs = {}, parent, svg = false) {
    const n = svg ? document.createElementNS(NS, tag) : document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null) continue;
      if (k === 'text') n.textContent = v;
      else if (k === 'class') n.setAttribute('class', v);
      else if (k === 'style') n.setAttribute('style', v);
      else n.setAttribute(k, v);
    }
    if (parent) parent.appendChild(n);
    return n;
  }
  const s = (tag, attrs, parent) => el(tag, attrs, parent, true);

  // Sentence built from plain strings and {b: "bold"} parts, never via innerHTML
  function sentence(node, parts) {
    node.textContent = '';
    for (const p of parts) {
      if (p == null || p === false) continue;
      if (typeof p === 'string') node.appendChild(document.createTextNode(p));
      else el('b', { text: p.b }, node);
    }
  }

  function largestRemainder(values, total) {
    const sum = values.reduce((a, b) => a + b, 0);
    if (sum <= 0) return values.map(() => 0);
    const raw = values.map((v) => (v / sum) * total);
    const out = raw.map(Math.floor);
    let rest = total - out.reduce((a, b) => a + b, 0);
    raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0])
      .slice(0, rest).forEach(([, i]) => { out[i] += 1; });
    return out;
  }

  // OKLCH lightness steps of one hue, for the parts of an opened category
  function hexToOklch(hex) {
    const lin = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    const [r, g, b] = lin;
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const q = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * q;
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * q;
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * q;
    return [L, Math.hypot(A, B), Math.atan2(B, A)];
  }
  function oklchToHex(L, Cc, h) {
    for (let c = Cc; c >= 0; c -= 0.005) {
      const A = c * Math.cos(h), B = c * Math.sin(h);
      const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
      const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
      const q = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
      const rgb = [
        4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * q,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * q,
        -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * q,
      ];
      if (rgb.every((v) => v >= -0.0005 && v <= 1.0005)) {
        return '#' + rgb.map((v) => {
          v = Math.min(1, Math.max(0, v));
          const e = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
          return Math.round(e * 255).toString(16).padStart(2, '0');
        }).join('');
      }
    }
    return '#888888';
  }
  function shades(hex, n) {
    if (n <= 1) return [hex];
    const [, c, h] = hexToOklch(hex);
    const hi = 0.86, lo = 0.5;
    return Array.from({ length: n }, (_, i) => oklchToHex(hi - ((hi - lo) * i) / (n - 1), Math.max(c, 0.09), h));
  }

  // ------------------------------------------------------------------ state & URL
  const state = { year: YEARS[YEARS.length - 1], unit: DEFAULT_UNIT, dep: null, rec: null, flux: null };

  function readHash() {
    const p = new URLSearchParams(location.hash.slice(1));
    state.year = YEARS.includes(p.get('an')) ? p.get('an') : YEARS[YEARS.length - 1];
    state.unit = UNITS.some((u) => u.id === p.get('u')) ? p.get('u') : DEFAULT_UNIT;
    state.dep = SPEND.cats[p.get('dep')] ? p.get('dep') : null;
    state.rec = REV.cats[p.get('rec')] ? p.get('rec') : null;
    state.flux = p.get('flux') || null;
  }
  function writeHash(push) {
    const p = new URLSearchParams();
    p.set('an', state.year);
    p.set('u', state.unit);
    for (const k of ['dep', 'rec', 'flux']) if (state[k]) p.set(k, state[k]);
    const h = '#' + p.toString();
    if (h === location.hash) return;
    history[push ? 'pushState' : 'replaceState'](null, '', h);
  }

  // ------------------------------------------------------------------ controls
  function renderControls() {
    const years = $('#years');
    const units = $('#units');
    years.textContent = '';
    units.textContent = '';
    const make = (box, items, current, onPick) => {
      items.forEach(({ id, label }) => {
        const b = el('button', { role: 'radio', 'aria-checked': String(id === current), tabindex: id === current ? '0' : '-1', text: label }, box);
        b.addEventListener('click', () => onPick(id));
        b.addEventListener('keydown', (e) => {
          const i = items.findIndex((x) => x.id === current);
          const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
          if (!step) return;
          e.preventDefault();
          const next = items[(i + step + items.length) % items.length].id;
          onPick(next);
          box.querySelector('[aria-checked="true"]').focus();
        });
      });
    };
    make(years, YEARS.map((y) => ({ id: y, label: y })), state.year, setYear);
    make(units, UNITS, state.unit, setUnit);
    if (years.scrollWidth > years.clientWidth) {
      const on = years.querySelector('[aria-checked="true"]');
      years.scrollLeft = on.offsetLeft - years.offsetLeft - (years.clientWidth - on.offsetWidth) / 2;
    }
  }

  function setYear(y) {
    if (y === state.year) return;
    state.year = y;
    writeHash(false);
    renderAll();
  }
  function setUnit(u) {
    if (u === state.unit) return;
    state.unit = u;
    writeHash(false);
    renderAll();
  }

  // ------------------------------------------------------------------ opening sentence
  function renderLede() {
    const d = year();
    sentence($('#lede'), [
      `En ${state.year}, l’État, la Sécurité sociale et les collectivités locales ont dépensé `,
      { b: `${nf0.format(Math.round(d.spending_total))} milliards d’euros` },
      `, soit ${nf0.format(Math.round((d.spending_total / d.gdp) * 100))}${nbsp}% de la richesse produite dans l’année. Leurs recettes\u00a0: `,
      { b: `${nf0.format(Math.round(d.revenue_total))} milliards` },
      '. Les ',
      { b: `${nf0.format(Math.round(d.deficit))} milliards` },
      ' manquants ont été empruntés.',
    ]);
  }

  // ------------------------------------------------------------------ waffle explorers
  const COLS = 40, ROWS = 25, STEP = 14, CELL = 12;
  const explorers = {
    dep: { cfg: SPEND, svg: $('#dep-waffle'), panel: $('#dep-panel'), answer: $('#dep-answer'), scale: $('#dep-scale'), hover: null, sub: null, cells: [], rects: [] },
    rec: { cfg: REV, svg: $('#rec-waffle'), panel: $('#rec-panel'), answer: $('#rec-answer'), scale: $('#rec-scale'), hover: null, sub: null, cells: [], rects: [] },
  };

  function initWaffle(ex) {
    const svg = ex.svg;
    svg.setAttribute('viewBox', `0 0 ${COLS * STEP - (STEP - CELL)} ${ROWS * STEP - (STEP - CELL)}`);
    for (let i = 0; i < COLS * ROWS; i++) {
      const col = Math.floor(i / ROWS), row = i % ROWS;
      ex.rects.push(s('rect', { x: col * STEP, y: row * STEP, width: CELL, height: CELL, rx: 2, 'data-i': i }, svg));
    }
    svg.addEventListener('pointerover', (e) => {
      const i = e.target.getAttribute && e.target.getAttribute('data-i');
      if (i == null) return;
      const cell = ex.cells[+i];
      const focus = state[ex.cfg.id];
      if (focus && cell.cat !== focus) setHover(ex, null);
      else setHover(ex, focus ? (cell.sub || cell.cat) : cell.cat);
    });
    svg.addEventListener('pointerleave', () => setHover(ex, null));
    svg.addEventListener('click', (e) => {
      const i = e.target.getAttribute && e.target.getAttribute('data-i');
      if (i == null) return;
      const cell = ex.cells[+i];
      const focus = state[ex.cfg.id];
      if (!focus || cell.cat !== focus) drill(ex, cell.cat);
      else if (cell.sub) pinSub(ex, cell.sub);
    });
  }

  function kidsOf(ex, cat, y = state.year) {
    const node = year(y)[ex.cfg.key][cat];
    const names = ex.cfg.cats[cat].kids;
    const entries = Object.keys(names).map((k) => [k, node.c[k] || 0]).filter(([, v]) => v > 0.05);
    const colors = shades(ex.cfg.cats[cat].color, entries.length);
    return entries.map(([k, v], i) => ({ id: k, label: names[k], v, color: colors[i] }));
  }

  function layoutCells(ex) {
    const d = year()[ex.cfg.key];
    const focus = state[ex.cfg.id];
    const order = ex.cfg.order;
    const counts = largestRemainder(order.map((id) => Math.max(0, d[id].v)), COLS * ROWS);
    const cells = [];
    order.forEach((id, j) => {
      const cat = ex.cfg.cats[id];
      const n = counts[j];
      if (focus === id) {
        const kids = kidsOf(ex, id);
        if (kids.length) {
          const kc = largestRemainder(kids.map((k) => k.v), n);
          kids.forEach((k, m) => { for (let t = 0; t < kc[m]; t++) cells.push({ cat: id, sub: k.id, color: k.color, hollow: cat.hollow }); });
          return;
        }
      }
      const off = focus && focus !== id;
      for (let t = 0; t < n; t++) cells.push({ cat: id, sub: null, color: off ? null : cat.color, hollow: cat.hollow, off });
    });
    ex.cells = cells;
  }

  function paintCells(ex) {
    ex.cells.forEach((c, i) => {
      const r = ex.rects[i];
      const col = Math.floor(i / ROWS), row = i % ROWS;
      if (c.hollow) {
        r.setAttribute('x', col * STEP + 0.75);
        r.setAttribute('y', row * STEP + 0.75);
        r.setAttribute('width', CELL - 1.5);
        r.setAttribute('height', CELL - 1.5);
        r.style.fill = BG;
        r.style.stroke = c.off ? OFF_LINE : c.color;
        r.style.strokeWidth = '1.5';
      } else {
        r.setAttribute('x', col * STEP);
        r.setAttribute('y', row * STEP);
        r.setAttribute('width', CELL);
        r.setAttribute('height', CELL);
        r.style.fill = c.off ? OFF : c.color;
        r.style.stroke = 'none';
      }
    });
  }

  function keyOfCell(ex, c) {
    const focus = state[ex.cfg.id];
    if (!focus) return c.cat;
    return c.cat === focus ? (c.sub || c.cat) : null;
  }

  function setHover(ex, key) {
    if (ex.hover === key) return;
    ex.hover = key;
    ex.svg.classList.toggle('dim', key != null);
    ex.cells.forEach((c, i) => ex.rects[i].classList.toggle('hl', key != null && keyOfCell(ex, c) === key));
    ex.panel.querySelectorAll('.row').forEach((r) => r.classList.toggle('hl', r.dataset.id === key));
    renderTrend(ex);
  }

  function drill(ex, cat) {
    const hadFocus = ex.panel.contains(document.activeElement);
    state[ex.cfg.id] = cat;
    ex.sub = null;
    ex.hover = null;
    writeHash(true);
    renderExplorer(ex);
    if (hadFocus) ex.panel.querySelector('.back')?.focus();
  }
  function back(ex) {
    const was = state[ex.cfg.id];
    state[ex.cfg.id] = null;
    ex.sub = null;
    ex.hover = null;
    writeHash(true);
    renderExplorer(ex);
    const row = ex.panel.querySelector(`.row[data-id="${was}"]`);
    if (row) row.focus();
  }
  function pinSub(ex, sub) {
    ex.sub = ex.sub === sub ? null : sub;
    ex.panel.querySelectorAll('.row').forEach((r) => r.setAttribute('aria-pressed', String(r.dataset.id === ex.sub)));
    renderTrend(ex);
  }

  function renderExplorer(ex) {
    layoutCells(ex);
    paintCells(ex);
    ex.svg.classList.remove('dim');
    ex.rects.forEach((r) => r.classList.remove('hl'));
    renderPanel(ex);
    renderAnswer(ex);
    const per = conv(year().spending_total / 1000);
    ex.scale.textContent = state.unit === 'k' ? 'Une case = 1\u00a0€ sur 1\u00a0000\u00a0€ dépensés.' : `Une case ≈ ${fmt(per)}.`;
  }

  function renderPanel(ex) {
    const cfg = ex.cfg;
    const d = year()[cfg.key];
    const focus = state[cfg.id];
    const p = ex.panel;
    p.textContent = '';

    const crumbs = el('div', { class: 'crumbs' }, p);
    if (focus) {
      const b = el('button', { class: 'back', text: cfg.root }, crumbs);
      b.addEventListener('click', () => back(ex));
      el('span', { text: '/', 'aria-hidden': 'true' }, crumbs);
      el('span', { class: 'here', text: cfg.cats[focus].label }, crumbs);
      el('span', { class: 'here-val', text: fv(d[focus].v) }, crumbs);
      el('p', { class: 'desc', text: cfg.cats[focus].desc }, p);
    } else {
      el('span', { class: 'here', text: cfg.root }, crumbs);
      el('span', { class: 'here-val', text: fv(year().spending_total) }, crumbs);
    }

    const list = el('ul', { class: 'rows' }, p);
    const items = focus
      ? kidsOf(ex, focus).map((k) => ({ ...k, drill: false }))
      : cfg.order.map((id) => ({ id, label: cfg.cats[id].label, v: d[id].v, color: cfg.cats[id].color, hollow: cfg.cats[id].hollow, drill: true }));
    for (const it of items) {
      const li = el('li', {}, list);
      const b = el('button', {
        class: 'row', 'data-id': it.id,
        'aria-label': `${it.label}, ${fv(it.v)}${it.drill ? ', voir le détail' : ''}`,
        'aria-pressed': it.drill ? null : String(ex.sub === it.id),
      }, li);
      const sw = el('span', { class: 'sw' + (it.hollow ? ' hollow' : ''), 'aria-hidden': 'true' }, b);
      sw.style.setProperty('--c', it.color);
      el('span', { class: 'name', text: it.label }, b);
      el('span', { class: 'val', text: fv(it.v) }, b);
      el('span', { class: 'chev', text: it.drill ? '›' : '', 'aria-hidden': 'true' }, b);
      b.addEventListener('pointerenter', () => setHover(ex, it.id));
      b.addEventListener('pointerleave', () => setHover(ex, null));
      b.addEventListener('focus', () => setHover(ex, it.id));
      b.addEventListener('blur', () => setHover(ex, null));
      b.addEventListener('click', () => (it.drill ? drill(ex, it.id) : pinSub(ex, it.id)));
    }

    el('div', { class: 'trend' }, p);
    if (cfg.id === 'rec' && focus) renderReceivers(ex, focus);
    renderTrend(ex);
  }

  function trendItem(ex) {
    const cfg = ex.cfg;
    const focus = state[cfg.id];
    const id = ex.hover || ex.sub || focus;
    if (!id) {
      return cfg.id === 'dep'
        ? { label: 'Total des dépenses', color: MUTED, val: (y) => year(y).spending_total }
        : { label: 'Total des recettes, hors emprunt', color: MUTED, val: (y) => year(y).revenue_total };
    }
    if (cfg.cats[id]) {
      return { label: cfg.cats[id].label, color: cfg.cats[id].color, val: (y) => year(y)[cfg.key][id].v };
    }
    const kid = kidsOf(ex, focus).find((k) => k.id === id);
    return { label: kid ? kid.label : id, color: kid ? kid.color : MUTED, val: (y) => year(y)[cfg.key][focus].c[id] || 0 };
  }

  function renderTrend(ex) {
    const box = ex.panel.querySelector('.trend');
    if (!box) return;
    box.textContent = '';
    if (!ex.hover && !ex.sub && !state[ex.cfg.id]) {
      el('div', { class: 'trend-title', text: `Survolez une ligne pour voir son évolution depuis ${FIRST}.` }, box);
      return;
    }
    const it = trendItem(ex);
    el('div', { class: 'trend-title', text: `${it.label}, de ${FIRST} à ${YEARS[YEARS.length - 1]}` }, box);
    const svg = s('svg', { class: 'chart' }, box);
    columns(svg, YEARS.map((y) => ({ y, v: conv(it.val(y), y) })), { color: it.color, width: 360, height: 92, barW: 34 });
  }

  function renderReceivers(ex, cat) {
    const r = year().receivers[cat];
    const box = el('div', { class: 'receivers' }, ex.panel);
    el('div', { class: 'trend-title', text: cat === 'emprunt' ? 'Qui emprunte ?' : 'Qui la perçoit ?' }, box);
    const pos = ADMIN_ORDER.filter((a) => r[a] > 0.05);
    const total = pos.reduce((t, a) => t + r[a], 0);
    const bar = el('div', { class: 'split', role: 'img', 'aria-label': pos.map((a) => `${ADMINS[a].label} ${pct(r[a], total)}`).join(', ') }, box);
    pos.forEach((a) => { const seg = el('span', {}, bar); seg.style.flex = String(r[a]); seg.style.background = ADMINS[a].color; });
    const legend = el('div', { class: 'split-legend' }, box);
    pos.forEach((a) => {
      const sw = el('span', { class: 'sw', 'aria-hidden': 'true' }, legend);
      sw.style.setProperty('--c', ADMINS[a].color);
      el('span', { text: ADMINS[a].label }, legend);
      el('span', { class: 'v', text: pct(r[a], total) }, legend);
    });
    ADMIN_ORDER.filter((a) => r[a] < -0.05).forEach((a) => {
      el('p', { class: 'note', text: `${ADMINS[a].label} : excédent de ${fv(-r[a])}.` }, box);
    });
  }

  function renderAnswer(ex) {
    const cfg = ex.cfg;
    const d = year()[cfg.key];
    const node = ex.answer;
    if (cfg.id === 'dep') {
      const [a, b] = [...cfg.order].sort((x, y) => d[y].v - d[x].v);
      const A = cfg.cats[a], B = cfg.cats[b];
      if (state.unit === 'k') sentence(node, ['Sur 1\u00a0000\u00a0€ de dépense publique, ', { b: fv(d[a].v) }, ` vont ${A.to} et `, { b: fv(d[b].v) }, ` ${B.to}.`]);
      else if (state.unit === 'md') sentence(node, [`En ${state.year}, `, { b: fv(d[a].v) }, ` sont allés ${A.to} et `, { b: fv(d[b].v) }, ` ${B.to}.`]);
      else sentence(node, ['Les dépenses consacrées ', A.to, ' représentent ', { b: fv(d[a].v) + ' du PIB' }, ', celles consacrées ', B.to, ' ', { b: fv(d[b].v) }, '.']);
    } else {
      const top = cfg.order.filter((id) => id !== 'emprunt').sort((x, y) => d[y].v - d[x].v)[0];
      const T = cfg.cats[top];
      const borrow = d.emprunt.v;
      if (state.unit === 'k') sentence(node, ['Sur 1\u00a0000\u00a0€ dépensés, ', { b: fv(d[top].v) }, ` viennent ${T.from} et `, { b: fv(borrow) }, ' sont empruntés.']);
      else if (state.unit === 'md') sentence(node, [`En ${state.year}, ${T.the} ${T.pl ? 'ont' : 'a'} rapporté `, { b: fv(d[top].v) }, ' ; ', { b: fv(borrow) }, ' ont été empruntés.']);
      else sentence(node, [`${T.label} : `, { b: fv(d[top].v) + ' du PIB' }, '. Emprunt : ', { b: fv(borrow) }, '.']);
    }
  }

  // ------------------------------------------------------------------ column chart (shared)
  function columns(svg, data, o) {
    const W = o.width, H = o.height;
    const top = 18, bottom = 20;
    const plotH = H - top - bottom;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.textContent = '';
    const max = Math.max(...data.map((d) => d.v), o.ref || 0) || 1;
    const n = data.length;
    const barW = Math.min(o.barW, (W / n) * 0.72);
    const gap = (W - barW * n) / (n - 1 || 1);
    const slot = barW + gap;
    const base = top + plotH;
    // Every bar gets its figure when they fit side by side; otherwise only the selected year, the rest on hover
    const allValues = Math.max(...data.map((d) => textWidth(fmt(d.v)))) + 6 <= slot;
    const fullYears = textWidth('0000') + 4 <= slot;
    s('line', { x1: 0, x2: W, y1: base + 0.5, y2: base + 0.5, class: 'grid' }, svg);
    if (o.ref != null) {
      const yr = base - (o.ref / max) * plotH;
      s('line', { x1: 0, x2: W, y1: yr, y2: yr, class: 'ref' }, svg);
    }
    data.forEach((d, i) => {
      const x = i * (barW + gap);
      const h = Math.max(1, (Math.max(0, d.v) / max) * plotH);
      const on = d.y === state.year;
      const g = s('g', { class: 'col', role: 'button', tabindex: '0', 'aria-label': `${d.y} : ${fmt(d.v)}` }, svg);
      s('rect', { x: x - gap / 2, y: 0, width: slot, height: H, fill: 'transparent' }, g);
      const r = 4;
      s('path', {
        d: `M${x},${base}V${base - h + r}Q${x},${base - h} ${x + r},${base - h}H${x + barW - r}Q${x + barW},${base - h} ${x + barW},${base - h + r}V${base}Z`,
        fill: o.color, opacity: on ? 1 : 0.38,
      }, g);
      if (allValues || on) {
        // keep a lone label inside the chart at both ends
        const wide = !allValues && textWidth(fmt(d.v)) > slot;
        const anchor = wide && i === 0 ? 'start' : wide && i === n - 1 ? 'end' : 'middle';
        const tx = anchor === 'start' ? x : anchor === 'end' ? x + barW : x + barW / 2;
        s('text', { x: tx, y: base - h - 6, 'text-anchor': anchor, class: on ? 'strong' : null, text: fmt(d.v) }, g);
      }
      s('text', { x: x + barW / 2, y: H - 4, 'text-anchor': 'middle', class: on ? 'strong' : null, text: fullYears || on ? d.y : '’' + d.y.slice(2) }, g);
      if (!allValues) {
        g.addEventListener('pointerenter', (e) => showTip(e, fmt(d.v), d.y));
        g.addEventListener('pointermove', moveTip);
        g.addEventListener('pointerleave', hideTip);
      }
      g.addEventListener('click', () => setYear(d.y));
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setYear(d.y); } });
    });
  }

  // ------------------------------------------------------------------ flows (sankey)
  let fluxHover = null;
  let fluxModel = null;
  const measure = document.createElement('canvas').getContext('2d');
  function textWidth(str, size = 13, weight = 400) {
    measure.font = `${weight} ${size}px "Fira Sans", system-ui, sans-serif`;
    return measure.measureText(str).width;
  }

  function fluxLabel(id) {
    return REV.cats[id]?.label || SPEND.cats[id]?.label || ADMINS[id]?.label || FLOW_EXTRA[id]?.label || id;
  }
  function fluxColor(id) {
    return REV.cats[id]?.color || SPEND.cats[id]?.color || FLOW_EXTRA[id]?.color || '#888';
  }

  function buildFlux() {
    const F = year().flows;
    const links = [];
    const add = (s_, t, v, side) => { if (v > 0.05) links.push({ s: s_, t, v, side }); };
    for (const a of ADMIN_ORDER) {
      const f = F[a];
      REV.order.filter((c) => c !== 'emprunt').forEach((c) => add(c, a, f.revenue[c], 'L'));
      add('transferts_in', a, f.transfers_net, 'L');
      add('emprunt', a, f.borrowing, 'L');
      SPEND.order.forEach((c) => add(a, c, f.spending[c], 'R'));
      add(a, 'transferts_out', -f.transfers_net, 'R');
      add(a, 'excedent', -f.borrowing, 'R');
    }
    const leftIds = [...REV.order.filter((c) => c !== 'emprunt'), 'transferts_in', 'emprunt'];
    const rightIds = [...SPEND.order, 'transferts_out', 'excedent'];
    const sum = (pred) => links.filter(pred).reduce((t, l) => t + l.v, 0);
    const mk = (ids, col) => ids.map((id) => ({
      id, col,
      v: col === 'L' ? sum((l) => l.s === id) : col === 'R' ? sum((l) => l.t === id)
        : Math.max(sum((l) => l.t === id), sum((l) => l.s === id)),
    })).filter((n) => n.v > 0.05);
    return { links, left: mk(leftIds, 'L'), mid: mk(ADMIN_ORDER, 'M'), right: mk(rightIds, 'R') };
  }

  function renderSankey() {
    const svg = $('#sankey');
    const wrap = svg.parentElement;
    const model = buildFlux();
    fluxModel = model;
    const labelW = (ns) => Math.max(...ns.map((n) => textWidth(fluxLabel(n.id)) + 8 + textWidth(fv(n.v)))) + 14;
    const wL = labelW(model.left), wR = labelW(model.right);
    const W = Math.max(wL + wR + 480, wrap.clientWidth - 16);
    const H = 560;
    const nodeW = 10, midW = Math.min(170, W * 0.15);
    const padSide = 12, padMid = 30;
    const xL = wL, xR = W - wR - nodeW, xM = xL + (xR + nodeW - xL - midW) / 2;
    const tot = (ns) => ns.reduce((t, n) => t + n.v, 0);
    const k = Math.min(
      (H - padSide * (model.left.length - 1)) / tot(model.left),
      (H - padSide * (model.right.length - 1)) / tot(model.right),
      (H - padMid * (model.mid.length - 1)) / tot(model.mid),
    );
    const place = (ns, x, w, pad) => {
      const used = tot(ns) * k + pad * (ns.length - 1);
      let y = (H - used) / 2;
      ns.forEach((n) => { n.x = x; n.w = w; n.y = y; n.h = Math.max(1, n.v * k); n.outY = 0; n.inY = 0; y += n.v * k + pad; });
    };
    place(model.left, xL, nodeW, padSide);
    place(model.mid, xM, midW, padMid);
    place(model.right, xR, nodeW, padSide);
    const byId = Object.fromEntries([...model.left, ...model.mid, ...model.right].map((n) => [n.id, n]));
    const idx = (n) => (n.col === 'L' ? model.left : n.col === 'M' ? model.mid : model.right).indexOf(n);

    // Offsets: at each node, links ordered by the position of the node at their other end
    const links = model.links.filter((l) => byId[l.s] && byId[l.t]);
    [...links].sort((a, b) => idx(byId[a.t]) - idx(byId[b.t])).forEach((l) => { const n = byId[l.s]; l.y0 = n.y + n.outY; n.outY += l.v * k; });
    [...links].sort((a, b) => idx(byId[a.s]) - idx(byId[b.s])).forEach((l) => { const n = byId[l.t]; l.y1 = n.y + n.inY; n.inY += l.v * k; });

    svg.textContent = '';
    svg.setAttribute('viewBox', `0 0 ${W} ${H + 8}`);
    svg.setAttribute('height', H + 8);
    svg.style.minWidth = W + 'px';
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Flux entre recettes, administrations et dépenses. Les chiffres sont disponibles sous le graphique.');

    const gl = s('g', {}, svg);
    links.forEach((l) => {
      const S = byId[l.s], T = byId[l.t];
      const x0 = S.x + S.w, x1 = T.x, xm = (x0 + x1) / 2, w = Math.max(0.5, l.v * k);
      const color = l.side === 'L' ? fluxColor(l.s) : fluxColor(l.t);
      l.el = s('path', {
        class: 'link',
        d: `M${x0},${l.y0}C${xm},${l.y0} ${xm},${l.y1} ${x1},${l.y1}L${x1},${l.y1 + w}C${xm},${l.y1 + w} ${xm},${l.y0 + w} ${x0},${l.y0 + w}Z`,
        fill: color, opacity: 0.42,
      }, gl);
      l.el.addEventListener('pointerenter', (e) => { showTip(e, fv(l.v), `${fluxLabel(l.s)} → ${fluxLabel(l.t)}`); l.el.setAttribute('opacity', 0.8); });
      l.el.addEventListener('pointermove', moveTip);
      l.el.addEventListener('pointerleave', () => { hideTip(); l.el.setAttribute('opacity', 0.42); });
    });

    const gn = s('g', {}, svg);
    const nodeEls = {};
    [...model.left, ...model.right].forEach((n) => {
      const g = s('g', { class: 'node', tabindex: '0', role: 'button', 'aria-label': `${fluxLabel(n.id)}, ${fv(n.v)}` }, gn);
      s('rect', { x: n.x, y: n.y, width: n.w, height: n.h, rx: 2, fill: fluxColor(n.id) }, g);
      const left = n.col === 'L';
      const t = s('text', { x: left ? n.x - 10 : n.x + n.w + 10, y: n.y + n.h / 2, 'text-anchor': left ? 'end' : 'start', 'dominant-baseline': 'middle' }, g);
      s('tspan', { text: fluxLabel(n.id) }, t);
      s('tspan', { class: 'v', dx: 8, text: fv(n.v) }, t);
      s('rect', { x: left ? 0 : n.x, y: n.y - padSide / 2, width: left ? n.x + n.w : W - n.x, height: n.h + padSide, fill: 'transparent' }, g);
      nodeEls[n.id] = g;
    });
    model.mid.forEach((n) => {
      const g = s('g', { class: 'node admin', tabindex: '0', role: 'button', 'aria-label': `${fluxLabel(n.id)}, ${fv(n.v)}` }, gn);
      s('rect', { x: n.x, y: n.y, width: n.w, height: n.h, rx: 4 }, g);
      s('text', { x: n.x + n.w / 2, y: n.y + n.h / 2 - 9, 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'font-weight': 500, text: fluxLabel(n.id) }, g);
      s('text', { x: n.x + n.w / 2, y: n.y + n.h / 2 + 11, 'text-anchor': 'middle', 'dominant-baseline': 'middle', class: 'v', text: fv(n.v) }, g);
      nodeEls[n.id] = g;
    });
    Object.entries(nodeEls).forEach(([id, g]) => {
      g.addEventListener('pointerenter', () => { fluxHover = id; applyFlux(); });
      g.addEventListener('pointerleave', () => { fluxHover = null; applyFlux(); });
      g.addEventListener('focus', () => { fluxHover = id; applyFlux(); });
      g.addEventListener('blur', () => { fluxHover = null; applyFlux(); });
      const toggle = (e) => { e.stopPropagation(); state.flux = state.flux === id ? null : id; writeHash(true); applyFlux(); };
      g.addEventListener('click', toggle);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(e); } });
    });
    svg.onclick = (e) => { if (e.target === svg && state.flux) { state.flux = null; writeHash(true); applyFlux(); } };
    fluxModel.links = links;
    fluxModel.nodeEls = nodeEls;
    if (state.flux && !byId[state.flux]) state.flux = null;
    applyFlux();
    renderFluxAnswer();
    renderFluxTable();
  }

  function applyFlux() {
    const m = fluxModel;
    if (!m) return;
    const active = fluxHover || state.flux;
    const svg = $('#sankey');
    svg.classList.toggle('focus', !!active);
    const linked = new Set(active ? [active] : []);
    m.links.forEach((l) => {
      const on = !!active && (l.s === active || l.t === active);
      l.el.classList.toggle('on', on);
      l.el.setAttribute('opacity', on ? 0.8 : 0.42);
      if (on) { linked.add(l.s); linked.add(l.t); }
    });
    Object.entries(m.nodeEls).forEach(([id, g]) => g.classList.toggle('on', linked.has(id)));
    describeFlux(active);
  }

  const lower = (label) => (/^[A-Z]{2,}/.test(label) ? label : label.charAt(0).toLowerCase() + label.slice(1));
  // "name 12 %, name 9 %" for the n largest positive entries of [[label, value], ...]
  function shares(entries, n, total) {
    return entries.filter(([, v]) => v > 0.05).sort((a, b) => b[1] - a[1]).slice(0, n)
      .map(([label, v]) => `${lower(label)} ${pct(v, total)}`).join(', ');
  }

  function describeFlux(id) {
    const node = $('#flux-focus');
    const F = year().flows;
    if (!id) { sentence(node, ['Survolez ou cliquez un bloc pour suivre l’argent.']); return; }
    if (ADMINS[id]) {
      const f = F[id];
      const ins = [
        ...Object.entries(f.revenue).map(([k, v]) => [REV.cats[k].label, v]),
        ['Emprunt', f.borrowing], ['Transferts reçus', f.transfers_net],
      ];
      const outs = [
        ...Object.entries(f.spending).map(([k, v]) => [SPEND.cats[k].label, v]),
        ['Transferts versés', -f.transfers_net], ['Excédent', -f.borrowing],
      ];
      const sumPos = (xs) => xs.reduce((t, [, v]) => t + Math.max(0, v), 0);
      const spend = Object.values(f.spending).reduce((a, b) => a + Math.max(0, b), 0);
      sentence(node, [
        { b: ADMINS[id].label }, ' : ', { b: fv(spend) }, ' de dépenses. ',
        `Ressources : ${shares(ins, 4, sumPos(ins))}. `,
        `Emplois : ${shares(outs, 4, sumPos(outs))}.`,
      ]);
      return;
    }
    if (REV.cats[id] && id !== 'emprunt') {
      const parts = ADMIN_ORDER.map((a) => [a, Math.max(0, F[a].revenue[id])]).filter(([, v]) => v > 0.05).sort((a, b) => b[1] - a[1]);
      const total = parts.reduce((t, [, v]) => t + v, 0);
      sentence(node, [{ b: REV.cats[id].label }, ' : ', { b: fv(total) }, ', perçus ', parts.map(([a, v]) => `${ADMINS[a].by} à ${pct(v, total)}`).join(', '), '.']);
      return;
    }
    if (SPEND.cats[id]) {
      const parts = ADMIN_ORDER.map((a) => [a, Math.max(0, F[a].spending[id])]).filter(([, v]) => v > 0.05).sort((a, b) => b[1] - a[1]);
      const total = parts.reduce((t, [, v]) => t + v, 0);
      sentence(node, [{ b: SPEND.cats[id].label }, ' : ', { b: fv(total) }, ', payés ', parts.map(([a, v]) => `${ADMINS[a].by} à ${pct(v, total)}`).join(', '), '.']);
      return;
    }
    if (id === 'emprunt') {
      const parts = ADMIN_ORDER.map((a) => [a, F[a].borrowing]).filter(([, v]) => v > 0.05).sort((a, b) => b[1] - a[1]);
      const total = parts.reduce((t, [, v]) => t + v, 0);
      const surplus = ADMIN_ORDER.filter((a) => F[a].borrowing < -0.05);
      sentence(node, [{ b: 'Emprunt' }, ' : ', { b: fv(total) }, ', dont ', parts.map(([a, v]) => `${fv(v)} ${ADMINS[a].by.replace('par ', 'pour ')}`).join(' et '), '.',
        ...surplus.map((a) => ` ${ADMINS[a].label} : excédent de ${fv(-F[a].borrowing)}.`)]);
      return;
    }
    if (id === 'transferts_in' || id === 'transferts_out') {
      const payer = ADMIN_ORDER.filter((a) => F[a].transfers_net < 0).sort((a, b) => F[a].transfers_net - F[b].transfers_net)[0];
      const getter = ADMIN_ORDER.filter((a) => F[a].transfers_net > 0).sort((a, b) => F[b].transfers_net - F[a].transfers_net)[0];
      const total = ADMIN_ORDER.reduce((t, a) => t + Math.max(0, F[a].transfers_net), 0);
      sentence(node, ['Les administrations se versent aussi de l’argent entre elles : ', { b: fv(total) }, ' en net, surtout ',
        payer === 'etat' ? 'de l’État' : `de la ${ADMINS[payer].label.toLowerCase()}`, ' vers ',
        getter === 'local' ? 'les collectivités locales' : getter === 'secu' ? 'la Sécurité sociale' : 'l’État', '. Ce montant apparaît deux fois : versé à droite, reçu à gauche.']);
      return;
    }
    if (id === 'excedent') {
      const parts = ADMIN_ORDER.filter((a) => F[a].borrowing < -0.05);
      sentence(node, [{ b: 'Excédent' }, ' : ', parts.map((a) => `${ADMINS[a].label} a dépensé ${fv(-F[a].borrowing)} de moins que ses ressources`).join(' ; '), '.']);
    }
  }

  function renderFluxAnswer() {
    const F = year().flows;
    const sec = F.secu;
    const secIn = Object.values(sec.revenue).reduce((a, b) => a + Math.max(0, b), 0) + Math.max(0, sec.borrowing) + Math.max(0, sec.transfers_net);
    const borrowTotal = ADMIN_ORDER.reduce((t, a) => t + Math.max(0, F[a].borrowing), 0);
    sentence($('#flux-answer'), [
      'La Sécurité sociale est financée à ', { b: pct(sec.revenue.cotisations + sec.revenue.csg, secIn) },
      ' par les cotisations et la CSG, qu’elle reverse en retraites, soins et allocations. L’État porte ',
      { b: pct(Math.max(0, F.etat.borrowing), borrowTotal) }, ' de l’emprunt.',
    ]);
  }

  function renderFluxTable() {
    const box = $('#flux-table');
    box.textContent = '';
    const F = year().flows;
    const table = (title, rows) => {
      const t = el('table', {}, box);
      const head = el('tr', {}, el('thead', {}, t));
      [title, ...ADMIN_ORDER.map((a) => ADMINS[a].label)].forEach((h) => el('th', { text: h }, head));
      const body = el('tbody', {}, t);
      rows.forEach(([label, get]) => {
        const vals = ADMIN_ORDER.map(get);
        if (vals.every((v) => Math.abs(v) < 0.05)) return;
        const tr = el('tr', {}, body);
        el('td', { text: label }, tr);
        vals.forEach((v) => el('td', { text: Math.abs(v) < 0.05 ? '–' : fv(v) }, tr));
      });
    };
    table('Ressources', [
      ...REV.order.filter((c) => c !== 'emprunt').map((c) => [REV.cats[c].label, (a) => F[a].revenue[c]]),
      ['Transferts reçus (net)', (a) => Math.max(0, F[a].transfers_net)],
      ['Emprunt', (a) => Math.max(0, F[a].borrowing)],
    ]);
    table('Dépenses', [
      ...SPEND.order.map((c) => [SPEND.cats[c].label, (a) => F[a].spending[c]]),
      ['Transferts versés (net)', (a) => Math.max(0, -F[a].transfers_net)],
      ['Excédent', (a) => Math.max(0, -F[a].borrowing)],
    ]);
  }

  // ------------------------------------------------------------------ tooltip
  const tip = $('#tip');
  function showTip(e, strong, light) {
    tip.textContent = '';
    el('b', { text: strong }, tip);
    el('span', { text: light }, tip);
    tip.hidden = false;
    moveTip(e);
  }
  function moveTip(e) {
    const pad = 14;
    const r = tip.getBoundingClientRect();
    let x = e.clientX + pad, y = e.clientY + pad;
    if (x + r.width > innerWidth - 8) x = e.clientX - r.width - pad;
    if (y + r.height > innerHeight - 8) y = e.clientY - r.height - pad;
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
  }
  function hideTip() { tip.hidden = true; }

  // ------------------------------------------------------------------ debt
  const THE = {
    ecoles: 'les écoles, collèges et lycées', hopital: 'l’hôpital', armees: 'la défense', police: 'la police et la gendarmerie',
    environnement: 'l’environnement', superieur: 'l’enseignement supérieur', justice: 'la justice et les prisons',
  };

  function comparators(y) {
    const d = year(y).spending;
    return [
      { id: 'ecoles', label: 'Écoles, collèges et lycées', v: d.education.c.primaire + d.education.c.secondaire },
      { id: 'hopital', label: 'Hôpital', v: d.sante.c.hopital },
      { id: 'interets', label: 'Intérêts de la dette', v: d.interets.v, on: true },
      { id: 'armees', label: 'Défense', v: d.defense.c.armees },
      { id: 'police', label: 'Police et gendarmerie', v: d.defense.c.police },
      { id: 'environnement', label: 'Environnement', v: d.autres.c.environnement },
      { id: 'superieur', label: 'Enseignement supérieur', v: d.education.c.superieur },
      { id: 'justice', label: 'Justice et prisons', v: d.defense.c.justice },
    ].sort((a, b) => b.v - a.v);
  }

  function renderDebt() {
    const d = year();
    const svg = $('#interest-chart');
    columns(svg, YEARS.map((y) => ({ y, v: conv(year(y).interest, y) })), { color: C.ocre, width: 480, height: 220, barW: 48 });

    const items = comparators(state.year);
    $('#compare-cap').textContent = `Comparés à d’autres dépenses, en ${state.year}`;
    const box = $('#compare');
    box.textContent = '';
    const grid = el('div', { class: 'bars' }, box);
    const max = items[0].v;
    items.forEach((it) => {
      el('span', { class: 'name' + (it.on ? ' on' : ''), text: it.label }, grid);
      const track = el('span', { class: 'track' }, grid);
      const f = el('span', { class: 'fill' + (it.on ? ' on' : '') }, track);
      f.style.width = `calc(${(it.v / max) * 100}% - 64px)`;
      el('span', { text: fv(it.v) }, track);
    });

    const i = items.findIndex((x) => x.on);
    const below = items[i + 1];
    const low = YEARS.reduce((a, y) => (year(y).interest < year(a).interest ? y : a), FIRST);
    const growth = d.interest / year(low).interest - 1;
    const vsLow = state.year > low
      ? ` C’est ${nf0.format(Math.round(growth * 100))}${nbsp}% de plus qu’en ${low}, au plus bas. `
      : state.year === low ? ` C’est le niveau le plus bas de ${FIRST} à ${LAST}. ` : ' ';
    sentence($('#dette-answer'), [
      `En ${state.year}, les intérêts ont coûté `,
      { b: fv(d.interest) + (state.unit === 'k' ? ' sur 1\u00a0000\u00a0€ dépensés' : state.unit === 'pib' ? ' du PIB' : '') },
      below ? `, plus que ${THE[below.id]}` : '', '.',
      vsLow,
      'La dette atteint ', { b: md(d.debt) }, `, soit ${nf1.format(d.debt_pc_gdp)}${nbsp}% du PIB.`,
    ]);
  }

  // ------------------------------------------------------------------ deficit
  function renderDeficit() {
    const vals = YEARS.map((y) => ({ y, v: conv(year(y).deficit, y) }));
    const pib = state.unit === 'pib';
    columns($('#deficit-chart'), vals, { color: C.ocre, width: 480, height: 220, barW: 48, ref: pib ? 3 : null });
    const cap = $('#deficit-cap');
    cap.textContent = 'Déficit (ce qui est emprunté)';
    if (pib) {
      el('span', { class: 'ref-key', 'aria-hidden': 'true' }, cap);
      cap.appendChild(document.createTextNode('limite européenne, 3\u00a0%'));
    }
    renderBalance();

    const i = YEARS.indexOf(state.year);
    const cur = vals[i].v;
    if (i === 0) {
      sentence($('#deficit-answer'), [`En ${state.year}, le déficit atteint `, { b: fmt(cur) + (state.unit === 'pib' ? ' du PIB' : state.unit === 'k' ? ' empruntés sur 1\u00a0000\u00a0€ dépensés' : ' empruntés') }, '.']);
      return;
    }
    const prev = vals[i - 1].v;
    const unitTail = state.unit === 'pib' ? ' du PIB' : state.unit === 'k' ? ' empruntés sur 1\u00a0000\u00a0€ dépensés' : ' empruntés';
    sentence($('#deficit-answer'), [
      cur < prev ? 'Oui : ' : 'Non : ', { b: fmt(cur) + unitTail }, ` en ${state.year}, contre ${fmt(prev)} en ${YEARS[i - 1]}.`,
    ]);
  }

  function renderBalance() {
    const svg = $('#balance-chart');
    const inMd = state.unit === 'md';
    $('#balance-cap').textContent = inMd ? 'Dépenses et recettes, en milliards d’euros' : 'Dépenses et recettes, en % du PIB';
    const unit = inMd ? 'md' : 'pib';
    const pts = YEARS.map((y) => ({ y, sp: conv(year(y).spending_total, y, unit), re: conv(year(y).revenue_total, y, unit) }));
    const W = 480, H = 220, left = 44, right = 112, topPad = 12, bottom = 24;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.textContent = '';
    const lo = Math.min(...pts.map((p) => p.re)), hi = Math.max(...pts.map((p) => p.sp));
    const span = hi - lo;
    const step = inMd ? (span > 400 ? 200 : 100) : 2;
    const y0 = Math.floor((lo - span * 0.15) / step) * step, y1 = Math.ceil((hi + span * 0.1) / step) * step;
    const X = (i) => left + (i * (W - left - right)) / (pts.length - 1);
    const Y = (v) => topPad + (1 - (v - y0) / (y1 - y0)) * (H - topPad - bottom);
    for (let v = y0; v <= y1 + 1e-9; v += step) {
      s('line', { x1: left, x2: W - right, y1: Y(v), y2: Y(v), class: 'grid' }, svg);
      s('text', { x: left - 8, y: Y(v), 'text-anchor': 'end', 'dominant-baseline': 'middle', text: inMd ? nf0.format(v) : nf0.format(v) + nbsp + '%' }, svg);
    }
    const area = pts.map((p, i) => `${X(i)},${Y(p.sp)}`).join(' ') + ' ' + [...pts].reverse().map((p, j) => `${X(pts.length - 1 - j)},${Y(p.re)}`).join(' ');
    s('polygon', { points: area, fill: C.ocre, opacity: 0.16 }, svg);
    const line = (key, color) => s('polyline', { points: pts.map((p, i) => `${X(i)},${Y(p[key])}`).join(' '), fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
    line('sp', '#ebe8e2');
    line('re', '#7d848d');
    const i = YEARS.indexOf(state.year);
    s('line', { x1: X(i), x2: X(i), y1: topPad, y2: H - bottom, stroke: '#4a5058', 'stroke-width': 1 }, svg);
    [['sp', '#ebe8e2'], ['re', '#7d848d']].forEach(([key, color]) => s('circle', { cx: X(i), cy: Y(pts[i][key]), r: 4, fill: color, stroke: BG, 'stroke-width': 2 }, svg));
    const last = pts.length - 1;
    const lbl = (key, txt, dy) => {
      const t = s('text', { x: W - right + 10, y: Y(pts[last][key]) + dy, 'dominant-baseline': 'middle' }, svg);
      s('tspan', { text: txt + ' ', class: key === 'sp' ? 'strong' : null }, t);
      s('tspan', { text: fmt(pts[last][key], unit) }, t);
    };
    const gapPx = Y(pts[last].re) - Y(pts[last].sp);
    const nudge = gapPx < 30 ? (30 - gapPx) / 2 : 0;
    lbl('sp', 'Dépenses', -nudge);
    lbl('re', 'Recettes', nudge);
    pts.forEach((p, j) => {
      const t = s('text', { x: X(j), y: H - 4, 'text-anchor': 'middle', class: j === i ? 'strong' : null, text: p.y }, svg);
      t.style.cursor = 'pointer';
      t.addEventListener('click', () => setYear(p.y));
    });
  }

  // ------------------------------------------------------------------ wiring
  function renderAll() {
    renderControls();
    renderLede();
    renderExplorer(explorers.dep);
    renderExplorer(explorers.rec);
    renderSankey();
    renderDebt();
    renderDeficit();
  }

  function init() {
    readHash();
    initWaffle(explorers.dep);
    initWaffle(explorers.rec);
    const upd = DATA.meta.updated.cofog || DATA.meta.updated.main || '';
    $('#updated').textContent = upd ? `données mises à jour le ${new Date(upd).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}` : '';
    renderAll();

    window.addEventListener('popstate', () => { readHash(); renderAll(); });
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      let changed = false;
      for (const ex of Object.values(explorers)) if (state[ex.cfg.id]) { state[ex.cfg.id] = null; ex.sub = null; changed = true; }
      if (state.flux) { state.flux = null; changed = true; }
      if (changed) { writeHash(true); renderAll(); }
    });
    $('#home').addEventListener('click', (e) => {
      e.preventDefault();
      state.dep = state.rec = state.flux = null;
      writeHash(true);
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    let t;
    window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(renderSankey, 120); });
    if (document.fonts) document.fonts.ready.then(renderSankey);
  }

  init();
})();
