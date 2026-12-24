// Rejoue les parcours des « Outils d'analyse » avec un CV fictif, dans l'application elle-même (navigateur intégré).
//   const s = document.createElement('script'); s.src = '/docs/essais_prompts/analyse/parcours.js'; document.head.appendChild(s);
// Puis : await ESSAIS_ANALYSE.ats() ; le message copié est aussi gardé dans localStorage.ESSAI_msg.
// L'ouverture automatique de l'assistant est bloquée le temps de l'essai, sinon elle remplace la page de l'application.
(function () {
  var E = window.ESSAIS_ANALYSE = { copie: '', erreurs: [] };
  navigator.clipboard.writeText = function (t) { E.copie = t; try { localStorage.setItem('ESSAI_msg', t); } catch (x) {} return Promise.resolve(); };
  window.open = function () { return { closed: false, focus: function () {} }; };
  window.addEventListener('error', function (e) { E.erreurs.push(e.message); });
  window.addEventListener('unhandledrejection', function (e) { E.erreurs.push(String(e.reason)); });

  var w = E.attendre = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var vis = E.visibles = function (s) { return Array.prototype.filter.call(document.querySelectorAll(s), function (b) { return b.getClientRects().length; }); };
  E.clic = async function (texte) {
    var b = vis('button,[role=button],summary,label,a').find(function (x) { return x.innerText.trim().replace(/\s+/g, ' ').indexOf(texte) !== -1; });
    if (!b) { return 'ABSENT ' + texte; }
    b.click(); await w(900); return 'ok';
  };
  E.saisir = async function (id, valeur) {
    var e = document.getElementById(id);
    if (!e) { return 'ABSENT ' + id; }
    e.focus(); e.value = valeur;
    e.dispatchEvent(new Event('input', { bubbles: true }));
    e.dispatchEvent(new Event('change', { bubbles: true }));
    await w(400); return 'ok';
  };
  E.vue = function (n) {
    var a = document.querySelector('.modal.show') || document.querySelector('#app');
    return { h: location.hash, t: a.innerText.replace(/\n{2,}/g, '\n').slice(0, n || 1500),
      b: vis('button,[role=button]').map(function (b) { return b.innerText.trim().replace(/\n/g, ' ').slice(0, 45); }).filter(Boolean).slice(0, 30) };
  };

  E.CV = 'Sandrine Morel\n06 12 34 56 78\nsandrine.morel@exemple.fr\n\nEXPÉRIENCES\nEmployée libre-service, Carrefour Market, Limoges, 2021-2025\n' +
    '- je mettais les produits dans les rayons et je regardais les dates\n- je renseignais les clients\n- je tenais la caisse aux heures chargées\n' +
    'Agent de service, EHPAD Les Tilleuls, 2018-2020\n- nettoyage des chambres, service des repas\n\nFORMATION\nCAP Vente, 2017\nPermis B';
  E.OFFRE = 'Intersport Limoges recherche un vendeur en articles de sport (H/F). Missions : accueil et conseil des clients, mise en rayon, encaissement, ' +
    'gestion des stocks et inventaires, fidélisation. Profil : sens du service, esprit d’équipe, goût pour le sport, expérience en commerce appréciée.';

  // Lettre avec deux écarts voulus : dates différentes du CV (depuis 2019) et métier « boulangerie » au lieu du sport.
  E.LETTRE = 'Madame, Monsieur,\n\nJe vous propose ma candidature au poste de vendeuse en boulangerie. Employée libre-service chez Carrefour Market depuis 2019, ' +
    'j’ai appris à tenir une caisse et à conseiller les clients. J’ai également encadré une équipe de cinq personnes.\n\n' +
    'Disponible dès maintenant, je serais heureuse de vous rencontrer.\n\nVeuillez agréer, Madame, Monsieur, mes salutations distinguées.';

  // Coller un texte, le relire, retirer ce qui est personnel, enregistrer.
  E.deposer = async function (texte, rang) {
    var boutons = vis('button').filter(function (b) { return b.innerText.trim() === 'Coller le texte'; });
    if (!boutons[rang || 0]) { return 'ABSENT Coller le texte'; }
    boutons[rang || 0].click(); await w(900);
    var ta = vis('textarea').find(function (t) { return !t.value && t.id !== 'ctChampQuestions'; });
    ta.value = texte; ta.dispatchEvent(new Event('input', { bubbles: true }));
    var s = [await E.clic('Relire et masquer ce texte')];
    await E.clic('Retirer toutes les informations sensibles');
    s.push(await E.clic('Enregistrer'));
    return s.filter(function (x) { return x !== 'ok'; }).join(' ') || 'ok';
  };

  // « Les mots de votre CV » : jusqu'à l'écran où l'on colle la réponse.
  E.ats = async function () {
    var suite = [];
    naviguerVers('ats-intro'); await w(1000);
    suite.push(await E.clic('Comparer les mots de mon CV'));
    suite.push(await E.clic('Coller le texte'));
    var ta = vis('textarea')[0]; ta.value = E.CV; ta.dispatchEvent(new Event('input', { bubbles: true }));
    suite.push(await E.clic('Relire et masquer ce texte'));
    suite.push(await E.clic('Retirer toutes les informations sensibles'));
    suite.push(await E.clic('Enregistrer'));
    suite.push(await E.clic('Un métier précis'));
    suite.push(await E.saisir('rechercheMetierCibleInput', 'Vendeur en articles de sport'));
    await w(2000);
    var p = vis('*').filter(function (x) { return x.children.length < 4 && x.innerText && x.innerText.indexOf('Vendeur en articles de sport') !== -1 && x.innerText.length < 60; }).pop();
    if (p) { p.click(); await w(1200); }
    suite.push(await E.clic('Je réponds à une offre d’emploi'));
    suite.push(await E.saisir('ciblageEntreprise', 'Intersport Limoges'));
    suite.push(await E.saisir('ciblageOffre', E.OFFRE));
    suite.push(await E.clic('Continuer'));
    E.copie = '';
    suite.push(await E.clic('Aller sur ChatGPT'));
    await E.clic('Je comprends, continuer'); await w(2000);
    return { suite: suite.filter(function (s) { return s !== 'ok'; }), n: E.copie.length, perso: E.copie.match(/06 12|exemple\.fr|Morel|Sandrine/g) || [] };
  };
})();
