/* Homepage map preview: search, chips, questions and a light SVG drawing of the web around one entry.
   Ported from _exclude/design/reference/home-preview-logic.js (geometry and selection rules unchanged).
   The landing drawing is in the HTML, so nothing here blocks first paint. Data loads after first paint,
   or as soon as the visitor uses the search, chips or questions. */
(function () {
  'use strict';
  var root = document.getElementById('flow');
  if (!root) return;

  var form = root.querySelector('.hm-form');
  var input = document.getElementById('home-q');
  var list = document.getElementById('home-q-list');
  var live = root.querySelector('[data-live]');
  var chips = [].slice.call(root.querySelectorAll('.woo-chip[data-start]'));
  var gh = root.querySelector('.hm-gh'), gv = root.querySelector('.hm-gv');
  var H = { svg: gh.querySelector('svg'), labels: gh.querySelector('[data-labels]') };
  var V = { svg: gv.querySelector('svg'), labels: gv.querySelector('[data-labels]') };
  H.web = H.svg.querySelector('[data-web]'); H.title = H.svg.querySelector('title');
  V.web = V.svg.querySelector('[data-web]'); V.title = V.svg.querySelector('title');
  var more = root.querySelector('.hm-more'), moreTxt = more.querySelector('[data-more]');
  var full = more.querySelector('[data-full]'), fullSr = more.querySelector('[data-full-sr]');
  var countEl = root.querySelector('[data-count]');

  var LV = ['Product', 'Ingredient', 'Source', 'Raw material', 'Industry', 'Concern', 'Consequence', 'Impact'];
  var HEAD = ['Product', 'Contains', 'Made from', 'Sourced from', 'Supplied by', 'Associated with', 'Leading to', 'Resulting in'];
  var TOKEN = ['product', 'ingredient', 'source', 'source', 'industry', 'concern', 'consequence', 'impact'];
  var TYPE = { Item: 0, Composition: 1, Source: 2, rawMaterial: 3, Industry: 4, Concern: 5, Consequence: 6, Impact: 7 };
  var BASE = [8, 5, 5, 6, 5, 7, 6, 5];
  var CAP = 3, BR = 2, X0 = 75, DX = 150, TOP = 84, BOT = 462, VW = 1200, VH = 600, VWV = 360, ROW = 124;
  // Phone web: the viewBox is as wide as the drawing in CSS pixels, so entries keep one size at every width instead of
  // scaling up with a fixed 360-unit viewBox (2.2 times at 800px). KV draws them a little smaller than on desktop.
  var KV = 0.8, K = 1;

  var G = null, out = null, inn = null; // G.n[i] = [label, level, sustainable, degree, id]
  var status = 'idle', pending = null, sel = null, liveTimer = 0;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function f1(v) { return Math.round(v * 10) / 10; }

  /* ---------- data ---------- */
  // Same ;-separated parser as the Atlas, quotes included.
  function parse(t) {
    var rows = [], r = [], f = '', q = false, i, c;
    for (i = 0; i < t.length; i++) {
      c = t[i];
      if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ';') { r.push(f); f = ''; }
      else if (c === '\n') { r.push(f.replace(/\r$/, '')); rows.push(r); r = []; f = ''; }
      else f += c;
    }
    if (f || r.length) { r.push(f); rows.push(r); }
    var h = rows.shift().map(function (s) { return s.replace(/^﻿/, ''); });
    return rows.filter(function (x) { return x.length > 1; }).map(function (x) {
      var o = {}; h.forEach(function (k, j) { o[k] = x[j] || ''; }); return o;
    });
  }

  function build(nodes, edges) {
    var n = [], idx = {}, e = [], seen = {};
    nodes.forEach(function (r) {
      if (!(r.type in TYPE) || !r.label) return; // leaves out the country rows
      idx[r.id] = n.length;
      n.push([r.label, TYPE[r.type], r.is_sustainable === '1' ? 1 : 0, 0, r.id]);
    });
    edges.forEach(function (r) {
      var a = idx[r.from_node], b = idx[r.to_node];
      if (a !== undefined) n[a][3]++; // degree counts every link, same-level and country links too
      if (b !== undefined) n[b][3]++;
      if (a === undefined || b === undefined || r.is_same_level === '1' || n[a][1] === n[b][1]) return;
      var k = a + '>' + b;
      if (!seen[k]) { seen[k] = 1; e.push([a, b]); }
    });
    G = { n: n };
    out = n.map(function () { return []; }); inn = n.map(function () { return []; });
    e.forEach(function (p) { out[p[0]].push(p[1]); inn[p[1]].push(p[0]); });
  }

  function load() {
    if (status !== 'idle') return;
    status = 'loading';
    var get = function (url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }); };
    Promise.all([get(root.dataset.nodes), get(root.dataset.edges)]).then(function (t) {
      build(parse(t[0]), parse(t[1]));
      status = 'ready';
      countEl.textContent = G.n.length;
      var p = pending; pending = null;
      if (p) p();
    }).catch(function () {
      status = 'failed';
      countEl.textContent = 'many';
      var p = pending; pending = null;
      if (p) location.href = '/datavis';
    });
  }
  // Run now if the data is here; otherwise remember the latest request and run it on arrival.
  function whenReady(fn) {
    if (status === 'ready') return fn();
    if (status === 'failed') { location.href = '/datavis'; return; }
    pending = fn; load();
  }

  /* ---------- drawing ---------- */
  function pathOf(L, x, y, r) {
    if (L === 1) return 'M' + f1(x + r) + ' ' + y + 'L' + f1(x + r / 2) + ' ' + f1(y + r * 0.866) + 'L' + f1(x - r / 2) + ' ' + f1(y + r * 0.866) + 'L' + f1(x - r) + ' ' + y + 'L' + f1(x - r / 2) + ' ' + f1(y - r * 0.866) + 'L' + f1(x + r / 2) + ' ' + f1(y - r * 0.866) + 'Z';
    if (L === 4) return 'M' + f1(x - r * 1.3) + ' ' + f1(y - r * 0.8) + 'L' + f1(x + r * 1.3) + ' ' + f1(y - r * 0.8) + 'L' + x + ' ' + f1(y + r * 1.3) + 'Z';
    return 'M' + x + ' ' + (y - r) + 'L' + (x + r) + ' ' + y + 'L' + x + ' ' + (y + r) + 'L' + (x - r) + ' ' + y + 'Z';
  }
  // Circle for products, square for sources and raw materials, path for the rest.
  function shape(L, x, y, r, style, cls) {
    var a = (cls ? ' class="' + cls + '"' : '') + (style ? ' style="' + style + '"' : '');
    if (L === 0) return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + a + '></circle>';
    if (L === 2 || L === 3) return '<rect x="' + (x - r) + '" y="' + (y - r) + '" width="' + r * 2 + '" height="' + r * 2 + '"' + a + '></rect>';
    return '<path d="' + pathOf(L, x, y, r) + '"' + a + '></path>';
  }
  var lvOf = function (i) { return G.n[i][1]; };
  var radius = function (i) { return Math.round(((BASE[lvOf(i)] + Math.min(8, G.n[i][3] * 0.4)) * 1.2 + (i === sel ? 4 : 0)) * K); };
  var colorOf = function (i) { return G.n[i][2] === 1 ? 'var(--node-sustainable)' : 'var(--node-' + TOKEN[lvOf(i)] + ')'; };
  var hollowOf = function (i) { var L = lvOf(i); return G.n[i][3] === 0 || (L > 0 && inn[i].length === 0) || (L < 7 && out[i].length === 0); };

  // Width of the phone drawing, or the old 360 while it is hidden (desktop layout).
  function phoneWidth() { var w = Math.round(V.svg.parentNode.clientWidth); return w > 0 ? Math.max(240, w) : 360; }

  function render() {
    VWV = phoneWidth();
    var cols = {}, pos = {}, reach = {}, reachN = 0;
    cols[lvOf(sel)] = [sel];
    var byDeg = function (a, b) { return G.n[b][3] - G.n[a][3] || G.n[a][0].localeCompare(G.n[b][0]); };
    function grow(step, adj) {
      var placed = [sel], seen = {}, picks = {};
      seen[sel] = 1;
      for (var L = lvOf(sel) + step; L >= 0 && L <= 7; L += step) {
        var col = [];
        placed.filter(function (p) { return step > 0 ? lvOf(p) < L : lvOf(p) > L; }).forEach(function (p) {
          if (!picks[p]) picks[p] = adj[p].slice().sort(byDeg).slice(0, BR);
          // col.indexOf: two parents can pick the same entry; the reference logic placed it twice, leaving an empty slot
          picks[p].forEach(function (c) { if (lvOf(c) === L && !seen[c] && col.indexOf(c) < 0 && col.length < CAP) col.push(c); });
        });
        if (col.length) { cols[L] = col; col.forEach(function (c) { placed.push(c); seen[c] = 1; }); }
      }
      return placed;
    }
    var downSide = grow(1, out), upSide = grow(-1, inn);
    function walk(s, adj) {
      var st = [s];
      while (st.length) { var x = st.pop(); adj[x].forEach(function (y) { if (!reach[y] && y !== sel) { reach[y] = 1; reachN++; st.push(y); } }); }
    }
    walk(sel, out); walk(sel, inn);

    var levels = Object.keys(cols).map(Number);
    levels.slice().sort(function (a, b) { return Math.abs(a - lvOf(sel)) - Math.abs(b - lvOf(sel)); }).forEach(function (L) {
      var ids = cols[L].slice();
      var bary = function (i) { var nb = out[i].concat(inn[i]).filter(function (j) { return pos[j]; }); return nb.length ? nb.reduce(function (s, j) { return s + pos[j].y; }, 0) / nb.length : (TOP + BOT) / 2; };
      ids.sort(function (a, b) { return bary(a) - bary(b); });
      var gap = Math.min(110, (BOT - TOP) / Math.max(ids.length, 1));
      var start = (TOP + BOT) / 2 - gap * (ids.length - 1) / 2;
      ids.forEach(function (i, k) { pos[i] = { x: X0 + L * DX, y: Math.round(start + k * gap) }; });
    });
    var shown = function (j) { return pos[j] !== undefined; };
    var ids = Object.keys(pos).map(Number);
    var moreOf = function (i) {
      var h = 0;
      if (i === sel || downSide.indexOf(i) >= 0) h += out[i].filter(function (j) { return !shown(j); }).length;
      if (i === sel || upSide.indexOf(i) >= 0) h += inn[i].filter(function (j) { return !shown(j); }).length;
      return h ? '+' + h + ' more' : '';
    };

    // phone positions: products at the top, one row per level that has entries
    levels.sort(function (a, b) { return a - b; });
    var pv = {}, vh = levels.length * ROW + 6, rows = '', rowLabels = '';
    levels.forEach(function (L, k) {
      var yTop = 6 + k * ROW, row = cols[L].slice(), n = row.length;
      rows += '<line x1="0" x2="' + VWV + '" y1="' + yTop + '" y2="' + yTop + '" class="hm-rule"></line>';
      rowLabels += '<div class="hm-row" style="top:' + ((yTop + 4) / vh * 100).toFixed(3) + '%;color:var(--node-' + TOKEN[L] + ')">' + HEAD[L] + '</div>';
      var baryX = function (i) { var nb = out[i].concat(inn[i]).filter(function (j) { return pv[j]; }); return nb.length ? nb.reduce(function (a, j) { return a + pv[j].x; }, 0) / nb.length : VWV / 2; };
      row.sort(function (a, b) { return baryX(a) - baryX(b); });
      row.forEach(function (i, m) { pv[i] = { x: Math.round(VWV * (2 * m + 1) / (2 * n)), y: yTop + 48, n: n }; });
    });

    function draw(P, vertical, w, h) {
      K = vertical ? KV : 1;
      var edges = '', nodes = '', ring = '', labels = '';
      G.n.length && ids.forEach(function (a) {
        out[a].forEach(function (b) {
          if (!P[b]) return;
          var p = P[a], q = P[b], on = a === sel || b === sel, d, ar;
          if (vertical) {
            var y0 = p.y + radius(a) + (a === sel ? 7 : 0), tip = q.y - radius(b) - (b === sel ? 7 : 0) - 2, end = tip - 6, m = (y0 + end) / 2;
            d = 'M' + p.x + ' ' + y0 + 'C' + p.x + ' ' + m + ' ' + q.x + ' ' + m + ' ' + q.x + ' ' + end;
            ar = 'M' + q.x + ' ' + tip + 'L' + (q.x - 3.5) + ' ' + end + 'L' + (q.x + 3.5) + ' ' + end + 'Z';
          } else {
            var rq = radius(b) + (b === sel ? 7 : 0), tipx = q.x - rq - 2, endx = tipx - 6, mx = (p.x + endx) / 2;
            d = 'M' + p.x + ' ' + p.y + 'C' + mx + ' ' + p.y + ' ' + mx + ' ' + q.y + ' ' + endx + ' ' + q.y;
            ar = 'M' + tipx + ' ' + q.y + 'L' + endx + ' ' + (q.y - 3.5) + 'L' + endx + ' ' + (q.y + 3.5) + 'Z';
          }
          var op = on ? 0.95 : 0.55, c = colorOf(b);
          edges += '<path d="' + d + '" style="fill:none;stroke:' + c + ';stroke-opacity:' + op + ';stroke-width:' + (on ? 2 : 1.3) + '"></path>';
          edges += '<path d="' + ar + '" style="fill:' + c + ';fill-opacity:' + op + '"></path>';
        });
      });
      ids.forEach(function (i) {
        var L = lvOf(i), p = P[i], isSel = i === sel, r = radius(i), c = colorOf(i), hollow = hollowOf(i);
        var style = 'fill:' + (hollow ? 'var(--stage)' : c) + ';stroke:' + c + ';stroke-width:' + (hollow ? 2 : 1) + (hollow ? ';stroke-dasharray:3 2' : '');
        if (isSel) ring = shape(L, p.x, p.y, L >= 4 ? r + 8 : r + 6, '', 'hm-ring');
        var name = (isSel ? 'Selected: ' : 'Show the web of ') + G.n[i][0] + ', ' + LV[L].toLowerCase();
        nodes += '<a class="hm-n" href="/datavis#node=' + encodeURIComponent(G.n[i][4]) + '" data-i="' + i + '" aria-label="' + esc(name) + '"' + (isSel ? ' aria-current="true"' : '') + '>' + shape(L, p.x, p.y, r, style) + '</a>';
        var ext = (L === 4 ? r * 1.3 : r) + (isSel ? 8 : 0), mo = moreOf(i);
        var width = vertical ? (p.n === 1 ? '70%' : 'calc(' + (100 / p.n).toFixed(2) + '% - 10px)') : '';
        labels += '<div class="hm-lb' + (isSel ? ' hm-lb-sel' : '') + '" data-i="' + i + '" style="left:' + (p.x / w * 100).toFixed(3) + '%;top:' + ((p.y + ext + 5) / h * 100).toFixed(3) + '%' + (width ? ';width:' + width : '') + '">' +
          '<div class="hm-lb-t">' + esc(G.n[i][0]) + '</div>' + (mo ? '<div class="hm-lb-m">' + mo + '</div>' : '') + '</div>';
      });
      return { svg: edges + ring + nodes, labels: labels };
    }

    var name = G.n[sel][0];
    var desc = 'Preview of the web around ' + name + ': ' + levels.map(function (L) {
      return LV[L] + ': ' + cols[L].map(function (i) { return G.n[i][0]; }).join(', ');
    }).join('; ') + '.';
    var dh = draw(pos, false, VW, VH), dv = draw(pv, true, VWV, vh);
    H.web.innerHTML = dh.svg; H.labels.innerHTML = dh.labels; H.title.textContent = desc;
    V.web.innerHTML = rows + dv.svg; V.labels.innerHTML = rowLabels + dv.labels; V.title.textContent = desc;
    V.svg.setAttribute('viewBox', '0 0 ' + VWV + ' ' + vh); V.svg.setAttribute('width', VWV); V.svg.setAttribute('height', vh);
    H.svg.setAttribute('role', 'group');

    moreTxt.textContent = name + ' connects to ' + reachN + ' more ' + (reachN === 1 ? 'entry' : 'entries') + ' in our database, from its origins to its applications.';
    full.href = '/datavis#node=' + encodeURIComponent(G.n[sel][4]);
    fullSr.textContent = ' of ' + name + ' in Explore Data';
  }

  /* ---------- state ---------- */
  function select(i, focusNode) {
    sel = i;
    root.dataset.state = 'selected';
    more.hidden = false;
    input.value = G.n[i][0];
    closeList();
    chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.start === G.n[i][0])); });
    render();
    if (focusNode) {
      var layer = getComputedStyle(gh).display !== 'none' ? gh : gv;
      var el = layer.querySelector('.hm-n[data-i="' + i + '"]');
      if (el) el.focus();
    }
  }
  function findLabel(label) {
    var lc = label.toLowerCase();
    for (var i = 0; i < G.n.length; i++) if (G.n[i][0] === label) return i;
    for (i = 0; i < G.n.length; i++) if (G.n[i][0].toLowerCase() === lc) return i;
    return -1;
  }
  function pickLabel(label, focusNode) {
    whenReady(function () {
      var i = findLabel(label);
      if (i < 0) { location.href = '/datavis'; return; } // the entry was renamed or removed
      select(i, focusNode);
    });
  }

  /* ---------- search ---------- */
  function matches(q) {
    q = q.trim().toLowerCase();
    if (!q) return [];
    return G.n.map(function (n, i) { return { n: n, i: i, at: n[0].toLowerCase().indexOf(q) }; })
      .filter(function (o) { return o.at >= 0; })
      .sort(function (a, b) { return (a.at === 0 ? 0 : 1) - (b.at === 0 ? 0 : 1) || a.n[0].localeCompare(b.n[0]); })
      .slice(0, 6);
  }
  function say(msg) {
    clearTimeout(liveTimer);
    liveTimer = setTimeout(function () { live.textContent = msg; }, 400);
  }
  function closeList() { list.hidden = true; list.innerHTML = ''; say(''); }
  function showList() {
    var q = input.value.trim();
    if (!q) { closeList(); return; }
    var res = matches(q);
    if (res.length) {
      list.innerHTML = res.map(function (o) {
        return '<li><button type="button" class="hm-res" data-i="' + o.i + '"><span>' + esc(o.n[0]) + '</span><span class="hm-res-tier">' + LV[o.n[1]] + '</span></button></li>';
      }).join('');
      say(res.length + (res.length === 1 ? ' suggestion' : ' suggestions') + ' available');
    } else {
      list.innerHTML = '<li class="hm-none">Nothing matches yet. Try a shorter word, or search every entry in <a class="woo-link" href="/datavis">Explore Data</a>.</li>';
      say('No matching entries');
    }
    list.hidden = false;
  }

  input.addEventListener('focus', load);
  input.addEventListener('input', function () {
    if (status === 'failed') return;
    if (!input.value.trim()) { closeList(); return; }
    whenReady(showList);
  });
  form.addEventListener('submit', function (e) {
    if (status === 'failed') return; // the form goes to Explore Data
    e.preventDefault();
    var q = input.value;
    if (!q.trim()) return;
    whenReady(function () {
      var res = matches(q);
      if (res.length) select(res[0].i, false); else showList();
    });
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' && !list.hidden) {
      var b = list.querySelector('button');
      if (b) { e.preventDefault(); b.focus(); }
    } else if (e.key === 'Escape' && !list.hidden) {
      e.preventDefault(); closeList();
    }
  });
  list.addEventListener('keydown', function (e) {
    var items = [].slice.call(list.querySelectorAll('button')), k = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (e.key === 'ArrowUp' && k <= 0) { input.focus(); return; }
      var next = items[Math.min(items.length - 1, k + (e.key === 'ArrowDown' ? 1 : -1))];
      if (next) next.focus();
    } else if (e.key === 'Escape') {
      e.preventDefault(); closeList(); input.focus();
    }
  });
  list.addEventListener('click', function (e) {
    var b = e.target.closest('.hm-res');
    if (b) { select(+b.dataset.i, false); input.focus(); }
  });
  form.addEventListener('focusout', function (e) {
    if (!e.relatedTarget || !form.contains(e.relatedTarget)) setTimeout(function () { if (!form.contains(document.activeElement)) closeList(); }, 0);
  });
  document.addEventListener('click', function (e) { if (!form.contains(e.target)) closeList(); });

  /* ---------- chips, questions, entries ---------- */
  chips.forEach(function (c) { c.addEventListener('click', function () { pickLabel(c.dataset.start, false); }); });
  [].forEach.call(root.querySelectorAll('.hm-tz[data-start]'), function (t) {
    t.addEventListener('click', function () { pickLabel(t.dataset.start, true); });
  });
  root.querySelector('.hm-stage').addEventListener('click', function (e) {
    var el = e.target.closest('[data-i]');
    if (!el || !G) return;
    if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; // let the link open Explore Data
    e.preventDefault();
    select(+el.dataset.i, true);
  });

  // Redraw the phone web when its width changes (rotation, resizing, or switching from the desktop layout), keeping focus.
  if (window.ResizeObserver) new ResizeObserver(function () {
    if (sel === null || !G || phoneWidth() === VWV) return;
    var a = document.activeElement, fi = a && gv.contains(a) && a.classList.contains('hm-n') ? a.dataset.i : null;
    render();
    if (fi !== null) { var el = gv.querySelector('.hm-n[data-i="' + fi + '"]'); if (el) el.focus(); }
  }).observe(gv.querySelector('.hm-gv-in'));

  /* ---------- load after first paint ---------- */
  function idle() { (window.requestIdleCallback || function (fn) { setTimeout(fn, 1200); })(load, { timeout: 4000 }); }
  if (document.readyState === 'complete') idle(); else window.addEventListener('load', idle);
})();
