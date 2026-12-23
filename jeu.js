/* TeteBeche — moteur pur. Se débarrasser de cartes à deux valeurs : toute carte reprise se retourne. */
(function (root, f) { var x = f(); if (typeof module !== 'undefined' && module.exports) module.exports = x; else root.Jeu = x; })(this, function () {
  'use strict';
  function rnd(n) { return Math.floor(Math.random() * n); }
  function melange(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function serie(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  /* 40 cartes différentes (paires de valeurs). La composition exacte de l'original n'est pas publiée : celle-ci est la nôtre.
     Retirées à 4 joueurs : 4 ; à 3 : 10 ; à 2 : 20 (10 cartes chacun). */
  var RETRAIT = ['3-10', '4-9', '5-8', '6-7', '1-2', '2-10', '3-9', '4-8', '5-7', '1-10', '1-3', '2-4', '3-5', '4-6', '6-8', '7-9', '1-9', '2-8', '3-7', '5-10'], ABS = ['1-4', '8-10', '9-10', '8-9', '7-10'];
  function paquet(n) { var d = [], a, b, k, r = RETRAIT.slice(0, { 5: 0, 4: 4, 3: 10, 2: 20 }[n]); for (a = 1; a <= 10; a++) for (b = a + 1; b <= 10; b++) { k = a + '-' + b; if (ABS.indexOf(k) < 0 && r.indexOf(k) < 0) d.push([a, b]); } return d; }
  function inv(c) { return [c[1], c[0]]; }
  function newRound(G) {
    var d = melange(paquet(G.n).map(function (c) { return Math.random() < .5 ? c : inv(c); })), nb = d.length / G.n, R;
    R = G.R = { phase: 'jeu', turn: 0, zone: 0, main: G.seats.map(function () { return tri(d.splice(0, nb)); }), series: serie(G.n === 2 ? 4 : G.n).map(function () { return null; }), sorti: [], tours: 0, def: [] };
    R.main.forEach(function (h, p) { if (h.some(function (c) { return c[0] + c[1] === 6 && (c[0] === 1 || c[1] === 1); })) R.turn = p; });      // la carte 1/5 commence
    R.zone = G.n === 2 ? R.turn * 2 + 1 : R.turn;
  }
  function tri(h) { return h.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); }
  function prop(G, z) { return G.n === 2 ? z >> 1 : z; }
  function attend(G) { return G.R.phase === 'over' ? [] : [G.R.turn]; }
  function nom(G, p) { return G.seats[p].name.replace(/[<&]/g, ''); }
  function memeTaille(R, k, sauf) { for (var z = 0; z < R.series.length; z++) if (z !== sauf && R.series[z] && R.series[z].length === k) return z; return -1; }
  function peutPoser(G, v, k) { var z = memeTaille(G.R, k, G.R.zone); return z < 0 || v > G.R.series[z][0][0]; }
  function peutAjouter(G, z, v) { var R = G.R, s = R.series[z]; if (!s || z === R.zone || prop(G, z) === R.turn || s[0][0] !== v) return false; var y = memeTaille(R, s.length + 1, z); return y < 0 || y === R.zone || v > R.series[y][0][0]; }
  function bat(G, z) {      // la série en z est battue : retour en main, retournée (ou défausse si son propriétaire est déjà sorti)
    var R = G.R, p = prop(G, z), s = R.series[z]; R.series[z] = null;
    if (R.sorti.indexOf(p) < 0) { R.main[p] = tri(R.main[p].concat(s.map(inv))); return ' ' + nom(G, p) + ' reprend ' + s.length + ' carte' + (s.length > 1 ? 's' : '') + '.'; }
    R.def = R.def.concat(s); return '';
  }
  function finTour(G) {
    var R = G.R, p = R.turn, n = G.n;
    R.tours++;
    if (!R.main[p].length) {
      R.sorti.push(p); G.note += ' ' + nom(G, p) + ' n\'a plus de carte !';
      if (n === 2 || R.sorti.length === 2) return fin(G, R.sorti);
    }
    if (R.tours > 400) return fin(G, R.sorti.concat(serie(n).filter(function (q) { return R.sorti.indexOf(q) < 0; }).sort(function (a, b) { return R.main[a].length - R.main[b].length; })).slice(0, 2));
    if (n === 2 && R.zone % 2 === 0) R.zone++;
    else {
      do { R.turn = (R.turn + 1) % n; if (R.sorti.indexOf(R.turn) >= 0 && R.series[R.turn]) { R.def = R.def.concat(R.series[R.turn]); R.series[R.turn] = null; } } while (R.sorti.indexOf(R.turn) >= 0);
      R.zone = n === 2 ? R.turn * 2 : R.turn;
    }
    if (R.series[R.zone]) R.def = R.def.concat(R.series[R.zone]);
    R.series[R.zone] = null;      // début de tour : la série du tour précédent est défaussée
  }
  function fin(G, ordre) {
    var g = G.seats.map(function () { return 0; }); if (G.n === 2) g[ordre[0]] = 1; else { g[ordre[0]] = 2; g[ordre[1]] = 1; }
    G.R.phase = 'over'; G.rounds.push(g); G.totals = G.totals.map(function (t, p) { return t + g[p]; }); G.over = Math.max.apply(null, G.totals) >= (G.n === 2 ? 2 : 4);
  }
  function act(G, p, a) {
    var R = G.R, h = R.main[p], z, l, v;
    if (!a) return false;
    if (a.t === 'pose') {
      if (!a.i || !a.i.length || a.i.some(function (i, k) { return !h[i] || a.i.indexOf(i) !== k; })) return false;
      l = a.i.map(function (i) { return h[i]; }); v = l[0][0];
      if (l.some(function (c) { return c[0] !== v; }) || !peutPoser(G, v, l.length)) return false;
      R.main[p] = h.filter(function (c, i) { return a.i.indexOf(i) < 0; }); G.note = nom(G, p) + ' pose ' + l.length + ' × ' + v + '.';
      z = memeTaille(R, l.length, R.zone); if (z >= 0) G.note += bat(G, z);
      R.series[R.zone] = l; finTour(G); return true;
    }
    if (a.t === 'ajoute') {
      if (!h[a.i] || !peutAjouter(G, a.z, h[a.i][0])) return false;
      z = memeTaille(R, R.series[a.z].length + 1, a.z); R.series[a.z].push(h[a.i]); R.main[p] = h.filter(function (c, i) { return i !== a.i; });
      G.note = nom(G, p) + ' ajoute une carte chez ' + nom(G, prop(G, a.z)) + '.'; if (z >= 0) G.note += bat(G, z);
      finTour(G); return true;
    }
    if (a.t === 'prend') {
      if (!R.series[a.z] || prop(G, a.z) === p) return false;
      R.main[p] = tri(h.concat(R.series[a.z].map(inv))); G.note = nom(G, p) + ' prend la série de ' + nom(G, prop(G, a.z)) + '.'; R.series[a.z] = null; finTour(G); return true;
    }
    if (a.t === 'retourne') { R.main[p] = tri(h.map(inv)); G.note = nom(G, p) + ' retourne toute sa main.'; finTour(G); return true; }
    return false;
  }
  function groupes(h) { var g = {}; h.forEach(function (c) { g[c[0]] = (g[c[0]] || 0) + 1; }); return g; }
  function cout(h) {      // tours estimés pour vider cette main
    function k(m) { var g = groupes(m), s = 0; for (var v in g) s += g[v] === 1 ? 1.15 - v * .03 : 1; return s; }
    return Math.min(k(h), k(h.map(inv)) + 1);
  }
  function coups(G, p) {
    var R = G.R, h = R.main[p], o = [{ t: 'retourne' }], par = {};
    h.forEach(function (c, i) { (par[c[0]] = par[c[0]] || []).push(i); });
    for (var v in par) for (var k = 1; k <= par[v].length; k++) if (peutPoser(G, +v, k)) o.push({ t: 'pose', i: par[v].slice(0, k) });
    R.series.forEach(function (s, z) { if (!s || prop(G, z) === p) return; if (R.sorti.indexOf(prop(G, z)) < 0) o.push({ t: 'prend', z: z }); if (par[s[0][0]] && peutAjouter(G, z, s[0][0])) o.push({ t: 'ajoute', i: par[s[0][0]][0], z: z }); });
    return o;
  }
  /* Niveau fort : les 4 meilleurs coups sont essayés sur des mains adverses tirées parmi les cartes non vues. */
  function cle(c) { return Math.min(c[0], c[1]) + '-' + Math.max(c[0], c[1]); }
  function bot(G, p) {
    if (G.seats[p].bot < 3) return simple(G, p);
    var l = simple(G, p, true).slice(0, 4), R = G.R, vu = {}, pts = l.map(function () { return 0; }), base = JSON.stringify(G), i, inc;
    if (l.length < 2 || l[0].s < -5 || R.tours > 150) return l[0].a;
    R.main[p].concat(R.def).forEach(function (c) { vu[cle(c)] = 1; }); R.series.forEach(function (s) { if (s) s.forEach(function (c) { vu[cle(c)] = 1; }); });
    inc = paquet(G.n).filter(function (c) { return !vu[cle(c)]; });
    for (i = 0; i < 24; i++) {
      var d = melange(inc.slice()).map(function (c) { return Math.random() < .5 ? c : inv(c); }), mains = R.main.map(function (h, q) { return q === p ? h : tri(d.splice(0, h.length)); });
      l.forEach(function (x, k) {
        var g = JSON.parse(base), n = 0; g.R.main = JSON.parse(JSON.stringify(mains)); g.seats.forEach(function (z) { z.bot = 2; });
        act(g, p, x.a); while (g.R.phase !== 'over' && n++ < 120) act(g, g.R.turn, simple(g, g.R.turn));
        if (g.R.phase === 'over') g.rounds[g.rounds.length - 1].forEach(function (v, q) { pts[k] += q === p ? v : -v / (g.n - 1); });
      });
    }
    return l[pts.indexOf(Math.max.apply(null, pts))].a;
  }
  function simple(G, p, liste) {
    var R = G.R, niv = G.seats[p].bot, h = R.main[p], best = null, bs = 1e9, tout = [];
    coups(G, p).forEach(function (a) {
      var m = h, s = 0, z, v, k;
      if (a.t === 'pose') {
        m = h.filter(function (c, i) { return a.i.indexOf(i) < 0; }); v = h[a.i[0]][0]; k = a.i.length;
        var danger = (10 - v) / 10 * (k === 1 ? .8 : k === 2 ? .55 : k === 3 ? .3 : .12), rev = h.filter(function (c, i) { return a.i.indexOf(i) >= 0; }).map(inv);
        s = cout(m) + (niv > 1 ? danger * Math.max(.2, cout(m.concat(rev)) - cout(m)) : 0);
        z = memeTaille(R, k, R.zone); if (niv > 1 && z >= 0) s -= .15 * k;
        if (!m.length) s = -10;
      } else if (a.t === 'ajoute') { m = h.filter(function (c, i) { return i !== a.i; }); s = cout(m) - (niv > 1 ? .1 : 0); if (!m.length) s = -10; }
      else if (a.t === 'prend') { m = h.concat(R.series[a.z].map(inv)); s = cout(m) + .5; }
      else { m = h.map(inv); s = cout(m) + .3; }
      if (niv === 3) {      // gêner un adversaire presque sorti
        G.seats.forEach(function (x, q) { if (q !== p && R.sorti.indexOf(q) < 0 && !R.main[q].length) { /* sa série va lui échapper */ } else if (q !== p && R.main[q].length <= 2 && a.t === 'pose') { z = memeTaille(R, a.i.length, R.zone); if (z >= 0 && prop(G, z) === q) s -= .8; } });
        if (a.t === 'pose' && a.i.length < groupes(h)[h[a.i[0]][0]]) s += .1;
      }
      s += Math.random() * (niv === 1 ? 2.2 : niv === 2 ? .7 : .08) + (R.tours > 150 ? Math.random() * 2 : 0);
      tout.push({ a: a, s: s }); if (s < bs) { bs = s; best = a; }
    });
    return liste ? tout.sort(function (a, b) { return a.s - b.s; }) : best;
  }
  return { id: 'tetebeche', nom: 'TeteBeche', format: 1, bots: function (m) { return m === 'solo' ? [1, 2, 3, 4] : [0, 1, 2, 3]; }, botsDefaut: function (m) { return m === 'solo' ? 2 : 1; },
    texteSolo: '2 à 5 joueurs, trois niveaux', texteOnline: 'À deux, avec des ordinateurs en plus si tu veux', options: [], delai: function () { return 1400; },
    newRound: newRound, attend: attend, act: act, bot: bot, coups: coups, peutPoser: peutPoser, peutAjouter: peutAjouter, prop: prop, paquet: paquet,
    winners: function (G) { var m = Math.max.apply(null, G.totals); return serie(G.n).filter(function (p) { return G.totals[p] === m; }); } };
});
