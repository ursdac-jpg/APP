// Fabrique docs/MAQUETTE_LETTRES_NOUVELLES_2026-12-24.html : les six brouillons de prototype.js, dessinés par l'application elle-même.
// Usage : NODE_PATH=<node_modules avec playwright> node docs/maquette_lettres_2026-12-24/construire.js
const fs = require('fs');
const path = require('path');
const racine = path.join(__dirname, '..', '..');
const { ouvrirPage } = require(path.join(racine, 'scripts/parcours/protocole/outils.js'));

const DESCRIPTIONS = {
  m1: 'Vos initiales dans un carré de couleur, à côté de votre nom.',
  m2: 'Tout l’en-tête au milieu, avec un petit trait. La plus calme.',
  m3: 'Nom et coordonnées réunis dans un cadre de couleur.',
  m4: 'Un trait de couleur descend le long de la lettre.',
  m5: 'Le poste visé écrit en blanc dans une bande de couleur, à la place de la ligne « Objet ».',
  m6: 'Vos coordonnées à droite, sur un fond très pâle.'
};
const TEXTE = ['Madame, Monsieur,',
  'Votre boulangerie accueille chaque matin les habitants du quartier. C’est ce contact régulier avec la clientèle que je recherche, et je vous propose ma candidature au poste de vendeuse.',
  'Pendant trois ans, à La Table du Marché, j’ai préparé et vendu des produits alimentaires en suivant les règles d’hygiène. J’ai aussi participé aux inventaires, suivi les stocks et gardé les équipements propres.',
  'Aux heures chargées, je reste attentive à chaque personne : je salue, j’écoute la demande et je rends la monnaie sans précipitation. Les horaires du matin me conviennent.',
  'Je serais heureuse de vous rencontrer pour vous montrer ma façon de travailler. Je me tiens à votre disposition au moment qui vous arrange.',
  'Je vous prie d’agréer, Madame, Monsieur, mes salutations distinguées.',
  'Camille Martin'].join('\n\n');
const REPERE = 'AB12CD';

(async () => {
  const { b, p } = await ouvrirPage(1280);
  await p.evaluate(fs.readFileSync(path.join(__dirname, 'prototype.js'), 'utf8'));
  const r = await p.evaluate(async ({ texte, repere }) => {
    dossier.identite = { prenom: 'Camille', nom: 'Martin', civilite: 'Madame', codePostal: '87000', ville: 'Limoges', adresse: '', telephone: '06 12 34 56 78', email: 'camille.martin@exemple.fr' };
    dossier.metierCible = 'Vendeuse en boulangerie';
    dossier.rechercheCandidature = Object.assign(dossier.rechercheCandidature || {}, { entreprise: 'Boulangerie des Halles', ville: 'Limoges' });
    dossier.ia = dossier.ia || {};
    dossier.ia.lettre = { lettre: { objet: 'Candidature au poste de vendeuse en boulangerie', texte: texte } };
    const lettres = [];
    for (const g of GABARITS_LETTRE_CO.filter((x) => /^m\d$/.test(x.id))) {
      dossier.lettreDestinataire = { gabarit: g.id, couleur: repere };
      const f = await construireFeuilleLettreGabarit();
      lettres.push({ id: g.id, nom: g.nom, wordFidele: g.wordFidele, nbPages: f.nbPages, css: f.css, html: f.html });
    }
    return { lettres: lettres, couleurs: COULEURS_LETTRE_CO, clair: window._protoTeinteClaire(repere) };
  }, { texte: TEXTE, repere: REPERE });
  await b.close();

  const rgb = (h) => 'rgb\\(\\s*' + [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16)).join(',\\s*') + '\\s*\\)';
  const remplacer = (t) => t.replace(new RegExp('#' + REPERE + '|' + rgb(REPERE), 'gi'), 'var(--acc)').replace(new RegExp('#' + r.clair + '|' + rgb(r.clair), 'gi'), 'var(--acc-clair)');
  const lettres = r.lettres.map((l) => Object.assign({}, l, { css: remplacer(l.css), html: remplacer(l.html), desc: DESCRIPTIONS[l.id] }));
  lettres.forEach((l) => console.log(l.id, l.nom, 'pages', l.nbPages, 'couleur', (l.css + l.html).split('var(--acc)').length - 1));
  const donnees = JSON.stringify({ lettres: lettres, couleurs: r.couleurs }).replace(/</g, '\\u003c');
  const gabarit = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8');
  fs.writeFileSync(path.join(racine, 'docs/MAQUETTE_LETTRES_NOUVELLES_2026-12-24.html'), gabarit.replace('/*DONNEES*/', () => donnees));
})();
