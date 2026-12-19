// Tient la conversation de « Écrire ma lettre avec l'assistant » sur la page de l'assistant, avec les réponses d'une personne fictive (Sandrine Morel).
// À coller dans la console de la page de l'assistant, puis : conduireLettre(message). Le journal est dans window.__journal, la réponse finale dans window.__final.
window.conduireLettre = async function (message) {
  var attendre = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var REPONSES = {
    1: '1 et 2', 2: 'J’aime le sport, je fais de la randonnée, et j’aime conseiller les gens.', 3: 'Le sport accessible à tous.', 4: 'je veux bien',
    5: 'Chez Carrefour, une cliente âgée cherchait un produit qui n’était plus en rayon. Je suis allée voir en réserve et je lui ai trouvé. Elle était contente et elle est revenue me demander conseil.',
    6: 'Bien connaître les produits de randonnée et devenir une référence pour les clients sur ce rayon.', 7: 'Aucun contact.', 8: 'Rien de particulier.'
  };
  window.__journal = []; window.__final = '';
  async function dire(texte) {
    var e = document.querySelector('#prompt-textarea, #mobile-composer-prompt, [contenteditable=true], textarea');
    e.focus(); document.execCommand('insertText', false, texte); await attendre(1200);
    var avant = document.querySelector('main') ? document.querySelector('main').innerText.length : 0;
    Array.prototype.find.call(document.querySelectorAll('button'), function (x) { return x.getAttribute('aria-label') === 'Envoyer un message'; }).click();
    var prec = 0, stable = 0;
    for (var i = 0; i < 90; i++) {
      await attendre(1000);
      var l = document.querySelector('main').innerText.length;
      var enCours = Array.prototype.some.call(document.querySelectorAll('button'), function (x) { return /Arrêter/.test(x.getAttribute('aria-label') || ''); });
      if (i > 6 && l === prec && !enCours && (texte === message || l > avant + 40)) { if (++stable >= 4) { break; } } else { stable = 0; }
      prec = l;
    }
    var m = document.querySelector('main').innerText;
    var j = m.lastIndexOf('\n' + texte.slice(0, 80));
    return texte === message ? m.slice(m.lastIndexOf('CAP Vente, 2017')) : m.slice(j > 0 ? j + texte.length + 1 : m.length - 2500);
  }
  var texte = message;
  for (var tour = 0; tour < 26; tour++) {
    var r = await dire(texte);
    window.__journal.push({ envoye: texte === message ? '(message)' : texte, recu: r });
    var pres = document.querySelectorAll('pre');
    if (pres.length && /"versions"/.test(pres[pres.length - 1].innerText)) { window.__final = pres[pres.length - 1].innerText; break; }
    var q = r.match(/Question (\d) sur \d/g);
    if (/Quelles suggestions vous correspondent/.test(r)) { texte = '1 et 2'; }
    else if (/Ce paragraphe vous convient-il|Ce plan vous convient-il|Validez-vous|ajouter ou changer quelque chose/.test(r)) { texte = '1'; }
    else if (q) { texte = REPONSES[q[q.length - 1].match(/\d/)[0]] || '1'; }
    else { texte = '1'; }
  }
  window.__journal.push({ fin: true });
};
