/* Tutos pas à pas sur de vraies captures : repères numérotés, où cliquer, pourquoi. */
(function () {
  const { $, $$, gagner, terminer, son } = window.RPA;

  /* Dimensions d'origine des captures (les repères sont en pixels d'origine). */
  function dims(img) {
    if (img[0] === 'p') return { w: 1389, h: 796, dy: 30 };
    if (/^n0[4-6]/.test(img)) return { w: 1456, h: 819, dy: 0 };
    if (img === 'n16_validation') return { w: 1512, h: 806, dy: 0 };
    return { w: 1568, h: 698, dy: 0 };
  }

  const TUTOS = {
    pad: {
      nom: 'Ton premier robot avec Power Automate Desktop',
      intro: 'Objectif : un robot qui ouvre un fichier Excel, contrôle chaque ligne et écrit un fichier de résultat. Power Automate Desktop (PAD) est gratuit sur Windows 10 et 11 : il est souvent déjà installé, sinon il se trouve dans le Microsoft Store.',
      etapes: [
        { img: 'p00a_accueil', t: 'Créer un nouveau flux', m: [[138, 202]],
          c: ['Clique sur <b>+ Nouveau flux</b>.'],
          p: 'Dans PAD, un robot s\'appelle un <b>flux</b>. Un flux = une tâche automatisée. Tu peux en avoir autant que tu veux.' },
        { img: 'p00b_creer_flux', t: 'Nommer le flux', m: [[693, 271], [811, 581]],
          c: ['Tape un nom clair, par exemple <code>Robot_Factures</code>.', 'Laisse <b>Mode Séquence</b> coché, puis clique sur <b>Créer</b>.'],
          p: 'Un nom clair évite de se perdre le jour où tu as dix robots. Le mode Séquence exécute les actions de haut en bas, comme une recette : c\'est le plus simple pour débuter.' },
        { img: 'p00c_flux', t: 'Se repérer dans le concepteur', m: [[99, 156], [826, 124], [448, 46]],
          c: ['Le volet <b>Actions</b> : toutes les briques, rangées par famille (Variables, Conditions, Boucles, Excel…).', 'La zone <b>Main</b> : ton flux. Une action par ligne, exécutée de haut en bas.', '<b>Exécuter</b> : lance le robot pour le tester.'],
          p: 'Tout se fait en glissant des actions de la gauche vers le centre. Pas besoin d\'écrire du code.',
          a: 'Le volet <b>Variables</b> à droite montre la valeur de chaque variable pendant l\'exécution. C\'est ton meilleur outil pour comprendre une erreur.' },
        { img: 'p01_actions_excel', t: 'Trouver une action', m: [[122, 82], [95, 493], [200, 535]],
          c: ['Tape un mot dans <b>Rechercher</b> : « Excel », « variable », « date »…', 'Ou déplie une famille, ici <b>Excel</b>.', '<b>Glisse</b> l\'action dans Main, à l\'endroit voulu. Sa fenêtre de réglages s\'ouvre toute seule.'],
          p: 'Il existe des centaines d\'actions. La recherche va bien plus vite que fouiller les familles une par une.' },
        { img: 'p02_definir_variable', t: 'Créer une variable', m: [[521, 340], [694, 399], [915, 351], [832, 533]],
          c: ['Action <b>Variables → Définir une variable</b>. Clique sur le nom pour le changer (ex. <code>Compteur</code>, <code>DossierSortie</code>).', '<b>Valeur</b> : un texte, un nombre, ou un mélange de texte et de variables.', 'Le bouton <b>{x}</b> ouvre la liste des variables qui existent déjà.', '<b>Enregistrer</b>.'],
          p: 'Une variable garde une valeur pour plus tard. Mets les valeurs qui peuvent changer (chemin du fichier, nom de la feuille) en variables <b>tout en haut du flux</b> : le jour où elles changent, tu modifies une seule ligne.' },
        { img: 'p03_picker', t: 'Choisir une variable sans la taper', m: [[915, 349], [1033, 431], [1033, 660]],
          c: ['Clique sur <b>{x}</b> à droite du champ.', 'Cherche le nom si la liste est longue.', 'Double-clic sur la variable : elle s\'insère avec ses <code>%</code>.'],
          p: 'Dans PAD, une variable s\'écrit entre deux % : <code>%Compteur%</code>. Une seule faute de frappe et le robot plante. La liste évite ce piège.' },
        { img: 'p07_lancer_excel', t: 'Ouvrir le fichier Excel', m: [[752, 328], [752, 368], [635, 410], [590, 521]],
          c: ['Action <b>Excel → Lancer Excel</b>, choix « et ouvrir le document suivant ».', '<b>Chemin d\'accès au document</b> : ta variable de chemin, ou le bouton dossier pour parcourir.', '<b>Rendre l\'instance visible</b> : décoché, le robot travaille en arrière-plan.', '<b>Variables produites</b> : le nom de l\'instance Excel, réutilisé par les actions suivantes.'],
          p: 'C\'est l\'<b>initialisation</b> : le robot ouvre ses outils une seule fois, avant de traiter les lignes. Pas dans la boucle, sinon il ouvrirait Excel à chaque ligne.' },
        { img: 'p08_lire_feuille', t: 'Lire toute la feuille d\'un coup', m: [[752, 335], [752, 375], [490, 415], [649, 495]],
          c: ['Action <b>Excel → Lire à partir de la feuille de calcul Excel</b>. <b>Instance Excel</b> : celle créée juste avant.', '<b>Récupérer</b> : « Toutes les valeurs disponibles dans la feuille de calcul ».', 'Déplie <b>Avancé</b>.', 'Active <b>La première ligne de la plage contient les noms de colonne</b>.'],
          p: 'Lire tout le tableau d\'un coup est bien plus rapide que cellule par cellule. Avec les noms de colonne, tu écriras <code>%Ligne[\'Montant\']%</code> au lieu d\'un numéro : plus lisible, et ça ne casse pas si une colonne est déplacée.',
          a: 'Plusieurs onglets dans le classeur ? Ajoute avant <b>Définir une feuille de calcul Excel active</b> avec le nom de l\'onglet.' },
        { img: 'p06_foreach', t: 'Répéter pour chaque ligne', m: [[712, 389], [535, 427]],
          c: ['Action <b>Boucles → For each</b>. <b>Valeur à itérer</b> : le tableau lu dans Excel.', '<b>Stocker dans</b> : le nom de la ligne en cours (ex. <code>Ligne</code>). Une colonne se lit avec <code>%Ligne[\'Montant\']%</code>.'],
          p: 'Tout ce que tu glisses entre <b>For each</b> et <b>End</b> se répète pour chaque ligne. Une ligne = une transaction : si l\'une échoue, les autres continuent.' },
        { img: 'p04_if', t: 'Contrôler avec une condition', m: [[729, 339], [729, 380], [832, 533]],
          c: ['Action <b>Conditions → If</b>. <b>Premier opérande</b> : la valeur à tester, choisie avec {x}.', '<b>Opérateur</b> : Est vide, Est égal à, Contient…', '<b>Enregistrer</b>. PAD ajoute tout seul le <b>End</b> qui ferme le bloc : glisse les actions entre If et End.'],
          p: 'C\'est ici que vivent les <b>règles métier</b>. On contrôle <b>avant</b> de saisir : une ligne qui ne respecte pas la règle part en exception au lieu d\'aller dans le logiciel.',
          a: 'Pour un « sinon » : <b>Conditions → Else</b>, juste avant le End.' },
        { img: 'p05_operateurs', t: 'Choisir le bon opérateur', m: [[590, 474], [729, 380]],
          c: ['<b>Est vide</b> / <b>N\'est pas vide</b> : le contrôle le plus utile (champ manquant).', 'Plus haut dans la liste : <b>Est égal à</b>, <b>Supérieur à</b>… pour comparer des montants ou des dates.'],
          p: 'Un robot ne devine jamais une donnée manquante : il la détecte, la note, et la transmet à un humain. C\'est une exception métier.' },
        { img: 'p09_ecrire_texte', t: 'Écrire le fichier de résultat', m: [[747, 309], [747, 382], [747, 486], [747, 528]],
          c: ['Action <b>Fichier → Écrire le texte vers le fichier</b>. <b>Chemin</b> : ex. <code>%DossierSortie%\\resultat.csv</code>.', '<b>Texte à écrire</b> : une ligne, colonnes séparées par <code>;</code>.', '<b>Si le fichier existe</b> : « Remplacer » pour la ligne d\'en-tête, puis « Ajouter du contenu » dans la boucle.', '<b>Codage</b> : UTF-8.'],
          p: 'Le fichier de sortie est la trace de ce que le robot a fait : c\'est son journal. En UTF-8, les accents restent lisibles dans Excel, n8n ou Power BI.' },
        { img: 'p12_execution', t: 'Exécuter et suivre', m: [],
          c: ['Clique sur <b>Exécuter</b>. La ligne en cours est surlignée et le volet Variables se remplit en direct.', 'En cas d\'erreur, PAD s\'arrête sur la ligne fautive et l\'affiche en bas : double-clic sur l\'erreur pour y aller.'],
          p: 'On teste toujours sur un petit fichier (4 ou 5 lignes) avant le vrai. Regarder les variables pendant l\'exécution montre tout de suite où ça coince.' },
        { img: 'p13_fin', t: 'Afficher le bilan', m: [[693, 407], [771, 475]],
          c: ['Action <b>Zones de message → Afficher le message</b>, tout en bas du flux : lignes traitées, exceptions, durée.', '<b>OK</b>. Puis ouvre le fichier produit pour vérifier.'],
          p: 'Le robot rend compte : l\'utilisateur sait ce qui a été fait et ce qui reste à vérifier. Bravo, ton premier robot est terminé !' }
      ]
    },
    n8n: {
      nom: 'Un agent IA avec validation humaine (n8n)',
      intro: 'Objectif : un workflow qui prend une réclamation client, la fait classer par une IA (catégorie, urgence, brouillon de réponse), puis attend qu\'un humain valide avant d\'écrire dans le journal. n8n est gratuit en auto-hébergé (par exemple avec Docker) et propose un essai en ligne.',
      etapes: [
        { img: 'n17_wf2', t: 'Le but : le workflow terminé', m: [[343, 333], [427, 333], [594, 298]],
          c: ['Un <b>formulaire</b> déclenche le workflow.', '<b>Lire la prochaine</b> réclamation à traiter, dans une table de données.', 'L\'<b>AI Agent</b>, avec en dessous son modèle de langage et son format de réponse. Ensuite : garde-fou, validation humaine, journal.'],
          p: 'Avant de construire, on regarde le chemin complet : déclencheur → données → IA → contrôle → humain → trace. Presque tous les agents suivent ce schéma.' },
        { img: 'n04_nouveau', t: 'Créer le workflow', m: [[828, 406]],
          c: ['<b>Create workflow</b>, puis <b>Add first step…</b>'],
          p: 'Chaque workflow commence par un <b>déclencheur</b> : ce qui le lance (un formulaire, une heure, un e-mail reçu…).' },
        { img: 'n05_chercher_noeud', t: 'Choisir le déclencheur', m: [[1294, 150], [1208, 198]],
          c: ['Tape <code>form</code>.', 'Choisis <b>n8n Form → On form submission</b>.'],
          p: 'Le formulaire est le déclencheur le plus simple : un humain clique, le workflow démarre. Pas besoin de boîte mail ni d\'API.' },
        { img: 'n06_form_vide', t: 'Régler le formulaire', m: [[724, 310], [630, 464]],
          c: ['<b>Form Title</b> : ex. « Traiter une réclamation ».', '<b>Add Form Element</b> pour ajouter un champ.'],
          p: 'Le titre dit à l\'utilisateur ce qu\'il lance. Les champs donnent au workflow ce qu\'il doit savoir.' },
        { img: 'n08_form_liste', t: 'Ajouter une liste déroulante', m: [[780, 352], [790, 542], [700, 636]],
          c: ['<b>Element Type</b> : <b>Dropdown</b>, label <code>Lot</code>.', '<b>Field Options</b> : une option par valeur (Travail, Challenge…).', '<b>Add Field Option</b> pour la suivante.'],
          p: 'Une liste évite les fautes de frappe : l\'utilisateur choisit au lieu de taper.' },
        { img: 'n18_lire_prochaine', t: 'Lire la prochaine réclamation', m: [[809, 267], [784, 327], [784, 449], [784, 572]],
          c: ['Nœud <b>Data table</b>, <b>Operation</b> : Get, table des réclamations.', '<b>Must Match</b> : <b>All Conditions</b>.', 'Condition : colonne <code>Etat</code>, Equals…', '…valeur <code>À traiter</code>. Deuxième condition : le lot choisi, glissé depuis le panneau INPUT.'],
          p: 'C\'est une <b>file d\'attente</b> : on ne prend que ce qui reste à traiter, une réclamation à la fois. Avec « All », les deux conditions doivent être vraies.',
          a: 'Dans les options du nœud : <b>Limit</b> = 1.' },
        { img: 'n19_settings', t: 'Continuer même quand c\'est vide', m: [[735, 80], [623, 120]],
          c: ['Onglet <b>Settings</b> du nœud.', '<b>Always Output Data</b> : activé.'],
          p: 'Sans ce réglage, quand il n\'y a plus rien à traiter, le workflow s\'arrête sans rien dire. Avec, il continue et peut afficher « Plus rien à traiter ».' },
        { img: 'n20_if', t: 'Vérifier qu\'on a trouvé une ligne', m: [[666, 149], [931, 149], [1137, 116]],
          c: ['Nœud <b>If</b> : glisse <code>ReclamationID</code> depuis INPUT dans la valeur de gauche.', 'Opérateur : <b>String → exists</b>.', 'Sortie <b>true</b> vers l\'agent, sortie <b>false</b> vers une fin « Rien à traiter ».'],
          p: 'On n\'appelle pas l\'IA pour rien : chaque appel prend du temps, et parfois de l\'argent.' },
        { img: 'n21_agent', t: 'Configurer l\'agent IA', m: [[774, 143], [774, 245], [623, 339], [774, 568], [643, 662], [925, 662]],
          c: ['<b>Source for Prompt</b> : Define below.', '<b>Prompt</b> : le message du client et les faits vérifiés par le robot, glissés depuis INPUT.', '<b>Require Specific Output Format</b> : activé.', '<b>Add Option → System Message</b> : les règles du métier, en phrases simples.', 'Le <b>+</b> sous <b>Chat Model</b> : le modèle de langage.', 'Le <b>+</b> sous <b>Output Parser</b> : Structured Output Parser.'],
          p: 'Le <b>prompt</b> donne le cas à traiter. Le <b>system message</b> donne les règles : catégories possibles, quand l\'urgence est haute, ne jamais inventer un numéro. Le format imposé garantit une réponse que les nœuds suivants savent lire.',
          a: 'Dans Settings : <b>Retry On Fail</b> activé. Si le modèle répond mal une fois, il réessaie tout seul.' },
        { img: 'n22_groq', t: 'Choisir le modèle', m: [[774, 137], [774, 198], [774, 298]],
          c: ['<b>Credential</b> : ton compte chez le fournisseur d\'IA (ici Groq, qui a une offre gratuite).', '<b>Model</b> : choisis dans la liste.', '<b>Add Option → Sampling Temperature</b> : <code>0.1</code>.'],
          p: 'Une température basse rend les réponses stables : le même cas donne la même catégorie. Pour classer, on veut de la régularité, pas de la créativité.' },
        { img: 'n23_credential', t: 'Ranger la clé API proprement', m: [[858, 239], [1238, 108]],
          c: ['<b>Create new credential</b>, puis colle la clé dans <b>API Key</b>.', '<b>Save</b>.'],
          p: 'n8n garde la clé chiffrée : elle n\'apparaît ni dans les nœuds ni dans l\'export du workflow. C\'est le coffre-fort de secrets du niveau 9. Jamais de clé dans un nœud, un fichier ou une capture d\'écran.' },
        { img: 'n24_parser', t: 'Imposer le format de réponse', m: [[774, 143], [774, 294]],
          c: ['<b>Schema Type</b> : Generate From JSON Example.', '<b>JSON Example</b> : un exemple de réponse, un champ par ligne : catégorie, urgence, escalade, brouillon de réponse.'],
          p: 'L\'IA répondra toujours avec ces champs-là. Les nœuds suivants savent où trouver la catégorie ou le brouillon, sans deviner.' },
        { img: 'n25_danger', t: 'Ajouter un garde-fou', m: [[921, 149], [843, 194], [568, 227], [598, 449]],
          c: ['Nœud <b>If</b> : valeur de gauche = le message du client, opérateur <b>contains</b>.', 'Valeur de droite : <code>brûl</code> (attrape brûlé, brûlure…).', 'Combinaison : <b>OR</b>.', '<b>Add condition</b> pour <code>étincel</code> et <code>fumée</code>.'],
          p: 'L\'IA est probabiliste : elle peut se tromper. Pour ce qui est grave, comme un danger, une règle fixe impose la bonne réponse, quoi qu\'en dise l\'IA.' },
        { img: 'n28_validation_noeud', t: 'La validation humaine', m: [[774, 143], [774, 204], [666, 314], [784, 549]],
          c: ['Nœud <b>n8n Form → Form</b>, <b>Page Type</b> : Next Form Page.', '<b>Define Form</b> : Using Fields Below.', 'Trois champs : le brouillon (modifiable), la décision (Validé, Modifié, Refusé), un commentaire.', '<b>Title</b> et <b>Description</b> : glisse l\'ID, la catégorie et le message du client.'],
          p: 'L\'exécution se met <b>en pause</b> jusqu\'à la réponse d\'un humain. L\'agent propose, l\'humain décide : c\'est le degré 3 de l\'escalier du niveau 10.' },
        { img: 'n16_validation', t: 'Ce que voit le valideur', m: [[756, 293], [756, 397], [756, 484], [756, 571]],
          c: ['Le brouillon de l\'IA, modifiable.', 'La décision, obligatoire.', 'Un commentaire : pourquoi on a corrigé ou refusé.', '<b>Enregistrer la décision</b> : le workflow reprend.'],
          p: 'Le commentaire sert à améliorer le system message plus tard : on voit où l\'IA se trompe.' },
        { img: 'n29_upsert', t: 'Écrire le journal', m: [[774, 204], [804, 265], [774, 449], [774, 572]],
          c: ['Nœud <b>Data table</b>, <b>Operation</b> : <b>Upsert</b>.', 'Table : le journal des décisions.', 'Condition : colonne <code>ReclamationID</code> Equals…', '…l\'ID glissé depuis INPUT. Mapping : Map Automatically.'],
          p: 'Upsert ajoute la ligne, ou la met à jour si elle existe déjà : jamais de doublon. Le journal est la <b>piste d\'audit</b> : qui a décidé quoi, et quand.' },
        { img: 'n33_executions', t: 'Vérifier les exécutions', m: [[876, 57], [308, 170]],
          c: ['Onglet <b>Executions</b> en haut du workflow.', 'Clique sur une exécution pour revoir le chemin pris et les données de chaque nœud.'],
          p: 'C\'est le journal technique de n8n : en cas de problème, on voit quel nœud a échoué et avec quelles données. Bravo, ton agent est prêt !' }
      ]
    }
  };

  let actuel = 'pad';
  let pos = 0;
  const vues = { pad: new Set(), n8n: new Set() };

  function reperes(e) {
    const d = dims(e.img);
    return e.m.map((p, i) => '<span class="tuto-repere" data-k="' + (i + 1) + '" style="left:' + (p[0] / d.w * 100).toFixed(2) + '%;top:' + ((p[1] - d.dy) / d.h * 100).toFixed(2) + '%">' + (i + 1) + '</span>').join('');
  }

  function rendre(defiler) {
    const tuto = TUTOS[actuel];
    const e = tuto.etapes[pos];
    const n = tuto.etapes.length;
    const d = dims(e.img);
    const zone = $('#tuto');
    zone.innerHTML =
      '<p class="tuto-intro">' + tuto.intro + '</p>' +
      '<div class="tuto-barre"><span class="tuto-etape">Étape ' + (pos + 1) + '/' + n + '</span><span class="tuto-prog" aria-hidden="true"><span style="width:' + ((pos + 1) / n * 100) + '%"></span></span></div>' +
      '<div class="tuto-corps">' +
        '<figure class="tuto-capture"><button type="button" class="tuto-zoom" aria-label="Agrandir la capture"><img src="img/tuto/' + e.img + '.jpg" alt="' + e.t.replace(/"/g, '&quot;') + '" width="1200" height="' + Math.round(d.h * 1200 / d.w) + '">' + reperes(e) + '</button><figcaption>Touche la capture pour l\'agrandir</figcaption></figure>' +
        '<div class="tuto-texte">' +
          '<h3>' + e.t + '</h3>' +
          '<p class="tuto-label">' + (e.m.length ? 'Où cliquer' : 'Ce qu\'il faut faire') + '</p>' +
          '<ol class="tuto-clics">' + e.c.map((c, i) => '<li data-k="' + (i + 1) + '"><span class="tuto-n">' + (i + 1) + '</span><span>' + c + '</span></li>').join('') + '</ol>' +
          '<div class="tuto-pourquoi"><p class="tuto-label">Pourquoi ?</p><p>' + e.p + '</p></div>' +
          (e.a ? '<p class="tuto-astuce"><b>Astuce :</b> ' + e.a + '</p>' : '') +
        '</div>' +
      '</div>' +
      '<div class="tuto-nav">' +
        '<button type="button" class="px-btn" data-nav="-1"' + (pos === 0 ? ' disabled' : '') + '>◀ Précédent</button>' +
        '<div class="tuto-points">' + tuto.etapes.map((x, i) => '<button type="button" class="tuto-point' + (i === pos ? ' actif' : '') + (vues[actuel].has(i) ? ' vu' : '') + '" data-aller="' + i + '" aria-label="Étape ' + (i + 1) + ' : ' + x.t.replace(/"/g, '&quot;') + '"></button>').join('') + '</div>' +
        '<button type="button" class="px-btn jaune" data-nav="1">' + (pos === n - 1 ? 'Terminer ★' : 'Suivant ▶') + '</button>' +
      '</div>';

    vues[actuel].add(pos);
    $$('[data-nav]', zone).forEach((b) => b.addEventListener('click', () => aller(pos + parseInt(b.dataset.nav, 10), true)));
    $$('[data-aller]', zone).forEach((b) => b.addEventListener('click', () => aller(parseInt(b.dataset.aller, 10), true)));
    $$('.tuto-clics li', zone).forEach((li) => {
      const viser = (on) => { const r = $('.tuto-repere[data-k="' + li.dataset.k + '"]', zone); if (r) r.classList.toggle('vise', on); };
      li.addEventListener('mouseenter', () => viser(true));
      li.addEventListener('mouseleave', () => viser(false));
    });
    $('.tuto-zoom', zone).addEventListener('click', () => loupe(e));
    if (defiler) {
      const haut = $('.tuto-barre', zone).getBoundingClientRect().top;
      if (haut < 70 || haut > innerHeight * 0.5) $('.tuto-barre', zone).scrollIntoView({ block: 'start' });
    }
  }

  function aller(i, defiler) {
    const n = TUTOS[actuel].etapes.length;
    if (i >= n) {
      finir();
      return;
    }
    pos = Math.max(0, Math.min(n - 1, i));
    son.clic();
    rendre(defiler);
  }

  function finir() {
    gagner('tuto-' + actuel, 40);
    terminer('tuto-' + actuel);
    const zone = $('#tuto');
    const autre = actuel === 'pad' ? 'n8n' : 'pad';
    const fin = document.createElement('div');
    fin.className = 'quiz-fin tuto-fin';
    fin.innerHTML = '<p class="gros">Tuto terminé !</p><p>' + (actuel === 'pad'
      ? 'Tu sais créer un flux, lire Excel, boucler, contrôler et écrire un résultat. Essaie maintenant de le refaire seul, sans regarder.'
      : 'Tu sais brancher une IA, imposer son format, poser un garde-fou et garder un humain dans la boucle.') + '</p>' +
      '<button type="button" class="px-btn" data-recommencer>↺ Revoir depuis le début</button>' +
      '<button type="button" class="px-btn jaune" data-autre>▶ Tuto ' + (autre === 'pad' ? 'Power Automate' : 'agent IA n8n') + '</button>';
    fin.prepend(Pixel.canvasSprite('robotJoie', 5));
    zone.querySelector('.tuto-nav').replaceWith(fin);
    $('[data-recommencer]', fin).addEventListener('click', () => { pos = 0; rendre(true); });
    $('[data-autre]', fin).addEventListener('click', () => choisir(autre, true));
  }

  function choisir(id, defiler) {
    actuel = id;
    pos = 0;
    $$('[data-tuto]').forEach((b) => {
      const on = b.dataset.tuto === id;
      b.classList.toggle('actif', on);
      if (b.getAttribute('role') === 'tab') b.setAttribute('aria-selected', String(on));
    });
    rendre(defiler);
  }

  function loupe(e) {
    const d = $('#loupe');
    const cadre = $('#loupe-cadre');
    $$('.tuto-repere', cadre).forEach((r) => r.remove());
    $('#loupe-img').src = 'img/tuto/' + e.img + '.jpg';
    $('#loupe-img').alt = e.t;
    cadre.insertAdjacentHTML('beforeend', reperes(e));
    $('#loupe-legende').innerHTML = '<b>' + e.t + '</b> · ' + e.c.map((c, i) => (i + 1) + '. ' + c).join(' ');
    if (d.showModal) d.showModal();
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!$('#tuto')) return;
    $$('[data-tuto]').forEach((b) => b.addEventListener('click', () => {
      choisir(b.dataset.tuto, b.getAttribute('role') !== 'tab');
      if (b.getAttribute('role') !== 'tab') $('#tutos').scrollIntoView();
    }));
    $('#tuto').addEventListener('keydown', (ev) => {
      if (ev.target.closest('input, textarea')) return;
      if (ev.key === 'ArrowRight') { ev.preventDefault(); aller(pos + 1, false); $('[data-nav="1"]', $('#tuto')) && $('[data-nav="1"]', $('#tuto')).focus(); }
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); aller(pos - 1, false); $('[data-nav="-1"]', $('#tuto')) && $('[data-nav="-1"]', $('#tuto')).focus(); }
    });
    choisir('pad', false);
  });
})();
