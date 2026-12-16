const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { VIDEOS_PRESENTATION, VIDEOS_GESTES, htmlResumeVideo, htmlFriseVideo, htmlPassageVideo, htmlVideoPresentation } = require('../modules/video-presentation/videoPresentation.js');
const { RESUMES_VIDEOS } = require('../data/resumesVideos.js');

const RACINE = path.join(__dirname, '..');
// Vidéos dont le résumé est déjà exigé (consignes 687 à 689). La liste s'allonge à chaque lot de vidéos refaites, jamais l'inverse.
const AVEC_RESUME = ['reglages-cv-tel', 'grand-apercu-tel', 'cma', 'cma-depot', 'cma-json', 'creer', 'reprendre', 'pret', 'creer-assistant', 'creer-recit', 'creer-main', 'reprendre-garder', 'reprendre-reformuler', 'reprendre-sans', 'pret-lettre', 'pret-entretien', 'metiers', 'chemin-metier', 'chemin-actions', 'chemin-questionnaire', 'chemin-recrute', 'synthese', 'bien-utiliser-ia', 'bien-utiliser-ia-comprendre', 'bien-utiliser-ia-fonctionne', 'bien-utiliser-ia-modeles', 'bien-utiliser-ia-ecrire', 'ce-qui-compte', 'ce-qui-compte-aimerais', 'ce-qui-compte-compte', 'ce-qui-compte-vecu', 'introduction', 'carnet', 'lexique', 'reperes', 'competences', 'ucpm', 'aides', 'lettre', 'entretien', 'ats', 'regard', 'cadre', 'chiffres', 'quifaitquoi', 'employeurs', 'pistes', 'bilan', 'coherence', 'nouveautes', 'nouveautes-appli', 'nouveautes-regles', 'nouveautes-chiffres', 'nouveautes-corriges'];

test('résumés des vidéos : chaque vidéo de la liste exigée a son résumé complet', () => {
  AVEC_RESUME.forEach((id) => {
    assert.ok(VIDEOS_PRESENTATION[id] || VIDEOS_GESTES[id], 'vidéo inconnue : ' + id);
    const r = RESUMES_VIDEOS[id];
    assert.ok(r, 'résumé manquant : ' + id);
    assert.ok(typeof r.essentiel === 'string' && r.essentiel.length > 10, 'phrase d’essentiel : ' + id);
    assert.ok(r.points.length >= 3 && r.points.length <= 20, 'entre 3 et 20 points : ' + id);
  });
});

test('résumés des vidéos : un résumé n’existe que pour une vidéo de l’application', () => {
  Object.keys(RESUMES_VIDEOS).forEach((id) => assert.ok(VIDEOS_PRESENTATION[id] || VIDEOS_GESTES[id], 'résumé sans vidéo : ' + id));
});

test('résumés des vidéos : points complets, instants croissants', () => {
  Object.keys(RESUMES_VIDEOS).forEach((id) => {
    let precedent = -1;
    RESUMES_VIDEOS[id].points.forEach((p, i) => {
      ['cle', 'ligne', 'synthese'].forEach((c) => assert.ok(typeof p[c] === 'string' && p[c].trim().length > 0, id + ' point ' + (i + 1) + ' : ' + c));
      assert.ok(typeof p.t === 'number' && p.t >= 0, id + ' point ' + (i + 1) + ' : instant');
      assert.ok(p.t > precedent, id + ' : les instants doivent croître');
      precedent = p.t;
      assert.ok(p.cle.length <= 40, id + ' point ' + (i + 1) + ' : accroche courte (40 signes au plus)');
    });
  });
});

test('résumés des vidéos : aucun tiret long, aucun mot IA (hors module Bien utiliser l’IA), aucune écriture de prononciation', () => {
  Object.keys(RESUMES_VIDEOS).forEach((id) => {
    const texte = JSON.stringify(RESUMES_VIDEOS[id]);
    assert.doesNotMatch(texte, new RegExp('[' + String.fromCharCode(0x2013, 0x2014) + ']'), id);
    if (id.indexOf('bien-utiliser-ia') !== 0) { assert.doesNotMatch(texte, /\bIA\b/, id); }
    assert.doesNotMatch(texte, /contrôle et V/, id + ' : écrire « Ctrl + V »');
  });
});

test('résumé sous la vidéo : fermé au départ, une accroche qui invite, un point par passage (la synthèse est sous la vidéo, pas dans la liste)', () => {
  const html = htmlResumeVideo('cma-depot');
  assert.match(html, /<details class="vp-resume" data-vp-resume>/);
  assert.doesNotMatch(html, /<details[^>]* open/);
  assert.match(html, /Cliquez ici pour lire l’essentiel de cette vidéo/);
  assert.doesNotMatch(html, /acultatif/);
  assert.equal((html.match(/class="vr-point"/g) || []).length, RESUMES_VIDEOS['cma-depot'].points.length);
  assert.doesNotMatch(html, /vr-synthese/);
  assert.match(html, /\d+ étapes/);
  assert.match(htmlResumeVideo('cma'), /\d+ points à retenir/);
});

test('frise des passages : un repère numéroté par passage, placé selon la durée, même instant que le point du résumé', () => {
  ['cma', 'cma-depot', 'cma-json'].forEach((id) => {
    const r = RESUMES_VIDEOS[id];
    assert.ok(r.duree > 20 && r.duree > r.points[r.points.length - 1].t, id + ' : durée du film connue');
    const html = htmlFriseVideo(id);
    assert.equal((html.match(/class="vf-repere"/g) || []).length, r.points.length, id);
    r.points.forEach((p) => assert.ok(html.indexOf('data-vr-t="' + p.t + '"') > -1, id + ' : repère à ' + p.t));
    assert.match(html, /role="group" aria-label="Les passages de la vidéo"/);
  });
  assert.equal(htmlFriseVideo('nexiste-pas'), '');
});

test('passage en clair : un bloc caché sous la frise, jamais dans la liste, vide pour une vidéo sans résumé', () => {
  const html = htmlPassageVideo('cma-depot');
  assert.match(html, /class="vr-passage"[^>]* hidden/);
  assert.match(html, /Ce passage, en clair/);
  assert.match(html, /aria-label="Masquer le passage en clair"/);
  assert.equal(htmlPassageVideo('nexiste-pas'), '');
});

test('résumé sous la vidéo : clé inconnue ou vidéo sans résumé -> rien ; le bouton fermé ne contient jamais le résumé', () => {
  assert.equal(htmlResumeVideo('nexiste-pas'), '');
  assert.equal(htmlResumeVideo(undefined), '');
  assert.doesNotMatch(htmlVideoPresentation('cma'), /vp-resume/);
});

test('résumé sous la vidéo : le fichier est chargé par la page avant le lecteur, et les trois films de Candidature express existent', () => {
  const index = fs.readFileSync(path.join(RACINE, 'index.html'), 'utf8');
  const iResumes = index.indexOf('data/resumesVideos.js');
  const iLecteur = index.indexOf('modules/video-presentation/videoPresentation.js');
  assert.ok(iResumes > -1 && iLecteur > -1 && iResumes < iLecteur);
  ['cma', 'cma-depot', 'cma-json'].forEach((id) => {
    assert.ok(fs.existsSync(path.join(RACINE, 'videos', 'modules', id + '.mp4')), id);
    assert.ok(fs.existsSync(path.join(RACINE, 'videos', 'modules', 'vignettes', id + '.jpg')), id);
  });
});
