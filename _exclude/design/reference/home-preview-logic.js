/* REFERENCE ONLY: the approved mockup's logic for the homepage (map preview, search, copy lists).
   It is written for the design tool (class DCLogic, this.state, renderVals), so it does not run as is.
   Port the geometry and selection rules to plain JavaScript; the CSS variables already use the real token names.

   Data shape (build it from nodes.csv and edges.csv, both ";"-separated):
     G.n = [[label, level, sustainable, degree], ...]
         level: Item 0, Composition 1, Source 2, rawMaterial 3, Industry 4, Concern 5, Consequence 6, Impact 7
         sustainable: 1 when is_sustainable is "1", else 0
         degree: all links of the entry, including same-level and country links
         Leave out the country rows (iCountry, icCountry, smCountry).
     G.e = [[fromIndex, toIndex], ...]
         links between two different levels only: skip is_same_level = 1 and country links */
class Component extends DCLogic {
  renderVals() {
    const G = window.HOME_PREVIEW_DATA; // see the header comment for the shape
    if (!this._g) {
      const out = G.n.map(() => []), inn = G.n.map(() => []);
      G.e.forEach(([a, b]) => { out[a].push(b); inn[b].push(a); });
      this._g = { out, inn };
    }
    const { out, inn } = this._g;
    const LV = ['Product', 'Ingredient', 'Source', 'Raw material', 'Industry', 'Concern', 'Consequence', 'Impact'];
    const HEAD = ['Product', 'Contains', 'Made from', 'Sourced from', 'Supplied by', 'Associated with', 'Leading to', 'Resulting in'];
    const COL = ['var(--node-product)', 'var(--node-ingredient)', 'var(--node-source)', 'var(--node-source)', 'var(--node-industry)', 'var(--node-concern)', 'var(--node-consequence)', 'var(--node-impact)'];
    const FILL = ['var(--node-product)', 'var(--node-ingredient)', 'var(--node-source)', 'var(--node-source)', 'var(--node-industry)', 'var(--node-concern)', 'var(--node-consequence)', 'var(--node-impact)'];
    const BASE = [8, 5, 5, 6, 5, 7, 6, 5];
    const find = (l) => G.n.findIndex((n) => n[0] === l);
    const propStart = this.props.start ? find(this.props.start) : -1;
    const sel = this.state.sel !== undefined ? this.state.sel : (propStart >= 0 ? propStart : null);
    const landing = sel === null;
    const lvOf = (i) => G.n[i][1];
    const pick = (i) => (e) => { if (e && e.preventDefault) e.preventDefault(); this.setState({ sel: i, q: undefined }); };
    const CAP = 3, BR = 2, X0 = 75, DX = 150, TOP = 84, BOT = 462, VW = 1200, VH = 600;
    // Shapes by level: product circle, ingredient hexagon, source and raw material square, industry downward triangle, footprint diamond.
    const f = (v) => Math.round(v * 10) / 10;
    const pathOf = (L, x, y, r) => L === 1
      ? `M${f(x + r)} ${y}L${f(x + r / 2)} ${f(y + r * 0.866)}L${f(x - r / 2)} ${f(y + r * 0.866)}L${f(x - r)} ${y}L${f(x - r / 2)} ${f(y - r * 0.866)}L${f(x + r / 2)} ${f(y - r * 0.866)}Z`
      : L === 4
        ? `M${f(x - r * 1.3)} ${f(y - r * 0.8)}L${f(x + r * 1.3)} ${f(y - r * 0.8)}L${x} ${f(y + r * 1.3)}Z`
        : `M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`;
    const shapeOf = (L, x, y, r) => ({ isC: L === 0, isS: L === 2 || L === 3, isD: L === 1 || L >= 4, x, y, r, s: r * 2, x0: x - r, y0: y - r,
      dpath: pathOf(L, x, y, r), bot: L === 4 ? r * 1.3 : r });
    const cols = {}, hidden = {}, pos = {}, reach = new Set();
    let nodes = [], edges = [], arrows = [], ghosts = [], ring = [], nodesV = [], edgesV = [], arrowsV = [], ringV = [], rowsV = [], vh = 400;
    if (!landing) {
      cols[lvOf(sel)] = [sel];
      const byDeg = (a, b) => G.n[b][3] - G.n[a][3] || G.n[a][0].localeCompare(G.n[b][0]);
      const grow = (step, adj) => {
        const placed = [sel], seen = new Set([sel]), picks = {};
        for (let L = lvOf(sel) + step; L >= 0 && L <= 7; L += step) {
          const col = [];
          placed.filter((p) => (step > 0 ? lvOf(p) < L : lvOf(p) > L)).forEach((p) => {
            if (!picks[p]) picks[p] = adj[p].slice().sort(byDeg).slice(0, BR);
            picks[p].forEach((c) => { if (lvOf(c) === L && !seen.has(c) && col.length < CAP) col.push(c); });
          });
          if (col.length) { cols[L] = col; col.forEach((c) => { placed.push(c); seen.add(c); }); }
        }
        return placed;
      };
      const downSide = grow(1, out), upSide = grow(-1, inn);
      const walk = (s, adj) => { const st = [s]; while (st.length) { const x = st.pop(); adj[x].forEach((y) => { if (!reach.has(y)) { reach.add(y); st.push(y); } }); } };
      walk(sel, out); walk(sel, inn); reach.delete(sel);
      Object.keys(cols).map(Number).sort((a, b) => Math.abs(a - lvOf(sel)) - Math.abs(b - lvOf(sel))).forEach((L) => {
        const ids = cols[L].slice();
        const bary = (i) => { const nb = out[i].concat(inn[i]).filter((j) => pos[j]); return nb.length ? nb.reduce((s, j) => s + pos[j].y, 0) / nb.length : (TOP + BOT) / 2; };
        ids.sort((a, b) => bary(a) - bary(b));
        const gap = Math.min(110, (BOT - TOP) / Math.max(ids.length, 1));
        const start = (TOP + BOT) / 2 - gap * (ids.length - 1) / 2;
        ids.forEach((i, k) => { pos[i] = { x: X0 + L * DX, y: Math.round(start + k * gap) }; });
      });
      const radius = (i) => Math.round((BASE[lvOf(i)] + Math.min(8, G.n[i][3] * 0.4)) * 1.2 + (i === sel ? 4 : 0));
      const colorOf = (i) => (G.n[i][2] === 1 ? 'var(--node-sustainable)' : FILL[lvOf(i)]);
      const shown = new Set(Object.keys(pos).map(Number));
      G.e.forEach(([a, b]) => {
        if (!shown.has(a) || !shown.has(b)) return;
        const p = pos[a], q = pos[b], on = a === sel || b === sel, rq = radius(b) + (b === sel ? 7 : 0);
        const tip = q.x - rq - 2, end = tip - 6, m = (p.x + end) / 2;
        edges.push({ d: `M${p.x} ${p.y}C${m} ${p.y} ${m} ${q.y} ${end} ${q.y}`, stroke: colorOf(b), op: on ? 0.95 : 0.55, w: on ? 2 : 1.3 });
        arrows.push({ d: `M${tip} ${q.y}L${end} ${q.y - 3.5}L${end} ${q.y + 3.5}Z`, fill: colorOf(b), op: on ? 0.95 : 0.55 });
      });
      const isShown = (j) => pos[j] !== undefined;
      const moreOf = (i) => {
        let h = 0;
        if (i === sel || downSide.includes(i)) h += out[i].filter((j) => !isShown(j)).length;
        if (i === sel || upSide.includes(i)) h += inn[i].filter((j) => !isShown(j)).length;
        return h ? '+' + h + ' more' : '';
      };
      nodes = Object.keys(pos).map(Number).map((i) => {
        const L = lvOf(i), p = pos[i], isSel = i === sel, r = radius(i);
        const hollow = G.n[i][3] === 0 || (L > 0 && inn[i].length === 0) || (L < 7 && out[i].length === 0);
        const c = colorOf(i), ext = (L === 4 ? r * 1.3 : r) + (isSel ? 8 : 0);
        if (isSel) ring.push(shapeOf(L, p.x, p.y, L >= 4 ? r + 8 : r + 6));
        return Object.assign(shapeOf(L, p.x, p.y, r), {
          fill: hollow ? 'var(--stage)' : c, stroke: c, bw: hollow ? 2 : 1, dash: hollow ? '3 2' : 'none',
          lx: (p.x / VW * 100).toFixed(3) + '%', lt: ((p.y + ext + 5) / VH * 100).toFixed(3) + '%',
          label: G.n[i][0], more: moreOf(i), fw: isSel ? 600 : 400, fs: isSel ? '14px' : '13px',
          aria: (isSel ? 'Selected: ' : 'Show the web of ') + G.n[i][0] + ', ' + LV[L].toLowerCase(), pick: pick(i) });
      });
      // phone: the same entries, top to bottom like the Atlas
      const VWV = 360, ROW = 124, levels = Object.keys(cols).map(Number).sort((a, b) => a - b), pv = {};
      vh = levels.length * ROW + 6;
      levels.forEach((L, k) => {
        const yTop = 6 + k * ROW, ids = cols[L].slice(), n = ids.length;
        rowsV.push({ y: yTop, top: (yTop + 4) / vh * 100 + '%', name: HEAD[L], color: COL[L] });
        const baryX = (i) => { const nb = out[i].concat(inn[i]).filter((j) => pv[j]); return nb.length ? nb.reduce((a, j) => a + pv[j].x, 0) / nb.length : VWV / 2; };
        ids.sort((a, b) => baryX(a) - baryX(b));
        ids.forEach((i, m) => { pv[i] = { x: Math.round(VWV * (2 * m + 1) / (2 * n)), y: yTop + 48, n }; });
      });
      G.e.forEach(([a, b]) => {
        if (!pv[a] || !pv[b]) return;
        const p = pv[a], q = pv[b], on = a === sel || b === sel;
        const y0 = p.y + radius(a) + (a === sel ? 7 : 0), tip = q.y - radius(b) - (b === sel ? 7 : 0) - 2, end = tip - 6, m = (y0 + end) / 2;
        edgesV.push({ d: `M${p.x} ${y0}C${p.x} ${m} ${q.x} ${m} ${q.x} ${end}`, stroke: colorOf(b), op: on ? 0.95 : 0.55, w: on ? 2 : 1.3 });
        arrowsV.push({ d: `M${q.x} ${tip}L${q.x - 3.5} ${end}L${q.x + 3.5} ${end}Z`, fill: colorOf(b), op: on ? 0.95 : 0.55 });
      });
      nodesV = Object.keys(pv).map(Number).map((i) => {
        const L = lvOf(i), p = pv[i], isSel = i === sel, r = radius(i);
        const hollow = G.n[i][3] === 0 || (L > 0 && inn[i].length === 0) || (L < 7 && out[i].length === 0);
        const c = colorOf(i), ext = (L === 4 ? r * 1.3 : r) + (isSel ? 8 : 0);
        if (isSel) ringV.push(shapeOf(L, p.x, p.y, L >= 4 ? r + 8 : r + 6));
        return Object.assign(shapeOf(L, p.x, p.y, r), {
          fill: hollow ? 'var(--stage)' : c, stroke: c, bw: hollow ? 2 : 1, dash: hollow ? '3 2' : 'none',
          lx: (p.x / VWV * 100).toFixed(3) + '%', lt: ((p.y + ext + 5) / vh * 100).toFixed(3) + '%', lw: p.n === 1 ? '70%' : 'calc(' + (100 / p.n).toFixed(2) + '% - 10px)',
          label: G.n[i][0], more: moreOf(i), fw: isSel ? 600 : 400, fs: isSel ? '14px' : '13px',
          aria: (isSel ? 'Selected: ' : 'Show the web of ') + G.n[i][0] + ', ' + LV[L].toLowerCase(), pick: pick(i) });
      });
    } else {
      const counts = [2, 3, 3, 2, 3, 3, 2, 2];
      const gp = counts.map((n, L) => Array.from({ length: n }, (_, k) => ({ x: X0 + L * DX, y: Math.round((TOP + BOT) / 2 + (k - (n - 1) / 2) * 96 + ((L % 2) ? 18 : -10)) })));
      gp.forEach((col, L) => col.forEach((p) => {
        ghosts.push(shapeOf(L, p.x, p.y, L === 0 ? 11 : 8));
        if (L < 7) gp[L + 1].forEach((q, j) => { if (Math.abs(q.y - p.y) < 130) { const m = (p.x + q.x) / 2; edges.push({ d: `M${p.x} ${p.y}C${m} ${p.y} ${m} ${q.y} ${q.x} ${q.y}`, stroke: 'var(--line)', op: 1, w: 1.5 }); } });
      }));
    }
    const colList = HEAD.map((name, L) => ({ name, color: COL[L], left: ((X0 + L * DX) / VW * 100).toFixed(3) + '%' }));
    const teaser = (q, name) => ({ q, pick: pick(find(name)) });
    const teasers = [
      teaser('What links toothpaste to a quarry?', 'Toothpaste'),
      teaser('What do crab sticks have to do with commercial fishing?', 'Crab Sticks'),
      teaser('How might glucosamine relate to soil contamination?', 'Glucosamine')
    ];
    const selLabel = landing ? '' : G.n[sel][0];
    const typing = this.state.q !== undefined;
    const qv = typing ? this.state.q : selLabel, q = typing ? this.state.q.trim().toLowerCase() : '';
    const results = q ? G.n.map((n, i) => ({ n, i })).filter((o) => o.n[0].toLowerCase().includes(q)).sort((a, b) => (a.n[0].toLowerCase().indexOf(q) === 0 ? 0 : 1) - (b.n[0].toLowerCase().indexOf(q) === 0 ? 0 : 1) || a.n[0].localeCompare(b.n[0])).slice(0, 6).map((o) => ({ label: o.n[0], level: LV[o.n[1]], pick: pick(o.i) })) : [];
    const startL = ['Glucosamine', 'Corn', 'Calcium Carbonate (CaCO3)', 'Climate Change'];
    const dark = this.state.dark ?? (this.props.theme === 'dark');
    return {
      dark, themeCls: dark ? 'wd' : 'wl', themeLabel: dark ? 'Light mode' : 'Dark mode',
      logoSrc: dark ? '/assets/brand/wordmark-dark.svg' : '/assets/brand/wordmark-light.svg',
      markSrc: dark ? '/assets/brand/mark-dark.svg' : '/assets/brand/mark-light.svg',
      toggleTheme: () => this.setState({ dark: !dark }),
      showPage: !this.props.flowOnly, heroPad: this.props.flowOnly ? '24px' : '72px',
      qv, onQ: (e) => this.setState({ q: e.target.value }),
      onFind: (e) => { e.preventDefault(); if (results.length) this.setState({ sel: find(results[0].label), q: undefined }); },
      hasQ: !!q, results, noResults: !!q && results.length === 0,
      listDisplay: q ? 'block' : 'none',
      resultsMsg: !q ? '' : results.length ? results.length + (results.length === 1 ? ' suggestion' : ' suggestions') + ' available' : 'No matching entries',
      flowRole: landing ? 'img' : 'group',
      starts: startL.map((l) => ({ label: l === 'Calcium Carbonate (CaCO3)' ? 'Calcium Carbonate' : l, on: find(l) === sel, pick: pick(find(l)) })),
      landing, searched: !landing, cols: colList, edges, arrows, nodes, ghosts, ring, teasers, nodesV, edgesV, arrowsV, ringV, rowsV, vh,
      flowMore: landing ? '' : selLabel + ' connects to ' + reach.size + ' more entries in our database, from its origins to its applications.',
      menuOpen: !!this.state.menu, toggleMenu: () => this.setState({ menu: !this.state.menu }),
      menuLabel: this.state.menu ? 'Close' : 'Menu', menuIcon: this.state.menu ? 'M4 4l10 10M14 4L4 14' : 'M3 5h12M3 9h12M3 13h12',
      flowTitle: landing ? 'Empty preview. Search or pick a starting point to see how an entry connects.' : 'Preview of the web around ' + selLabel + ': ' + Object.keys(cols).sort().map((L) => LV[L] + ': ' + cols[L].map((i) => G.n[i][0]).join(', ')).join('; ') + '.',
      // Entry count comes from the data, so it grows with the database. On the live site, read it from the same source as Explore Data.
      ctaTitle: 'Discover the full interactive map',
      ctaText: 'Web of Origins maps ' + G.n.length + ' entries so far, from products and ingredients to industries and impacts, and the database keeps growing.',
      selName: selLabel,
      why: [
        { isA: true, title: 'Shared ingredients across products', text: 'One ingredient can turn up in products that seem to have nothing in common. Food, medicine, cosmetics and cleaning products share ingredients more often than you might think.' },
        { isB: true, title: 'Same substance, multiple sources', text: 'The same chemical or biological substance can come from very different origins: animals, plants, minerals or microbes.' },
        { isC: true, title: 'Industries with different impacts', text: 'Each material source draws on different industries, and each industry comes with its own benefits, concerns and impacts.' }
      ],
      features: ['Search any product, substance, material, industry or country', 'Follow a route up to its origins and down to its impacts', 'See how industries connect in an intricate network'],
      insightPoints: ['Weigh up the evidence on how safe products are and how well they work', 'Trace where materials come from, and the benefits and trade-offs of each source', 'Explore environmental and social issues from different angles'],
      principles: [
        { isA: true, title: 'Curated, evidence-based data', text: 'Every entry and article draws on credible sources you can check.' },
        { isB: true, title: 'Human work, AI-assisted', text: 'AI speeds up the work. People remain the minds behind all of it.' },
        { isC: true, title: 'Multiple perspectives', text: 'No agenda. A deeper understanding is the surest way to make informed decisions.' }
      ],
      featTags: ['fishmeal', 'fish oil', 'forage fish'],
      insights: [
        { series: 'Sources and sustainability', title: 'Glucosamine Sources and Impacts', imgAlt: 'Hero image of the article Glucosamine Sources and Impacts', tags: ['chitin', 'fermentation'], more: '+4 more', moreAria: '4 more tags, see the article', moreM: '+5 more', moreAriaM: '5 more tags, see the article' },
        { series: 'Evidence review', title: 'Effectiveness of Glucosamine Supplements: Does it really work?', imgAlt: 'Hero image of the article Effectiveness of Glucosamine Supplements', tags: ['osteoarthritis', 'clinical trials'], more: '+3 more', moreAria: '3 more tags, see the article', moreM: '+4 more', moreAriaM: '4 more tags, see the article' }
      ],
      fcols: [
        { title: 'Explore', links: ['Explore Data', 'Insights', 'Ask AI (beta)', 'Glossary'] },
        { title: 'Project', links: ['About', 'Support the project', 'Contact'] }
      ]
    };
  }
}
