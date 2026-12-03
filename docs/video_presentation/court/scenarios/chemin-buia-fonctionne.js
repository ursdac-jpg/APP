/* Film du chemin « Je veux savoir comment il fonctionne » de Bien utiliser l'IA. Clé : bien-utiliser-ia-fonctionne.
   Le film commence sur la première page du chemin (repères de temps et d'autonomie, barre des huit étapes, réglage du niveau), puis suit le chemin : les mots vraisemblables, la recherche web, les projets et la mémoire, quand s'en passer.
   Repères lus dans data/tempsModules.js : « un peu plus long » et « pas à pas ». Aucun nom de produit prononcé, aucun chiffre qui vieillit dans la voix. */
const { arriverSurChemin, reperesPage, dormir } = require('./buia-commun');
const suivant = p => p.locator('.barre-navigation-fixe button').last();
module.exports = {
  cleApp: 'bien-utiliser-ia-fonctionne',
  essentiel: 'Vous comprenez, sans jargon, ce qu’est un assistant en ligne, d’où vient ce qu’il sait et quand s’en passer. Rien à écrire.',
  etapes: true,
  blocs: [
    { id: 'c1', cle: 'Le chemin', voix: 'Je veux savoir comment il fonctionne. Ce chemin explique, sans jargon, ce qu’est un assistant en ligne et d’où vient ce qu’il sait. Rien à écrire : vous lisez.', sous_titre: 'Comment fonctionne un assistant, sans jargon. Rien à écrire.' },
    { id: 'c1b', cle: 'Deux repères', voix: 'Sous le titre, deux repères : le temps à prévoir, un peu plus long, et l’autonomie demandée, pas à pas. La barre montre les huit étapes, et un bouton règle le niveau de lecture : les bases, ou pour aller plus loin.', sous_titre: 'Temps : un peu plus long. Autonomie : pas à pas. Huit étapes, deux niveaux.' },
    { id: 'c2', cle: 'Ses phrases', voix: 'D’abord, ce qu’est un assistant, et comment il construit ses phrases : vous voyez, mot après mot, ce qui lui paraît le plus vraisemblable.', sous_titre: 'Ce qu’est un assistant, et comment il construit ses phrases.' },
    { id: 'c3', cle: 'Le contexte', voix: 'Un bouton ajoute du contexte, et vous voyez les mots les plus vraisemblables changer.', sous_titre: 'Avec du contexte, les mots les plus vraisemblables changent.' },
    { id: 'c4', cle: 'Son savoir et le web', voix: 'Puis d’où vient ce qu’il sait, et ce qu’il ne peut pas savoir. Ensuite la recherche web : quand l’activer, et pourquoi il faut quand même ouvrir les sources.', sous_titre: 'D’où vient son savoir. La recherche web, et les sources à ouvrir.' },
    { id: 'c5', cle: 'Les assistants', voix: 'Vous voyez aussi ce qui distingue les différents assistants, puis ce que sont les projets et la mémoire.', sous_titre: 'Ce qui distingue les assistants. Les projets et la mémoire.' },
    { id: 'c6', cle: 'S’en passer', voix: 'Un écran dit enfin quand s’en passer, par exemple pour une urgence ou une grande décision. Une fiche termine le chemin.', sous_titre: 'Quand s’en passer. Une fiche termine le chemin.' }
  ],
  async jouer(o) {
    const p = o.p;
    await arriverSurChemin(o, 'fonctionne');
    o.commencer();
    await o.bloc('c1');
    await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('c1b');
    await reperesPage(o);
    await o.survol(p.locator('.barre-etapes-cadre'), 800); await dormir(0.6);
    await o.cliquer(p.locator('#buiaC4Niveaux [data-buia-act="c4-niveau"][data-v="plus"]'), 800); await dormir(1.2);
    await o.cliquer(p.locator('#buiaC4Niveaux [data-buia-act="c4-niveau"][data-v="bases"]'), 700); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('c2');
    await o.cliquer(suivant(p), 800); await dormir(1.6);
    await o.defiler(250, 1100); await dormir(0.8);
    await o.finDeVoix(0.3);
    await o.bloc('c3');
    await o.cliquer(p.locator('[data-buia-act="c4-contexte"]'), 800); await dormir(1.8);
    await o.finDeVoix(0.3);
    await o.bloc('c4');
    await o.cliquer(suivant(p), 800); await dormir(1.6);
    await o.defiler(250, 1000); await dormir(1.2);
    await o.cliquer(suivant(p), 800); await dormir(1.6);
    await o.defiler(300, 1000); await dormir(1.2);
    await o.finDeVoix(0.3);
    await o.bloc('c5');
    await o.cliquer(suivant(p), 700); await dormir(1.2);
    await o.cliquer(suivant(p), 800); await dormir(1.6);
    await o.defiler(300, 1000); await dormir(1.0);
    await o.finDeVoix(0.3);
    await o.bloc('c6');
    await o.cliquer(suivant(p), 800); await dormir(1.8);
    await o.defiler(250, 1000); await dormir(0.8);
    await o.cliquer(suivant(p), 800); await dormir(1.6);
    await o.defiler(300, 1000); await dormir(0.8);
    await o.finDeVoix(1.0);
  }
};
