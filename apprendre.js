/* Aides à l'apprentissage, communes aux trois blocs (ajoutées par .github/enrichissement/enrichir.py).
   Tout reste dans le navigateur de l'étudiant : rien n'est envoyé.
   - quiz : répondre avec ses mots, comparer, noter ce qui est à revoir ;
   - TP : parties terminées, cases cochées, commandes affichées avec son numéro ;
   - bilan de compétences, repris dans la page « Mes compétences ». */
(function () {
  'use strict';
  var chemin = location.pathname.replace(/\/index\.html$/, '/');
  var mBloc = chemin.match(/\/(bloc[123])\//);
  if (!mBloc) return;
  var bloc = mBloc[1];
  var page = chemin.split('/').pop().replace(/\.html$/, '') || 'index';
  var estTP = /\/tp\//.test(chemin);
  var contenu = document.querySelector('article.content') || document.querySelector('.content');
  if (!contenu) return;

  /* ── mémoire du navigateur ── */
  var P = 'bachelor:' + bloc + ':';
  function lire(cle, defaut) {
    try { var v = localStorage.getItem(P + cle); return v === null ? defaut : JSON.parse(v); } catch (e) { return defaut; }
  }
  function ecrire(cle, v) { try { localStorage.setItem(P + cle, JSON.stringify(v)); } catch (e) {} }
  function empreinte(t) { var h = 0; for (var i = 0; i < t.length; i++) { h = (h * 31 + t.charCodeAt(i)) | 0; } return (h >>> 0).toString(36); }
  function el(nom, attrs, enfants) {
    var e = document.createElement(nom);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'texte') e.textContent = attrs[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    });
    (enfants || []).forEach(function (x) { e.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); });
    return e;
  }

  /* ── mon numéro : les commandes affichées avec mes adresses ── */
  var aNumero = bloc !== 'bloc1' && /10\.20\.N|1N0\d\d|hexaN|etuN|PROXMOX/.test(contenu.textContent);
  var numero = lire('numero', ''), hoteP = lire('proxmox', ''), dns = lire('dns', '');
  function adapter(t) {
    if (numero) {
      if (/10\\\.20\\\.N/.test(t)) t = t.replace(/10\.20\.3\./g, '10.20.' + numero + '.');
      t = t.replace(/10\.20\.N\b/g, '10.20.' + numero)
           .replace(/\b1N(\d{3})\b/g, '1' + numero + '$1')
           .replace(/\b(hexa|etu)N\b/g, '$1' + numero)
           .replace(/\bN(10|2[01]|4[01]|50|6[0-3]|70|8\d|99)\b/g, numero + '$1');
    }
    if (hoteP) t = t.replace(/\bPROXMOX\b/g, hoteP);
    if (dns) t = t.replace(/\bDNS-SECOURS\b/g, dns);
    return t;
  }
  if (aNumero && (numero || hoteP || dns)) {
    var marche = document.createTreeWalker(contenu, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        return n.parentNode.closest('.terminal, svg, script, style, figcaption, .sans-numero') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    var noeuds = []; while (marche.nextNode()) noeuds.push(marche.currentNode);
    noeuds.forEach(function (n) {
      var v = adapter(n.nodeValue);
      if (v === n.nodeValue) return;
      if (n.parentNode.closest('pre')) { n.nodeValue = v; return; }
      n.nodeValue = v;
      if (n.parentNode.tagName === 'CODE') n.parentNode.classList.add('perso');
    });
  }

  /* ── cases à cocher mémorisées ── */
  var cases = lire('cases:' + page, {});
  contenu.querySelectorAll('input[type=checkbox]').forEach(function (c) {
    if (c.closest('.fin-partie')) return;
    var li = c.closest('li') || c.parentNode;
    var cle = empreinte((li.textContent || '').trim().slice(0, 160));
    if (cases[cle]) c.checked = true;
    c.addEventListener('change', function () { if (c.checked) cases[cle] = 1; else delete cases[cle]; ecrire('cases:' + page, cases); });
  });

  /* ── suivi du TP : parties terminées ── */
  var suivi = el('div', { 'class': 'suivi', role: 'group', 'aria-label': 'Mon suivi' });
  if (estTP) {
    var parties = [].filter.call(contenu.querySelectorAll('h2'), function (h) { return /^Partie [A-Z]\b|^Étape \d/.test(h.textContent.trim()); });
    if (parties.length > 1) {
      var faits = lire('parties:' + page, {});
      var barre = el('span'), texte = el('span'), suite = el('a', { 'class': 'bouton', href: '#' });
      var maj = function () {
        var n = 0, prochaine = null;
        parties.forEach(function (h) {
          var ok = !!faits[h.id];
          if (ok) n++; else if (!prochaine) prochaine = h;
          var lien = document.querySelector('.page-toc a[href="#' + (window.CSS && CSS.escape ? h.id.replace(/"/g, '\\"') : h.id) + '"]');
          if (lien) lien.parentNode.classList.toggle('fait', ok);
        });
        texte.textContent = n + ' partie' + (n > 1 ? 's' : '') + ' sur ' + parties.length + ' terminée' + (n > 1 ? 's' : '');
        barre.style.width = (100 * n / parties.length) + '%';
        if (prochaine && n) { suite.style.display = ''; suite.href = '#' + prochaine.id; suite.textContent = 'Reprendre : ' + prochaine.textContent.trim().split(/[.:]/)[0]; }
        else suite.style.display = 'none';
      };
      parties.forEach(function (h) {
        var fin = h.nextElementSibling;
        while (fin && fin.tagName !== 'H2') { if (!fin.nextElementSibling) { fin = null; break; } fin = fin.nextElementSibling; }
        var nom = h.textContent.trim().match(/^(Partie [A-Z]|Étape \d+)/)[1];
        var c = el('input', { type: 'checkbox' }); c.checked = !!faits[h.id];
        var boite = el('div', { 'class': 'fin-partie' + (c.checked ? ' fait' : '') }, [el('label', {}, [c, ' J’ai terminé et vérifié la ' + nom.toLowerCase().replace(/ [a-z]$/, function (x) { return x.toUpperCase(); })])]);
        c.addEventListener('change', function () {
          if (c.checked) faits[h.id] = 1; else delete faits[h.id];
          ecrire('parties:' + page, faits); boite.classList.toggle('fait', c.checked); maj();
        });
        if (fin) fin.parentNode.insertBefore(boite, fin); else contenu.appendChild(boite);
      });
      suivi.appendChild(el('div', { 'class': 'ligne' }, [el('b', { texte: 'Mon avancement' }), texte, el('div', { 'class': 'barre-p' }, [barre]), suite]));
      maj();
    }
  }
  if (aNumero) {
    var sel = el('select', { id: 'hx-num' });
    ['', '1', '2', '3', '4', '5', '9'].forEach(function (v) { var o = el('option', { value: v, texte: v === '' ? 'N (non réglé)' : v }); if (String(numero) === v) o.selected = true; sel.appendChild(o); });
    var iP = el('input', { type: 'text', id: 'hx-prox', placeholder: 'adresse', value: hoteP }), iD = el('input', { type: 'text', id: 'hx-dns', placeholder: 'adresse', value: dns });
    var ok = function (t) { return t.trim().replace(/[^0-9A-Za-z.\-]/g, ''); };
    suivi.appendChild(el('div', { 'class': 'ligne sans-numero' }, [
      el('label', { 'for': 'hx-num', texte: 'Mon numéro' }), sel,
      el('label', { 'for': 'hx-prox', texte: 'PROXMOX' }), iP,
      el('label', { 'for': 'hx-dns', texte: 'DNS-SECOURS' }), iD,
      el('button', { 'class': 'bouton', type: 'button', texte: 'Adapter les commandes', onclick: function () {
        ecrire('numero', sel.value); ecrire('proxmox', ok(iP.value)); ecrire('dns', ok(iD.value)); location.reload();
      } }),
      el('span', { 'class': 'aide', texte: numero ? 'Les adresses et les ports de cette page sont affichés avec votre numéro. Les commandes sed qui remplacent N deviennent sans effet : lancez-les quand même, elles ne gênent pas. Les captures viennent du lab 9.'
        : 'Indiquez votre numéro une fois : toutes les pages du bloc afficheront vos adresses et vos ports, prêts à copier.' })
    ]));
  }
  if (suivi.children.length) {
    var toc = document.querySelector('.page-toc');
    if (toc && toc.parentNode) toc.parentNode.insertBefore(suivi, toc.nextSibling); else contenu.insertBefore(suivi, contenu.firstChild);
  }

  /* ── bilan de compétences ── */
  var NIVEAUX = ['Pas encore', 'Avec la fiche', 'Seul', 'Je sais l’expliquer'];
  var comp = lire('competences', {});
  function choix(id, rappel) {
    var g = el('div', { 'class': 'choix', role: 'group' });
    NIVEAUX.forEach(function (nom, n) {
      g.appendChild(el('button', { type: 'button', 'data-n': n, 'aria-pressed': comp[id] === n ? 'true' : 'false', texte: nom, onclick: function () {
        comp = lire('competences', {});
        if (comp[id] === n) delete comp[id]; else comp[id] = n;
        ecrire('competences', comp);
        [].forEach.call(g.children, function (b) { b.setAttribute('aria-pressed', String(comp[id] === +b.getAttribute('data-n'))); });
        if (rappel) rappel();
      } }));
    });
    return g;
  }
  var synthese = document.getElementById('synthese-competences');
  function majSynthese() {
    if (!synthese) return;
    var parCP = {}, total = 0, notees = 0, acquises = 0;
    document.querySelectorAll('[data-comp]').forEach(function (td) {
      var cp = td.getAttribute('data-cp'), v = comp[td.getAttribute('data-comp')];
      parCP[cp] = parCP[cp] || [0, 0]; parCP[cp][1]++; total++;
      if (v !== undefined) notees++;
      if (v >= 2) { parCP[cp][0]++; acquises++; }
    });
    synthese.textContent = '';
    synthese.appendChild(el('p', {}, [el('strong', { texte: acquises + ' compétences sur ' + total + ' acquises' }), ' (niveau « Seul » ou « Je sais l’expliquer »), ' + (total - notees) + ' pas encore évaluées.']));
    Object.keys(parCP).sort(function (a, b) { return a.length - b.length || (a < b ? -1 : 1); }).forEach(function (cp) {
      var b = el('span'); b.style.width = (100 * parCP[cp][0] / parCP[cp][1]) + '%';
      synthese.appendChild(el('div', { 'class': 'suivi' }, [el('div', { 'class': 'ligne' }, [el('b', { texte: cp }), el('div', { 'class': 'barre-p' }, [b]), el('span', { texte: parCP[cp][0] + ' / ' + parCP[cp][1] })])]));
    });
  }
  document.querySelectorAll('[data-comp]').forEach(function (td) { td.textContent = ''; td.appendChild(choix(td.getAttribute('data-comp'), majSynthese)); });
  majSynthese();
  var outils = document.getElementById('outils-competences');
  if (outils) {
    var fichier = el('input', { type: 'file', accept: '.json', style: 'display:none', onchange: function () {
      var f = fichier.files[0]; if (!f) return; var r = new FileReader();
      r.onload = function () {
        try {
          var d = JSON.parse(r.result); if (d.format !== 'bachelor-suivi' || d.bloc !== bloc) throw 0;
          Object.keys(d.donnees).forEach(function (k) { if (/^[\w:.\-]+$/.test(k)) ecrire(k, d.donnees[k]); }); location.reload();
        } catch (e) { alert('Ce fichier n’est pas un suivi du ' + bloc.replace('bloc', 'BLOC ') + '.'); }
      }; r.readAsText(f);
    } });
    outils.appendChild(el('button', { 'class': 'bouton', type: 'button', texte: 'Imprimer ou enregistrer en PDF', onclick: function () { window.print(); } }));
    outils.appendChild(document.createTextNode(' '));
    outils.appendChild(el('button', { 'class': 'bouton', type: 'button', texte: 'Enregistrer mon suivi dans un fichier', onclick: function () {
      var d = {}; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf(P) === 0) d[k.slice(P.length)] = JSON.parse(localStorage.getItem(k)); } } catch (e) {}
      var a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ format: 'bachelor-suivi', bloc: bloc, donnees: d }, null, 1)], { type: 'application/json' })), download: 'suivi-' + bloc + '.json' });
      document.body.appendChild(a); a.click(); a.remove();
    } }));
    outils.appendChild(document.createTextNode(' '));
    outils.appendChild(el('button', { 'class': 'bouton', type: 'button', texte: 'Reprendre un suivi enregistré', onclick: function () { fichier.click(); } }));
    outils.appendChild(fichier);
  }

  /* ── quiz : répondre, comparer, noter ── */
  var hQuiz = contenu.querySelector('h2#quiz');
  if (hQuiz) {
    var liste = hQuiz.nextElementSibling, detail = null;
    while (liste && liste.tagName !== 'OL' && liste.tagName !== 'H2') liste = liste.nextElementSibling;
    detail = liste; while (detail && detail.tagName !== 'DETAILS') detail = detail.nextElementSibling;
    var rep = detail && detail.querySelector('ol');
    if (liste && liste.tagName === 'OL' && rep && liste.children.length === rep.children.length) {
      var etat = lire('quiz:' + page, {});
      var boite = el('div', { 'class': 'quiz' }), pied = el('div', { 'class': 'bilan-quiz' }), blocsQ = [];
      var majQ = function () {
        var j = 0, r = 0; blocsQ.forEach(function (q, i) { var v = (etat[i] || {}).v; q.classList.toggle('juste', v === 1); q.classList.toggle('revoir', v === 0); if (v === 1) j++; if (v === 0) r++; });
        pied.textContent = '';
        pied.appendChild(el('span', {}, [el('strong', { texte: j + ' juste' + (j > 1 ? 's' : '') + ' sur ' + blocsQ.length }), r ? ', ' + r + ' à revoir' : '']));
        if (r) pied.appendChild(el('button', { 'class': 'bouton', type: 'button', texte: 'Refaire les questions à revoir', onclick: function () {
          var premiere = null; blocsQ.forEach(function (q, i) { if ((etat[i] || {}).v === 0) { delete etat[i]; q._remise(); premiere = premiere || q; } }); ecrire('quiz:' + page, etat); majQ(); if (premiere) premiere.scrollIntoView();
        } }));
        if (j + r) pied.appendChild(el('button', { 'class': 'bouton', type: 'button', texte: 'Tout recommencer', onclick: function () { etat = {}; ecrire('quiz:' + page, etat); blocsQ.forEach(function (q) { q._remise(); }); majQ(); } }));
      };
      [].slice.call(liste.children).forEach(function (li, i) {
        var enonce = el('div', { 'class': 'enonce' }, [el('span', { 'class': 'no', texte: (i + 1) + '.' })]);
        while (li.firstChild) enonce.appendChild(li.firstChild);
        var zone = el('textarea', { 'aria-label': 'Votre réponse à la question ' + (i + 1), placeholder: 'Répondez avec vos mots avant de regarder la correction.' });
        var cor = el('div', { 'class': 'correction' }); cor.innerHTML = rep.children[i].innerHTML; cor.hidden = true;
        var note = el('span', {}, []); note.hidden = true;
        var voir = el('button', { 'class': 'bouton plein', type: 'button', texte: 'Comparer avec la correction', onclick: function () { cor.hidden = false; note.hidden = false; voir.style.display = 'none'; } });
        [['J’avais juste', 1], ['À revoir', 0]].forEach(function (c) { note.appendChild(el('button', { 'class': 'bouton', type: 'button', texte: c[0], onclick: function () { etat[i] = { r: zone.value, v: c[1] }; ecrire('quiz:' + page, etat); majQ(); } })); note.appendChild(document.createTextNode(' ')); });
        zone.addEventListener('change', function () { etat[i] = etat[i] || {}; etat[i].r = zone.value; ecrire('quiz:' + page, etat); });
        var q = el('div', { 'class': 'question' }, [enonce, zone, el('div', { 'class': 'actions' }, [voir, note]), cor]);
        q._remise = function () { zone.value = ''; cor.hidden = true; note.hidden = true; voir.style.display = ''; };
        if (etat[i]) { zone.value = etat[i].r || ''; if (etat[i].v !== undefined) { cor.hidden = false; note.hidden = false; voir.style.display = 'none'; } }
        blocsQ.push(q); boite.appendChild(q);
      });
      boite.appendChild(pied); liste.parentNode.replaceChild(boite, liste); detail.remove(); majQ();
    }
  }

  /* ── agrandir une capture ou un schéma ── */
  document.addEventListener('click', function (ev) {
    var img = ev.target.closest && ev.target.closest('.capture img');
    if (!img) return;
    var f = function () { l.remove(); document.removeEventListener('keydown', t); };
    var t = function (e) { if (e.key === 'Escape') f(); };
    var l = el('div', { 'class': 'loupe ajuste', role: 'dialog', 'aria-label': img.alt, onclick: f }, [el('img', { src: img.src, alt: img.alt }), el('button', { 'class': 'bouton fermer', type: 'button', texte: 'Fermer' })]);
    document.body.appendChild(l); document.addEventListener('keydown', t); l.querySelector('button').focus();
  });

  /* captures lisibles au clavier */
  contenu.querySelectorAll('.capture img').forEach(function (i) { i.tabIndex = 0; i.addEventListener('keydown', function (e) { if (e.key === 'Enter') i.click(); }); });
  window.addEventListener('beforeprint', function () { contenu.querySelectorAll('.quiz .correction').forEach(function (c) { c._h = c.hidden; c.hidden = false; }); });
  window.addEventListener('afterprint', function () { contenu.querySelectorAll('.quiz .correction').forEach(function (c) { c.hidden = c._h; }); });
})();
