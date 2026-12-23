/* TeteBeche — affichage. */
(function () {
  'use strict';
  var J = window.Jeu;
  function A(a) { return window.Noyau.act(a); } function Se(s) { return window.Noyau.sel(s); }
  function carte(k, x, at) { var t = at ? 'button' : 'div'; return '<' + t + ' class="c tb ' + (x || '') + '"' + (at || '') + ' aria-label="' + k[0] + ', au dos ' + k[1] + '"><span class="ht h' + k[0] + '">' + k[0] + '</span><span class="bs h' + k[1] + '">' + k[1] + '</span></' + t + '>'; }
  function rend(c) {
    var G = c.G, R = c.R, me = c.me, S = c.S, o = '', t = '', mine = '', ac = '', l = S.l || [], h = me >= 0 ? R.main[me] : [], v = l.length && h[l[0]] ? h[l[0]][0] : null;
    G.seats.forEach(function (s, p) { if (p !== me) o += '<div class="opp' + (R.turn === p && R.phase !== 'over' ? ' turn' : '') + '"><div class="nm"><span>' + c.nom(p) + '</span><em>' + G.totals[p] + ' pt' + (G.totals[p] > 1 ? 's' : '') + '</em></div><div class="inf">' + (R.sorti.indexOf(p) >= 0 ? 'sorti !' : R.main[p].length + ' cartes en main') + '</div></div>'; });
    t = '<div class="zones">' + R.series.map(function (s, z) {
      var p = J.prop(G, z), mien = p === me, b = '';
      if (c.actif && s && !mien) { b = '<button class="mini-b"' + A({ t: 'prend', z: z }) + '>Prendre</button>'; if (l.length === 1 && J.peutAjouter(G, z, v)) b = '<button class="mini-b fort"' + A({ t: 'ajoute', i: l[0], z: z }) + '>Ajouter le ' + v + '</button>' + b; }
      return '<div class="zone' + (z === R.zone && R.phase !== 'over' ? ' ici' : '') + '"><small>' + c.nom(p) + (G.n === 2 ? ' · zone ' + (z % 2 + 1) : '') + '</small><div class="rang serre2">' + (s ? s.map(function (k) { return carte(k); }).join('') : '<div class="c vide"></div>') + '</div>' + b + '</div>'; }).join('') + '</div>';
    if (me >= 0) {
      mine = '<div class="titreMain">' + (R.sorti.indexOf(me) >= 0 ? 'Tu es sorti !' : 'Seule la valeur du haut compte') + ' · ' + G.totals[me] + ' pt' + (G.totals[me] > 1 ? 's' : '') + '</div><div class="main"' + (h.length > 12 ? ' style="--cw:43px"' : '') + '>' + h.map(function (k, i) { return carte(k, l.indexOf(i) >= 0 ? 'on' : '', c.actif ? Se(i) : ''); }).join('') + '</div>';
      if (c.actif) ac = (l.length ? '<button class="btn sun"' + (J.peutPoser(G, v, l.length) ? '' : ' disabled') + A({ t: 'pose', i: l }) + '>Poser ' + l.length + ' × ' + v + '</button>' : '') + '<button class="btn ghost"' + A({ t: 'retourne' }) + '>Retourner ma main</button>';
    }
    return { sous: G.n === 2 ? 'Premier à 2 manches' : 'Premier à 4 points', opps: o, table: t, mine: mine, actions: ac,
      msg: R.phase === 'over' ? 'Manche terminée' : !c.actif ? 'Au tour de ' + c.nom(R.turn) + '…' : l.length && !J.peutPoser(G, v, l.length) ? 'Il faut battre l\'autre série de ' + l.length : 'Pose, ajoute, prends ou retourne' + (G.n === 2 ? ' (zone ' + (R.zone % 2 + 1) + ')' : '') };
  }
  window.Vue = { rend: rend, sel: function (S, s, c) { var i = +s, h = c.R.main[c.me]; S.l = S.l || []; var k = S.l.indexOf(i); if (k >= 0) S.l.splice(k, 1); else { if (S.l.length && h[S.l[0]][0] !== h[i][0]) S.l = []; S.l.push(i); } },
    hero: function () { return [[1, 5], [8, 2], [3, 6]].map(function (x) { return carte(x); }).join(''); },
    regles: '<h4>But</h4><p>Vider sa main. Chaque carte a deux valeurs : seule celle du haut compte, et tu ne peux pas retourner tes cartes quand tu veux.</p><h4>À ton tour</h4><p>Ta série du tour précédent est défaussée, puis tu choisis une action :</p><ul><li><b>Poser</b> une ou plusieurs cartes de même valeur. S\'il y a déjà une série de même taille sur la table, la tienne doit être plus forte : le joueur battu reprend ses cartes, retournées.</li><li><b>Ajouter</b> une carte de même valeur à la série d\'un autre. Elle doit alors battre l\'éventuelle série de sa nouvelle taille.</li><li><b>Prendre</b> la série d\'un autre : ses cartes arrivent retournées dans ta main.</li><li><b>Retourner</b> toute ta main.</li></ul><h4>Points</h4><p>Le premier sorti marque 2 points, le deuxième 1 point et la manche s\'arrête. Premier à 4 points.</p><h4>À deux</h4><p>Chacun a deux zones et joue deux fois de suite, une fois par zone (celui qui commence ne joue que sa zone 2 au premier tour). Le premier sorti gagne la manche ; il en faut deux.</p>' };
})();
