/* Les missions, démos et animations de chaque niveau. */
(function () {
  const { $, $$, sleep, reduit, gagner, terminer, son, Quiz } = window.RPA;
  const fr = (n, d) => n.toLocaleString('fr-FR', { maximumFractionDigits: d || 0, minimumFractionDigits: d || 0 });

  /* =========================================================
   * Écran titre : humain contre robot
   * ========================================================= */
  function scene() {
    const cv = $('#scene');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = 320;
    const P = Pixel.PAL;
    const etoiles = [[18, 10], [44, 26], [96, 8], [128, 30], [170, 12], [236, 22], [262, 6], [300, 28], [76, 40], [210, 40]];
    let t = 0;
    let pile = 5;
    let humain = 0;
    let robot = 0;
    let docs = [];
    let actif = true;

    function rect(c, x, y, w, h) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }

    function dessiner() {
      rect('#141624', 0, 0, W, 128);
      etoiles.forEach(([x, y], i) => rect((t + i * 3) % 18 < 9 ? P.g : P.d, x, y, 2, 2));
      rect(P.y, 150, 10, 10, 10); rect('#141624', 154, 10, 6, 6);
      rect(P.N, 0, 104, W, 24);
      rect(P.d, 0, 104, W, 2);
      for (let y = 46; y < 104; y += 6) rect(P.N, 142, y, 2, 3);

      /* Côté humain */
      rect(P.o, 30, 80, 92, 4);
      rect(P.r, 30, 84, 92, 2);
      rect(P.R, 34, 86, 4, 18); rect(P.R, 114, 86, 4, 18);
      rect(P.g, 52, 56, 30, 20);
      rect('#29366f', 54, 58, 26, 15);
      rect(P.B, 56, 60 + (t % 8 < 4 ? 0 : 4), 14, 2);
      rect(P.B, 56, 66, 20, 2);
      rect(P.g, 64, 76, 6, 4);
      rect(P.d, 54, 78, 22, 2);
      for (let i = 0; i < pile; i++) {
        rect(P.k, 92, 78 - i * 3, 18, 3);
        rect(i % 2 ? P.w : '#e4e9ee', 93, 78 - i * 3, 16, 2);
      }
      const bob = t % 10 < 5 ? 0 : 1;
      Pixel.dessiner(ctx, 'humain', 10, 72 + bob, 2);
      if (pile > 8) {
        const g = (t * 2) % 16;
        rect(P.c, 42, 70 + g, 2, 3);
      }
      if (pile > 11) {
        rect(P.w, 22, 50, 18, 12); rect(P.k, 30, 62, 2, 2);
        rect(P.r, 28, 52, 2, 6); rect(P.r, 28, 59, 2, 2); rect(P.r, 33, 52, 2, 6); rect(P.r, 33, 59, 2, 2);
      }

      /* Côté robot */
      const frame = Math.floor(t / 3) % 2;
      Pixel.dessiner(ctx, frame ? 'robot2' : 'robot', 196, 58, 2);
      rect(P.d, 150, 90, 142, 4);
      rect(P.N, 150, 94, 142, 6);
      for (let x = 150 + ((t * 2) % 8); x < 292; x += 8) rect(P.k, x, 94, 3, 6);
      for (let x = 154; x < 292; x += 18) rect(P.g, x, 100, 4, 4);
      docs.forEach((d) => {
        Pixel.dessiner(ctx, 'doc', d.x, 78, 1, d.fait ? { g: P.G, w: '#e6ffd0' } : null);
        if (d.fait && d.x < 236) { rect(P.l, d.x + 2, 72, 2, 2); rect(P.l, d.x + 4, 74, 2, 2); rect(P.l, d.x + 6, 70, 2, 4); }
      });
      rect(P.b, 292, 64, 26, 40);
      rect(P.B, 292, 64, 26, 4);
      rect(P.k, 296, 74, 18, 2); rect(P.k, 296, 86, 18, 2);
      rect(P.y, 303, 79, 4, 2); rect(P.y, 303, 91, 4, 2);
    }

    function avancer() {
      t++;
      if (t % 18 === 0 && pile < 14) pile++;
      if (t % 60 === 0 && pile > 0) { pile--; humain++; $('#cpt-humain').textContent = humain; }
      if (pile >= 14 && t % 90 === 0) pile = 6;
      if (t % 11 === 0) docs.push({ x: 148, fait: false });
      docs.forEach((d) => {
        d.x += 3;
        if (!d.fait && d.x >= 200) d.fait = true;
      });
      const avant = docs.length;
      docs = docs.filter((d) => d.x < 286);
      if (docs.length < avant) { robot += avant - docs.length; $('#cpt-robot').textContent = robot; }
    }

    if (reduit) {
      docs = [{ x: 160, fait: false }, { x: 214, fait: true }, { x: 250, fait: true }];
      pile = 10;
      dessiner();
      $('#cpt-humain').textContent = '3';
      $('#cpt-robot').textContent = '48';
      return;
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((e) => { actif = e[0].isIntersecting; }).observe(cv);
    }
    let dernier = 0;
    function boucle(ts) {
      if (actif && ts - dernier > 83) {
        dernier = ts;
        avancer();
        dessiner();
      }
      requestAnimationFrame(boucle);
    }
    dessiner();
    requestAnimationFrame(boucle);
  }

  /* =========================================================
   * Niveau 1 : recopier 5 factures, humain contre robot
   * ========================================================= */
  function demoCopie() {
    const zone = $('#demo-copie');
    if (!zone) return;
    const FACT = [
      ['FAC-101', 'Papeterie Durand', '54,90'],
      ['FAC-102', 'InfoPlus', '349,99'],
      ['FAC-103', 'Café Lumière', '82,00'],
      ['FAC-104', 'Garage Martin', '610,50'],
      ['FAC-105', 'Bureau Vert', '129,00']
    ];
    const tbody = $('#tableur tbody');
    tbody.innerHTML = FACT.map((f) => '<tr><td>' + f[0] + '</td><td>' + f[1] + '</td><td class="droite num">' + f[2] + '</td></tr>').join('');
    const lignes = $$('tr', tbody);
    const champs = [$('#f-num'), $('#f-four'), $('#f-mont')];
    const btn = $('#f-btn');
    const curseur = $('#curseur');
    const chrono = $('#chrono');
    const joues = {};
    const resultats = {};
    let enCours = false;

    function viser(el, ms) {
      const z = zone.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      curseur.style.transitionDuration = (reduit ? 0 : ms) + 'ms';
      curseur.style.opacity = '1';
      curseur.style.transform = 'translate(' + (r.left - z.left + Math.min(r.width * 0.55, 60)) + 'px,' + (r.top - z.top + r.height * 0.45) + 'px)';
      return sleep(reduit ? 0 : ms);
    }
    function horloge(sec) {
      const m = Math.floor(sec / 60);
      const s = Math.round(sec % 60);
      chrono.textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }
    async function taper(champ, texte, vitesse) {
      champ.classList.add('focus');
      champ.textContent = '';
      for (const c of texte) {
        champ.textContent += c;
        son.tape();
        if (vitesse) await sleep(vitesse);
      }
      champ.classList.remove('focus');
    }

    async function jouer(mode) {
      if (enCours) return;
      enCours = true;
      $('#btn-humain').disabled = true;
      $('#btn-robot').disabled = true;
      lignes.forEach((l) => l.classList.remove('active', 'faite'));
      $('#f-cpt').textContent = '0';
      champs.forEach((c) => { c.textContent = ''; c.classList.remove('faute'); });
      horloge(0);
      const humain = mode === 'humain';
      const dep = humain ? 520 : 110;
      const frappe = humain ? 70 : 8;
      let erreurs = 0;
      for (let i = 0; i < FACT.length; i++) {
        const f = FACT[i];
        champs.forEach((c) => { c.textContent = ''; c.classList.remove('faute'); });
        await viser(lignes[i], dep);
        lignes[i].classList.add('active');
        await sleep(humain ? 260 : 40);
        for (let k = 0; k < 3; k++) {
          await viser(champs[k], dep * 0.7);
          let val = f[k];
          if (humain && i === 3 && k === 2) { val = '601,50'; erreurs++; }
          await taper(champs[k], val, frappe);
          if (humain && i === 3 && k === 2) champs[k].classList.add('faute');
          if (humain && i === 1 && k === 1) await sleep(400);
        }
        await viser(btn, dep * 0.7);
        btn.classList.add('clic');
        son.clic();
        await sleep(humain ? 160 : 60);
        btn.classList.remove('clic');
        lignes[i].classList.remove('active');
        lignes[i].classList.add('faite');
        $('#f-cpt').textContent = String(i + 1);
        horloge(humain ? (i + 1) * 180 : (i + 1) * 5);
      }
      curseur.style.opacity = '0';
      resultats[mode] = { temps: humain ? '15 min' : '25 s', erreurs };
      joues[mode] = true;
      afficherDuel();
      $('#btn-humain').disabled = false;
      $('#btn-robot').disabled = false;
      enCours = false;
      if (joues.humain && joues.robot) {
        gagner('demo-n1', 30);
        terminer('n1');
      }
    }

    function afficherDuel() {
      const carte = (nom, r, modeTexte) => r
        ? '<div class="duel-carte"><p class="duel-nom">' + nom + '</p><p class="duel-val">' + r.temps + '</p><p class="duel-err' + (r.erreurs ? ' mal' : '') + '">' +
          (r.erreurs ? '1 faute de frappe : FAC-104 saisie 601,50 au lieu de 610,50. Personne ne l\'a vue.' : '0 erreur, et le robot peut recommencer demain à 7 h.') + '</p></div>'
        : '<div class="duel-carte"><p class="duel-nom">' + nom + '</p><p class="duel-err">Lance le ' + modeTexte + ' pour comparer.</p></div>';
      $('#resultat-duel').innerHTML = carte('Humain · 3 min par facture', resultats.humain, 'mode humain') + carte('Robot · 5 s par facture', resultats.robot, 'mode robot');
    }

    $('#btn-humain').addEventListener('click', () => jouer('humain'));
    $('#btn-robot').addEventListener('click', () => jouer('robot'));
  }

  /* =========================================================
   * Quiz des niveaux
   * ========================================================= */
  const APPROCHES = ['Script', 'API', 'RPA', 'BPM', 'IA'];
  const QUIZ = {
    n2: [
      { q: 'Chaque lundi, Julie recopie 300 commandes d\'un vieux logiciel sans API vers un tableur.', options: APPROCHES, a: 2, pourquoi: 'Pas d\'API, une tâche répétitive, des règles claires : c\'est exactement le terrain du robot RPA.' },
      { q: 'Le transporteur propose une API officielle pour suivre les colis. On veut les statuts toutes les heures.', options: APPROCHES, a: 1, pourquoi: 'Une API fiable existe : elle est plus stable et plus rapide qu\'un robot qui lirait l\'écran du site. Un robot ici serait une erreur.' },
      { q: 'Renommer et classer une seule fois 5 000 vieux fichiers d\'archives.', options: APPROCHES, a: 0, pourquoi: 'C\'est ponctuel et technique : un petit script suffit. Inutile d\'industrialiser un robot pour une seule fois.' },
      { q: 'Une demande d\'achat passe par 5 services et met 12 jours à être validée.', options: APPROCHES, a: 3, pourquoi: 'Le problème, c\'est le circuit entre les services, pas la saisie. On redessine le processus (BPM) avant toute chose.' },
      { q: 'Trier des centaines d\'e-mails clients écrits en texte libre selon leur sujet.', options: APPROCHES, a: 4, pourquoi: 'Comprendre un texte libre, c\'est le travail de l\'IA. Un robot pourra ensuite agir selon la catégorie trouvée.' },
      { q: 'Saisir 400 factures PDF par semaine, aux formats variés, dans un logiciel de 2009 sans API.', options: ['Script', 'API', 'RPA seule', 'RPA + IA (lecture des PDF)', 'BPM'], a: 3, pourquoi: 'L\'IA documentaire (OCR) lit les PDF variés, puis la RPA saisit dans le vieux logiciel. Les deux font équipe.' }
    ],
    n3: [
      { q: 'Chaque nuit à 2 h, un robot traite seul toutes les factures reçues dans la journée.', options: ['Assisté', 'Non assisté', 'Hybride'], a: 1, pourquoi: 'Personne ne le lance : il est planifié sur un serveur. C\'est un robot non assisté (unattended).' },
      { q: 'Au téléphone, un conseiller clique sur un bouton : le robot remplit le dossier du client pendant l\'appel.', options: ['Assisté', 'Non assisté', 'Hybride'], a: 0, pourquoi: 'Il tourne sur le poste du conseiller, à sa demande : c\'est un robot assisté (attended).' },
      { q: 'Le robot traite les remboursements, mais ceux de plus de 500 € attendent la validation d\'un manager.', options: ['Assisté', 'Non assisté', 'Hybride'], a: 2, pourquoi: 'Une partie automatique, une partie validée par un humain : c\'est un robot hybride.' },
      { q: 'Un robot relève chaque matin les prix de 50 produits sur des sites concurrents.', options: ['Probot', 'Knowbot', 'Chatbot'], a: 1, pourquoi: 'Il cherche et collecte de l\'information : c\'est un knowbot. Attention à respecter les conditions d\'utilisation des sites.' },
      { q: 'Un client écrit « Où en est ma commande ? » et reçoit la réponse en quelques secondes.', options: ['Un probot seul', 'Un knowbot', 'Un chatbot + un probot'], a: 2, pourquoi: 'Le chatbot comprend la question, puis le probot va lire le statut dans le logiciel. Ils font équipe.' }
    ],
    n4: [
      { q: 'Saisir 900 bons de commande par mois depuis un fichier Excel, toujours au même format.', options: ['Bon candidat', 'Pas pour la RPA'], a: 0, pourquoi: 'Gros volume, données structurées, format stable : candidat idéal.' },
      { q: 'Choisir quels candidats convoquer en entretien en lisant leur CV et leur lettre.', options: ['Bon candidat', 'Pas pour la RPA'], a: 1, pourquoi: 'C\'est un jugement humain. Une IA peut aider à résumer, mais la décision reste humaine.' },
      { q: 'Traiter 4 demandes de remboursement exceptionnel par an.', options: ['Bon candidat', 'Pas pour la RPA'], a: 1, pourquoi: 'Volume trop faible : le robot coûterait plus cher à construire et à maintenir que le temps gagné.' },
      { q: 'Recopier chaque soir les ventes du logiciel de caisse dans le tableau de bord, selon des règles écrites.', options: ['Bon candidat', 'Pas pour la RPA'], a: 0, pourquoi: 'Quotidien, répétitif, règles écrites : parfait pour un robot non assisté.' },
      { q: 'Ressaisir des formulaires papier remplis à la main, dont le modèle change tous les mois.', options: ['Bon candidat', 'Pas pour la RPA'], a: 1, pourquoi: 'Papier non numérisé et processus instable : deux signaux d\'alerte. On numérise et on stabilise d\'abord.' }
    ],
    n8: [
      { q: 'La facture a un montant négatif.', options: ['Exception métier', 'Exception système'], a: 0, pourquoi: 'La donnée viole une règle. Réessayer ne changera rien : on note la raison et on transmet à un humain.' },
      { q: 'Le portail répond « Erreur 503 : service indisponible ».', options: ['Exception métier', 'Exception système'], a: 1, pourquoi: 'Panne technique passagère : on attend un peu et on réessaie.' },
      { q: 'Le bouton « Valider » reste introuvable pendant 30 secondes.', options: ['Exception métier', 'Exception système'], a: 1, pourquoi: 'Problème technique (écran lent ou modifié) : réessayer, redémarrer l\'application, puis alerter.' },
      { q: 'Le client indiqué sur la commande n\'existe pas dans le logiciel.', options: ['Exception métier', 'Exception système'], a: 0, pourquoi: 'C\'est la donnée qui pose problème. Un humain doit vérifier ou créer le client.' },
      { q: 'Le fichier Excel est ouvert par un collègue et ne peut pas être lu.', options: ['Exception métier', 'Exception système'], a: 1, pourquoi: 'Blocage technique : on attend et on réessaie, puis on alerte si le fichier reste verrouillé.' },
      { q: 'Le numéro de commande est vide.', options: ['Exception métier', 'Exception système'], a: 0, pourquoi: 'Une règle n\'est pas respectée. Le robot ne devine jamais une donnée manquante.' },
      { q: 'La connexion réseau coupe en pleine saisie.', options: ['Exception métier', 'Exception système'], a: 1, pourquoi: 'Technique : on reprend la transaction au début quand le réseau revient.' },
      { q: 'La date de livraison est avant la date de commande.', options: ['Exception métier', 'Exception système'], a: 0, pourquoi: 'Donnée incohérente : exception métier, transmise à un humain.' }
    ],
    n9: [
      { q: 'Écrire le mot de passe du logiciel directement dans une action du flux, « c\'est plus simple ».', options: ['Bon réflexe', 'Faute grave'], a: 1, pourquoi: 'Toute personne qui ouvre le flux voit le mot de passe. Il doit être dans un coffre-fort de secrets.' },
      { q: 'Créer un compte dédié « robot-factures » qui a seulement le droit de saisir des factures.', options: ['Bon réflexe', 'Faute grave'], a: 0, pourquoi: 'Compte dédié + moindre privilège : on sait ce que le robot fait et il ne peut rien faire d\'autre.' },
      { q: 'Donner les droits administrateur au robot pour éviter les erreurs d\'accès.', options: ['Bon réflexe', 'Faute grave'], a: 1, pourquoi: 'Si le robot est détourné, l\'attaquant a tous les droits. Moindre privilège, toujours.' },
      { q: 'Écrire le n° de facture dans le journal, mais masquer l\'IBAN du fournisseur.', options: ['Bon réflexe', 'Faute grave'], a: 0, pourquoi: 'Le journal garde la trace utile sans exposer de données sensibles : c\'est la minimisation du RGPD.' },
      { q: 'Le développeur met lui-même son robot en production, un vendredi soir, sans test.', options: ['Bon réflexe', 'Faute grave'], a: 1, pourquoi: 'Séparation des tâches et environnements : développement → test → production, validé par quelqu\'un d\'autre.' },
      { q: 'Un robot ne sert plus. On supprime le flux mais on garde son compte actif, « au cas où ».', options: ['Bon réflexe', 'Faute grave'], a: 1, pourquoi: 'Un compte oublié est une porte ouverte. Retirer un robot, c\'est d\'abord couper ses accès.' }
    ],
    n10: [
      { q: 'Le taux de réussite passe de 95 % à 60 % du jour au lendemain. Que vérifies-tu en premier ?', options: ['Si l\'écran du logiciel a changé', 'Acheter un serveur plus puissant', 'Ajouter un deuxième robot'], a: 0, pourquoi: 'Une chute brutale vient souvent d\'une mise à jour de l\'interface : un sélecteur ne trouve plus son élément.' },
      { q: 'Les exceptions métier augmentent alors que le robot n\'a pas changé. Pourquoi ?', options: ['Le robot est usé', 'Les données reçues sont de moins bonne qualité', 'Le serveur est trop lent'], a: 1, pourquoi: 'Exceptions métier = problème de données. On remonte à la source : saisie, formulaire, fournisseur.' },
      { q: 'Une IA propose de valider seule les paiements de plus de 10 000 €. Bonne idée ?', options: ['Oui, elle est plus rapide', 'Non : l\'IA peut se tromper, un humain valide les décisions à fort enjeu', 'Oui, si on coupe les journaux'], a: 1, pourquoi: 'L\'IA est probabiliste. Seuil de confiance, validation humaine et surveillance pour tout ce qui est sensible.' },
      { q: 'Un robot coûte 10 000 € par an et fait gagner 25 000 € par an. Quel est son ROI ?', options: ['40 %', '150 %', '250 %'], a: 1, pourquoi: '(25 000 − 10 000) ÷ 10 000 = 1,5, soit 150 %. Il rapporte une fois et demie ce qu\'il coûte.' }
    ]
  };

  function initQuiz() {
    Object.keys(QUIZ).forEach((id) => {
      const el = $('#quiz-' + id);
      if (el) Quiz(el, { id, questions: QUIZ[id], xp: 10 });
    });
  }

  /* =========================================================
   * Niveau 4 : grille de score
   * ========================================================= */
  function grilleScore() {
    const zone = $('#score-grille');
    if (!zone) return;
    const CRIT = [
      ['vol', 'Volume et fréquence', ['moins de 50 dossiers par mois', 'environ 100 par mois', 'environ 250 par mois', 'environ 400 par mois', 'plus de 500 dossiers par mois']],
      ['regles', 'Règles écrites', ['moins de 50 % des règles écrites', 'environ 60 %', 'environ 75 %', 'environ 90 %', '100 % des règles écrites']],
      ['donnees', 'Données structurées', ['moins de 50 % structurées', 'environ 60 %', 'environ 75 %', 'environ 85 %', 'plus de 90 % structurées']],
      ['stab', 'Stabilité', ['change chaque mois', 'change chaque trimestre', 'stable depuis 6 mois', 'stable depuis 9 mois', 'stable depuis plus d\'un an']],
      ['err', 'Erreurs à la main', ['moins de 2 % d\'erreurs', 'environ 4 %', 'environ 6 %', 'environ 8 %', 'plus de 10 % d\'erreurs']],
      ['gain', 'Gain potentiel', ['moins de 0,2 temps plein', 'environ 0,4 temps plein', 'environ 0,6 temps plein', 'environ 0,8 temps plein', 'plus d\'un temps plein']]
    ];
    const PRESETS = { factures: [5, 4, 4, 3, 3, 4], reclam: [4, 1, 1, 3, 4, 3], rapport: [1, 4, 3, 5, 1, 1] };
    zone.innerHTML = CRIT.map(([id, nom]) =>
      '<div class="critere"><label for="sc-' + id + '">' + nom + '</label><output id="out-' + id + '" for="sc-' + id + '">3</output>' +
      '<input type="range" id="sc-' + id + '" min="1" max="5" step="1" value="3"><small id="desc-' + id + '"></small></div>').join('');
    const verdict = $('#score-verdict');
    const jauge = $('#jauge-score');

    function calculer() {
      let total = 0;
      CRIT.forEach(([id, , desc]) => {
        const v = parseInt($('#sc-' + id).value, 10);
        total += v;
        $('#out-' + id).textContent = v;
        $('#desc-' + id).textContent = 'Note ' + v + ' : ' + desc[v - 1];
      });
      jauge.style.width = (total / 30) * 100 + '%';
      let txt;
      let sprite;
      if (total >= 20) { jauge.parentElement.style.setProperty('--c', 'var(--vert)'); txt = 'Candidat retenu : on peut écrire le PDD.'; sprite = 'robotJoie'; }
      else if (total >= 15) { jauge.parentElement.style.setProperty('--c', 'var(--jaune)'); txt = 'À retravailler : améliore d\'abord les points faibles.'; sprite = 'robot'; }
      else { jauge.parentElement.style.setProperty('--c', 'var(--rouge)'); txt = 'Pas pour la RPA : regarde plutôt l\'IA, le BPM… ou ne change rien.'; sprite = 'bug'; }
      verdict.innerHTML = '<span class="points num">' + total + '/30</span><span>' + txt + '</span>';
      verdict.prepend(Pixel.canvasSprite(sprite, 3));
    }
    $$('input', zone).forEach((r) => r.addEventListener('input', calculer));
    $$('[data-preset]').forEach((b) => b.addEventListener('click', () => {
      PRESETS[b.dataset.preset].forEach((v, i) => { $('#sc-' + CRIT[i][0]).value = v; });
      son.clic();
      calculer();
    }));
    calculer();
  }

  /* =========================================================
   * Niveau 5 : diagramme de flux animé
   * ========================================================= */
  function diagramme() {
    const flux = $('#flux');
    if (!flux) return;
    const svg = $('.flux-fils', flux);
    const jeton = $('.flux-jeton', flux);
    const noeud = (n) => $('[data-n="' + n + '"]', flux);
    const LIENS = [['debut', 'lire'], ['lire', 'regle'], ['regle', 'saisie', 'oui'], ['saisie', 'fin'], ['regle', 'exception', 'non']];
    const vus = new Set();
    let enCours = false;

    function boite(el) {
      const f = flux.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      return { x: r.left - f.left, y: r.top - f.top, w: r.width, h: r.height, cx: r.left - f.left + r.width / 2, cy: r.top - f.top + r.height / 2 };
    }

    function tracer() {
      let html = '<defs><marker id="pointe" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L8 4L0 8z" fill="#94b0c2"/></marker></defs>';
      LIENS.forEach(([a, b, label]) => {
        const A = boite(noeud(a));
        const B = boite(noeud(b));
        let x1, y1, x2, y2;
        if (Math.abs(B.cx - A.cx) > Math.abs(B.cy - A.cy)) {
          const dir = B.cx > A.cx ? 1 : -1;
          x1 = A.cx + dir * A.w / 2; y1 = A.cy; x2 = B.cx - dir * (B.w / 2 + 4); y2 = B.cy;
        } else {
          const dir = B.cy > A.cy ? 1 : -1;
          x1 = A.cx; y1 = A.cy + dir * A.h / 2; x2 = B.cx; y2 = B.cy - dir * (B.h / 2 + 4);
        }
        html += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" marker-end="url(#pointe)"/>';
        if (label) {
          const horiz = Math.abs(y2 - y1) < 2;
          html += '<text text-anchor="' + (horiz ? 'middle' : 'start') + '" x="' + ((x1 + x2) / 2 + (horiz ? 0 : 8)) + '" y="' + ((y1 + y2) / 2 + (horiz ? -10 : 4)) + '">' + label + '</text>';
        }
      });
      svg.innerHTML = html;
    }

    function placer(n, ms) {
      const B = boite(noeud(n));
      const cv = $('canvas', jeton);
      const w = cv ? cv.width : 30;
      const h = cv ? cv.height : 36;
      jeton.style.transitionDuration = (reduit ? 0 : ms) + 'ms';
      jeton.style.transform = 'translate(' + (B.cx - w / 2) + 'px,' + (B.y - h + 10) + 'px)';
      return sleep(reduit ? 0 : ms + 80);
    }

    async function lancer(type) {
      if (enCours) return;
      enCours = true;
      $$('[data-facture]').forEach((b) => { b.disabled = true; });
      $$('.flux-noeud', flux).forEach((n) => n.classList.remove('allume'));
      jeton.innerHTML = '';
      jeton.appendChild(Pixel.canvasSprite('doc', 3, type === 'ko' ? { w: '#ffd0d6', g: Pixel.PAL.r } : null));
      const chemin = type === 'ok' ? ['debut', 'lire', 'regle', 'saisie', 'fin'] : ['debut', 'lire', 'regle', 'exception'];
      const msg = $('#flux-message');
      msg.textContent = '';
      await placer('debut', 0);
      jeton.style.opacity = '1';
      for (const n of chemin) {
        await placer(n, 650);
        noeud(n).classList.add('allume');
        son.clic();
        if (n === 'regle') {
          msg.textContent = type === 'ok' ? 'Toutes les règles sont respectées → oui.' : 'Pas de n° de commande : la règle n\'est pas respectée → non.';
          await sleep(reduit ? 0 : 700);
        }
      }
      if (type === 'ok') { msg.textContent = 'Facture saisie dans le logiciel. Fin du traitement.'; son.bon(); }
      else { msg.textContent = 'Le robot ne devine pas : il note la raison et transmet la facture à un humain.'; son.faux(); }
      vus.add(type);
      if (vus.size === 2) { gagner('demo-n5', 30); terminer('n5'); }
      $$('[data-facture]').forEach((b) => { b.disabled = false; });
      enCours = false;
    }

    tracer();
    if ('ResizeObserver' in window) new ResizeObserver(tracer).observe(flux);
    else addEventListener('resize', tracer);
    document.fonts && document.fonts.ready.then(tracer);
    $$('[data-facture]').forEach((b) => b.addEventListener('click', () => lancer(b.dataset.facture)));
  }

  /* =========================================================
   * Niveau 6 : les briques
   * ========================================================= */
  function briques() {
    const zone = $('#briques');
    if (!zone) return;
    const v = (s) => '<span class="pad-var">' + s + '</span>';
    const t = (s) => '<span class="pad-txt">' + s + '</span>';
    const L = (ic, titre, desc, retrait) => '<div class="pad-ligne' + (retrait ? ' retrait' : '') + '"><span class="pad-ic">' + ic + '</span><span><b>' + titre + '</b>' + (desc ? '<span class="pad-desc">' + desc + '</span>' : '') + '</span></div>';
    const B = [
      ['{x}', 'Variable', 'Une boîte nommée qui garde une valeur pour plus tard. Dans PAD, on l\'écrit entre % : %Seuil%.',
        L('{x}', 'Définir une variable', 'Attribuer à ' + v('Seuil') + ' la valeur ' + t('1000'))],
      ['IF', 'Condition', 'Le robot choisit un chemin selon une règle : c\'est là que vivent les règles métier.',
        L('◇', 'If ' + v('Montant') + ' &gt; ' + v('Seuil') + ' then', '') + L('{x}', 'Définir une variable', v('Statut') + ' = ' + t('« À valider »'), true) + L('◇', 'Else', '') + L('{x}', 'Définir une variable', v('Statut') + ' = ' + t('« OK »'), true)],
      ['↻', 'Boucle', 'Répète les mêmes actions pour chaque ligne d\'un tableau. Une boucle = une transaction par tour.',
        L('↻', 'For each ' + v('Ligne') + ' in ' + v('TableFactures'), '') + L('…', 'Les actions à répéter', 'une fois par facture', true)],
      ['XL', 'Excel', 'Ouvrir un classeur, lire toute une feuille d\'un coup dans une variable, écrire une cellule.',
        L('▦', 'Lancer Excel', 'Ouvrir ' + t('factures.xlsx') + ' → ' + v('Excel')) + L('▦', 'Lire à partir de la feuille', 'Toutes les valeurs → ' + v('TableFactures'))],
      ['WEB', 'Navigateur', 'Ouvrir une page, remplir un champ, cliquer. Chaque élément est repéré par un sélecteur.',
        L('◎', 'Lancer le navigateur', t('https://portail…')) + L('✎', 'Remplir un champ texte', t('N° facture') + ' ← ' + v("Ligne['N°']")) + L('▸', 'Cliquer sur l\'élément', 'Bouton ' + t('Enregistrer'))],
      ['TXT', 'Fichiers et texte', 'Lire ou écrire un CSV, ajouter une ligne au journal, convertir un texte en date.',
        L('▤', 'Écrire dans un fichier texte', v('Journal') + ' ← ' + t('FAC-104 ; OK')) + L('⇄', 'Convertir un texte en date', t('03/11/2026') + ' → ' + v('DateFacture'))],
      ['?', 'Dialogue', 'Parler à l\'utilisateur : choisir un fichier, un mode (test ou production), afficher un bilan.',
        L('▣', 'Sélectionner un fichier', 'Fichier choisi → ' + v('Chemin')) + L('▣', 'Afficher un message', t('« 48 factures traitées »'))],
      ['!', 'En cas d\'erreur', 'Dire au robot quoi faire quand une action plante : réessayer, continuer, journaliser.',
        L('!', 'En cas d\'erreur', 'Réessayer 3 fois, toutes les 2 s') + L('▤', 'Sinon', 'Noter l\'erreur, passer à la suivante', true)]
    ];
    zone.innerHTML = B.map(([ic, nom, txt, pad]) => '<div class="panneau brique"><h3><span class="brique-icone">' + ic + '</span>' + nom + '</h3><p>' + txt + '</p><div>' + pad + '</div></div>').join('');
  }

  /* =========================================================
   * Niveau 6 : sélecteur contre coordonnées
   * ========================================================= */
  function duelSelecteur() {
    const ea = $('#ecran-a');
    const eb = $('#ecran-b');
    if (!ea) return;
    let coords = null;
    let enCours = false;

    function dessiner(ecran, version) {
      const champs = version === 1
        ? '<div class="me-champ"><b>N° facture</b><span></span></div><div class="me-champ"><b>Montant</b><span></span></div>'
        : '<div class="me-champ"><b>N° facture</b><span></span></div><div class="me-champ nouveau"><b>Fournisseur (nouveau)</b><span></span></div><div class="me-champ"><b>Montant</b><span></span></div>';
      ecran.innerHTML = '<div class="me-barre">Compta v' + version + '</div><div class="me-corps">' + champs + '<span class="me-btn">Enregistrer</span></div><span class="viseur"></span>';
    }
    function centre(ecran, el) {
      const e = ecran.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      return { x: Math.round(r.left - e.left + r.width / 2), y: Math.round(r.top - e.top + r.height / 2) };
    }
    async function viser(ecran, p) {
      const v = $('.viseur', ecran);
      v.style.opacity = '1';
      const pos = 'translate(' + p.x + 'px,' + p.y + 'px)';
      v.style.setProperty('--pos', pos);
      v.style.transform = pos;
      await sleep(reduit ? 0 : 900);
      v.classList.add('boum');
      son.clic();
      await sleep(reduit ? 0 : 400);
      v.classList.remove('boum');
    }
    function quoiIci(ecran, p) {
      const e = ecran.getBoundingClientRect();
      const cibles = $$('.me-btn, .me-champ span', ecran);
      for (const c of cibles) {
        const r = c.getBoundingClientRect();
        const x = r.left - e.left;
        const y = r.top - e.top;
        if (p.x >= x && p.x <= x + r.width && p.y >= y && p.y <= y + r.height) {
          return c.classList.contains('me-btn') ? 'bouton' : 'le champ « ' + c.previousElementSibling.textContent.replace(' (nouveau)', '') + ' »';
        }
      }
      return 'rien';
    }
    function etat(el, txt, ok) { el.textContent = txt; el.className = 'duel-etat' + (ok === true ? ' ok' : ok === false ? ' ko' : ''); }

    async function version1(rapide) {
      dessiner(ea, 1); dessiner(eb, 1);
      const pa = centre(ea, $('.me-btn', ea));
      coords = pa;
      $('#coord-x').textContent = pa.x;
      $('#coord-y').textContent = pa.y;
      if (rapide) return;
      etat($('#etat-a'), '…'); etat($('#etat-b'), '…');
      await Promise.all([viser(ea, pa), viser(eb, centre(eb, $('.me-btn', eb)))]);
      $('.me-btn', ea).classList.add('touche');
      $('.me-btn', eb).classList.add('touche');
      etat($('#etat-a'), 'OK : facture enregistrée', true);
      etat($('#etat-b'), 'OK : facture enregistrée', true);
      son.bon();
    }

    async function version2() {
      if (!coords) await version1(true);
      dessiner(ea, 2); dessiner(eb, 2);
      etat($('#etat-a'), 'Mise à jour : un champ en plus…'); etat($('#etat-b'), 'Mise à jour : un champ en plus…');
      await sleep(reduit ? 0 : 600);
      const pb = centre(eb, $('.me-btn', eb));
      await Promise.all([viser(ea, coords), viser(eb, pb)]);
      const ici = quoiIci(ea, coords);
      if (ici === 'bouton') { $('.me-btn', ea).classList.add('touche'); etat($('#etat-a'), 'OK (par chance)', true); }
      else etat($('#etat-a'), 'ÉCHEC : clic ' + (ici === 'rien' ? 'dans le vide' : 'sur ' + ici) + '. Rien n\'est enregistré.', false);
      $('.me-btn', eb).classList.add('touche');
      etat($('#etat-b'), 'OK : bouton retrouvé par son nom', true);
      son.faux();
      gagner('demo-n6', 30);
      terminer('n6');
    }

    async function garde(fn) {
      if (enCours) return;
      enCours = true;
      $('#btn-sel-1').disabled = true; $('#btn-sel-2').disabled = true;
      await fn();
      $('#btn-sel-1').disabled = false; $('#btn-sel-2').disabled = false;
      enCours = false;
    }
    dessiner(ea, 1); dessiner(eb, 1);
    $('#btn-sel-1').addEventListener('click', () => garde(() => version1(false)));
    $('#btn-sel-2').addEventListener('click', () => garde(version2));
  }

  /* =========================================================
   * Niveau 7 : construire le robot
   * ========================================================= */
  function atelier() {
    const reserve = $('#reserve');
    if (!reserve) return;
    const BLOCS = [
      { id: 'lancer', ic: 'XL', txt: 'Lancer Excel et ouvrir factures.xlsx', pourquoi: 'Le robot commence par l\'initialisation : sans le fichier ouvert, il n\'a rien à lire.' },
      { id: 'lire', ic: 'XL', txt: 'Lire la feuille → %TableFactures%', pourquoi: 'Il faut lire la feuille et ranger les lignes dans une variable avant de pouvoir boucler dessus.' },
      { id: 'nav', ic: 'WEB', txt: 'Lancer le navigateur sur le portail', pourquoi: 'On ouvre le portail une seule fois, avant la boucle. Sinon le robot ouvrirait un navigateur par facture.' },
      { id: 'boucle', ic: '↻', txt: 'Pour chaque %Ligne% de %TableFactures%', pourquoi: 'Le contrôle et la saisie se répètent pour chaque facture : il faut ouvrir la boucle avant.' },
      { id: 'si', ic: 'IF', txt: 'Si le montant est vide → noter l\'exception, passer à la suivante', pourquoi: 'On contrôle AVANT de saisir : une facture sans montant ne doit jamais partir dans le logiciel.' },
      { id: 'saisir', ic: '✎', txt: 'Remplir le formulaire et cliquer sur Enregistrer', pourquoi: 'Une fois la facture contrôlée, on la saisit.' },
      { id: 'journal', ic: '▤', txt: 'Écrire la ligne dans le journal', pourquoi: 'Chaque transaction est tracée juste après son traitement : c\'est la piste d\'audit.' },
      { id: 'fermer', ic: '■', txt: 'Fin de boucle · fermer Excel et le navigateur · rapport', pourquoi: 'On ferme tout et on fait le rapport une seule fois, à la fin, hors de la boucle.' }
    ];
    const ORDRE = BLOCS.map((b) => b.id);
    const parId = Object.fromEntries(BLOCS.map((b) => [b.id, b]));
    const MELANGE = ['saisir', 'nav', 'journal', 'lancer', 'fermer', 'si', 'lire', 'boucle'];
    const fluxEl = $('#mon-flux');
    const consoleEl = $('#console-n7');
    let monFlux = [];
    let enCours = false;

    function bouton(b) {
      return '<button type="button" class="bloc-flux" data-id="' + b.id + '"><span class="bf-ic">' + b.ic + '</span><span>' + b.txt + '</span></button>';
    }
    function rendre() {
      reserve.innerHTML = MELANGE.filter((id) => !monFlux.includes(id)).map((id) => bouton(parId[id])).join('');
      const iB = monFlux.indexOf('boucle');
      const iF = monFlux.indexOf('fermer');
      fluxEl.innerHTML = monFlux.map((id, i) => {
        const dans = iB >= 0 && i > iB && (iF < 0 || i < iF);
        return '<li class="' + (dans ? 'dans-boucle' : '') + '">' + bouton(parId[id]) + '</li>';
      }).join('');
      $('#flux-compte').textContent = monFlux.length + '/8';
      $$('.bloc-flux', reserve).forEach((b) => b.addEventListener('click', () => { if (enCours) return; monFlux.push(b.dataset.id); son.clic(); rendre(); }));
      $$('.bloc-flux', fluxEl).forEach((b) => b.addEventListener('click', () => { if (enCours) return; monFlux = monFlux.filter((x) => x !== b.dataset.id); son.clic(); rendre(); }));
    }
    function log(txt, cls) {
      const p = document.createElement('p');
      p.className = cls || '';
      p.textContent = txt;
      consoleEl.appendChild(p);
      consoleEl.scrollTop = consoleEl.scrollHeight;
    }
    function allumer(i, cls) {
      const li = $$('li', fluxEl)[i];
      if (li) { li.classList.remove('exec', 'erreur', 'ok'); if (cls) li.classList.add(cls); }
    }

    async function executer() {
      if (enCours) return;
      consoleEl.innerHTML = '';
      if (monFlux.length < 8) {
        log('Il manque des blocs : ' + monFlux.length + '/8 posés. Vide la réserve avant d\'exécuter.', 'c-err');
        son.faux();
        return;
      }
      enCours = true;
      $('#btn-executer').disabled = true;
      const pause = reduit ? 0 : 320;
      log('▶ Vérification du flux…', 'c-info');
      for (let i = 0; i < 8; i++) {
        allumer(i, 'exec');
        await sleep(pause);
        if (monFlux[i] !== ORDRE[i]) {
          allumer(i, 'erreur');
          log('✕ Bip bloque à l\'étape ' + (i + 1) + ' : il attendait « ' + parId[ORDRE[i]].txt + ' ».', 'c-err');
          log('  ' + parId[ORDRE[i]].pourquoi, 'c-err');
          son.faux();
          $('#btn-executer').disabled = false;
          enCours = false;
          return;
        }
        allumer(i, 'ok');
      }
      log('✓ Flux valide. Exécution sur 3 factures :', 'c-ok');
      const factures = [['FAC-301', '120,00'], ['FAC-302', ''], ['FAC-303', '89,90']];
      $$('li', fluxEl).forEach((li) => li.classList.remove('ok'));
      for (const i of [0, 1, 2]) { allumer(i, 'exec'); await sleep(pause); allumer(i, 'ok'); }
      log('[INIT] Excel ouvert, 3 lignes lues, portail ouvert', 'c-info');
      let saisies = 0;
      let exc = 0;
      for (const [num, mont] of factures) {
        allumer(3, 'exec'); await sleep(pause); allumer(3, 'ok');
        allumer(4, 'exec'); await sleep(pause);
        if (!mont) {
          allumer(4, 'erreur');
          log('[MÉTIER] ' + num + ' : montant vide → exception notée, facture suivante', 'c-metier');
          exc++;
          await sleep(pause);
          allumer(4, 'ok');
          continue;
        }
        allumer(4, 'ok');
        allumer(5, 'exec'); await sleep(pause); allumer(5, 'ok');
        allumer(6, 'exec'); await sleep(pause); allumer(6, 'ok');
        log('[OK] ' + num + ' saisie (' + mont + ' €) et journalisée', 'c-ok');
        saisies++;
      }
      allumer(7, 'exec'); await sleep(pause); allumer(7, 'ok');
      log('[FIN] ' + saisies + ' factures saisies · ' + exc + ' exception · rapport envoyé', 'c-fin');
      son.monte();
      gagner('atelier-n7', 60);
      terminer('n7');
      $('#btn-executer').disabled = false;
      enCours = false;
    }

    $('#btn-executer').addEventListener('click', executer);
    $('#btn-vider').addEventListener('click', () => { if (enCours) return; monFlux = []; consoleEl.innerHTML = ''; rendre(); });
    $('#btn-indice').addEventListener('click', () => {
      if (enCours) return;
      let i = 0;
      while (i < monFlux.length && monFlux[i] === ORDRE[i]) i++;
      consoleEl.innerHTML = '';
      if (i < monFlux.length) log('? Ton flux est juste jusqu\'à l\'étape ' + i + '. Retire les blocs à partir de l\'étape ' + (i + 1) + '.', 'c-metier');
      else if (i < 8) log('? Prochain bloc : « ' + parId[ORDRE[i]].txt + ' ». ' + parId[ORDRE[i]].pourquoi, 'c-metier');
      else log('? Tout est en place : appuie sur Exécuter !', 'c-ok');
    });
    rendre();
  }

  /* =========================================================
   * Niveau 8 : le lot de 6 factures
   * ========================================================= */
  function lot() {
    const zone = $('#lot');
    if (!zone) return;
    const IDS = ['FAC-201', 'FAC-202', 'FAC-203', 'FAC-204', 'FAC-205', 'FAC-206'];
    const consoleEl = $('#console-lot');
    let enCours = false;
    function preparer() {
      zone.innerHTML = IDS.map((id) => '<div class="lot-case"><span class="lot-robot"></span><span class="lot-doc"></span><span class="lot-id">' + id + '</span><span class="lot-etat">en attente</span></div>').join('');
      $$('.lot-doc', zone).forEach((d) => d.appendChild(Pixel.canvasSprite('doc', 3)));
    }
    let sec = 0;
    function log(txt, cls) {
      sec += 1 + Math.floor(Math.random() * 2);
      const p = document.createElement('p');
      p.className = cls || '';
      p.textContent = '07:00:' + String(sec).padStart(2, '0') + '  ' + txt;
      consoleEl.appendChild(p);
      consoleEl.scrollTop = consoleEl.scrollHeight;
    }
    const robot = Pixel.canvasSprite('robot', 2);

    $('#btn-lot').addEventListener('click', async () => {
      if (enCours) return;
      enCours = true;
      $('#btn-lot').disabled = true;
      preparer();
      consoleEl.innerHTML = '';
      sec = 0;
      const p = reduit ? 0 : 520;
      const cases = $$('.lot-case', zone);
      log('[INIT] Ouverture d\'Excel et du portail, lecture de 6 factures', 'c-info');
      await sleep(p);
      for (let i = 0; i < 6; i++) {
        const c = cases[i];
        const etat = $('.lot-etat', c);
        $('.lot-robot', c).appendChild(robot);
        c.classList.add('encours');
        etat.textContent = 'traitement…';
        await sleep(p);
        c.classList.remove('encours');
        if (i === 2) {
          c.classList.add('metier');
          etat.textContent = 'n° de commande absent → humain';
          log('[MÉTIER] FAC-203 : n° de commande absent. Pas de nouvel essai, transmise au service compta.', 'c-metier');
          son.faux();
        } else if (i === 4) {
          c.classList.add('reessai');
          etat.textContent = 'erreur 503… essai 2';
          log('[SYSTÈME] FAC-205 : erreur 503, essai 1/3 échoué. Attente 2 s.', 'c-sys');
          son.faux();
          await sleep(p * 1.6);
          c.classList.remove('reessai');
          c.classList.add('ok');
          etat.textContent = 'OK au 2e essai';
          log('[OK] FAC-205 : saisie réussie à l\'essai 2/3', 'c-ok');
          son.bon();
        } else {
          c.classList.add('ok');
          etat.textContent = 'saisie OK';
          log('[OK] ' + IDS[i] + ' : saisie et journalisée', 'c-ok');
          son.clic();
        }
        await sleep(p * 0.6);
      }
      robot.remove();
      log('[FIN] 5 saisies · 1 exception métier · 1 réessai système · rapport envoyé au gestionnaire', 'c-fin');
      gagner('demo-n8', 10);
      $('#btn-lot').disabled = false;
      enCours = false;
    });
    preparer();
  }

  /* =========================================================
   * Niveau 10 : ROI, cycle de vie, degrés d'autonomie
   * ========================================================= */
  function roi() {
    const ids = ['roi-vol', 'roi-man', 'roi-rob', 'roi-taux', 'roi-cout'];
    if (!$('#roi-vol')) return;
    function calc() {
      const [vol, man, rob, taux, cout] = ids.map((id) => Math.max(0, parseFloat(($('#' + id).value || '0').replace(',', '.')) || 0));
      const heures = (vol * 12 * (man - rob)) / 60;
      const gain = heures * taux;
      $('#roi-h').textContent = fr(Math.max(0, heures)) + ' h';
      $('#roi-g').textContent = fr(Math.max(0, gain)) + ' €';
      if (cout > 0) {
        $('#roi-pct').textContent = fr(((gain - cout) / cout) * 100) + ' %';
        $('#roi-mois').textContent = gain > 0 ? fr(cout / (gain / 12), 1) + ' mois' : 'jamais';
      } else {
        $('#roi-pct').textContent = '—';
        $('#roi-mois').textContent = 'tout de suite';
      }
    }
    ids.forEach((id) => $('#' + id).addEventListener('input', calc));
    calc();
  }

  function cycle() {
    const etapes = $$('.cycle-etape');
    if (!etapes.length) return;
    etapes.forEach((e, i) => { e.dataset.i = String(i + 1).padStart(2, '0'); });
    let enCours = false;
    $('#btn-cycle').addEventListener('click', async () => {
      if (enCours) return;
      enCours = true;
      for (let tour = 0; tour < etapes.length; tour++) {
        etapes.forEach((e) => e.classList.remove('allume'));
        etapes[tour].classList.add('allume');
        son.clic();
        await sleep(reduit ? 300 : 750);
      }
      etapes.forEach((e) => e.classList.remove('allume'));
      enCours = false;
    });
  }

  function escalier() {
    const marches = $('#marches');
    if (!marches) return;
    const D = [
      ['Règles fixes', 'Le robot suit des règles écrites à l\'avance. C\'est la RPA classique.', 'Saisir 400 factures par semaine dans le logiciel.', 'var(--vert)'],
      ['Automatisation intelligente', 'Des règles + de l\'IA pour lire les données (OCR, lecture de documents).', 'Lire des factures PDF variées, puis les saisir.', 'var(--vert-clair)'],
      ['Flux agentique', 'L\'agent enchaîne les étapes tout seul, l\'humain valide le résultat. Le robot RPA devient un de ses outils.', 'Trier les e-mails fournisseurs et préparer les réponses.', 'var(--jaune)'],
      ['Agent semi-autonome', 'L\'agent décide, l\'humain valide la décision avant qu\'elle s\'applique.', 'Analyser un litige client et proposer une solution.', 'var(--orange)'],
      ['Agent autonome', 'Aucune validation humaine. Pas atteint aujourd\'hui, et pas souhaitable pour les décisions importantes.', 'Personne ne le fait sérieusement en entreprise.', '']
    ];
    marches.innerHTML = D.map((d, i) => '<button type="button" class="marche' + (i === 4 ? ' interdite' : '') + '" style="--c:' + (d[3] || 'var(--encre)') + ';height:' + (20 + i * 16) + '%" data-i="' + i + '" aria-label="Degré ' + (i + 1) + ' : ' + d[0] + '">' + (i + 1) + '<small>' + d[0] + '</small></button>').join('');
    const robot = document.createElement('span');
    robot.className = 'robot-marche';
    robot.appendChild(Pixel.canvasSprite('robot', 3));
    marches.appendChild(robot);
    const texte = $('#escalier-texte');
    let actuel = 0;
    function choisir(i) {
      actuel = i;
      const m = $$('.marche', marches)[i];
      $$('.marche', marches).forEach((x) => x.classList.toggle('choisie', x === m));
      const cv = $('canvas', robot);
      const x = m.offsetLeft + (m.offsetWidth - cv.width) / 2;
      const y = marches.clientHeight - m.offsetTop;
      robot.style.transform = 'translate(' + x + 'px,' + (-y) + 'px)';
      const d = D[i];
      texte.innerHTML = '<h4>Degré ' + (i + 1) + ' · ' + d[0] + '</h4><p>' + d[1] + '</p><p><b>Exemple :</b> ' + d[2] + '</p>' + (i === 0 ? '<p class="note">La RPA est ici. Elle exécute, elle ne décide pas.</p>' : '');
    }
    $$('.marche', marches).forEach((m) => m.addEventListener('click', () => { son.clic(); choisir(parseInt(m.dataset.i, 10)); }));
    addEventListener('resize', () => choisir(actuel));
    requestAnimationFrame(() => choisir(0));
  }

  /* =========================================================
   * Boss final
   * ========================================================= */
  function boss() {
    const el = $('#quiz-boss');
    if (!el) return;
    const Q = [
      { q: 'La RPA, c\'est…', options: ['Un robot physique dans un entrepôt', 'Un logiciel qui imite les actions d\'un utilisateur à l\'écran', 'Une base de données'], a: 1, pourquoi: 'Un robot logiciel : il clique, tape et lit comme un humain, à l\'écran.' },
      { q: 'Une API fiable existe pour faire le travail. Tu…', options: ['L\'utilises en priorité', 'Préfères un robot sur l\'écran', 'Fais tout à la main'], a: 0, pourquoi: 'API d\'abord : elle ne casse pas quand l\'écran change.' },
      { q: 'Quel processus automatiser en premier ?', options: ['800 dossiers par mois, règles écrites, stable', '5 dossiers par mois, traités au cas par cas', 'Des formulaires papier qui changent souvent'], a: 0, pourquoi: 'Volume, règles claires, stabilité : le score le plus haut gagne.' },
      { q: 'Le PDD sert à…', options: ['Décrire le processus et le faire valider avant de construire le robot', 'Ranger les mots de passe', 'Calculer le ROI'], a: 0, pourquoi: 'C\'est le contrat entre le métier et l\'équipe RPA.' },
      { q: 'Pour cliquer sur un bouton de façon fiable, le robot utilise…', options: ['Les coordonnées x, y', 'Un sélecteur', 'Une photo de l\'écran'], a: 1, pourquoi: 'Le sélecteur retrouve le bouton même s\'il a bougé.' },
      { q: 'Où places-tu « Lancer Excel » ?', options: ['Dans la boucle, à chaque ligne', 'Avant la boucle, une seule fois', 'Après la fin'], a: 1, pourquoi: 'Initialisation une fois, avant la boucle.' },
      { q: 'Facture sans n° de commande : le robot…', options: ['Réessaie 3 fois', 'Note l\'exception et la transmet à un humain', 'Arrête tout le lot'], a: 1, pourquoi: 'Exception métier : un humain, pas de nouvel essai, et le lot continue.' },
      { q: 'Le portail renvoie une erreur 503. Le robot…', options: ['Réessaie après une courte attente, puis alerte si ça dure', 'Transmet tout de suite à un humain', 'Supprime la facture'], a: 0, pourquoi: 'Exception système : réessayer, redémarrer, alerter.' },
      { q: 'Avec quel compte le robot travaille-t-il ?', options: ['Le compte personnel de son créateur', 'Un compte de service dédié, avec le moindre privilège', 'Un compte administrateur partagé'], a: 1, pourquoi: 'Compte dédié + moindre privilège + secrets dans un coffre.' },
      { q: 'Le taux de réussite chute d\'un coup. Cause la plus probable ?', options: ['Un écran du logiciel a changé', 'Le robot est fatigué', 'Il fait trop chaud'], a: 0, pourquoi: 'Une mise à jour de l\'interface casse les sélecteurs : on vérifie ça en premier.' }
    ];
    const PV_MAX = 7;
    let pv = PV_MAX;
    let vies = 3;
    const sj = $('#sprite-joueur');
    const sb = $('#sprite-boss');

    function majVies() {
      const z = $('#vies-joueur');
      z.innerHTML = '';
      for (let i = 0; i < 3; i++) z.appendChild(Pixel.canvasSprite(i < vies ? 'coeur' : 'coeurVide', 4));
      z.setAttribute('aria-label', vies + ' vies sur 3');
      $('#pv-boss').style.width = (pv / PV_MAX) * 100 + '%';
    }
    function anim(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), 1000); }

    function certificat() {
      const c = $('#certificat');
      c.hidden = false;
      const nom = RPA.etat.nom || 'Héros anonyme';
      $('#cert-nom').textContent = nom;
      $('#cert-saisie').value = RPA.etat.nom || '';
      $('#cert-date').textContent = 'Le ' + new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    }

    const q = Quiz(el, {
      id: 'boss',
      questions: Q,
      surReponse(ok) {
        if (ok) { pv--; anim(sj, 'attaque'); setTimeout(() => anim(sb, 'touche'), 200); son.coup(); }
        else { vies--; anim(sb, 'attaque'); setTimeout(() => anim(sj, 'touche'), 200); }
        majVies();
        if (pv <= 0 || vies <= 0) return false;
        return true;
      },
      finPerso(zone, score, total, recommencer) {
        const gagne = pv <= 0;
        if (gagne) {
          sb.classList.add('ko');
          gagner('boss', 100);
          terminer('boss');
          son.monte();
        }
        zone.innerHTML = '<div class="quiz-fin"><p class="gros">' + (gagne ? 'VICTOIRE !' : 'GAME OVER') + '</p><p>' +
          (gagne ? 'Le Bug Géant est vaincu. Ton certificat t\'attend juste en dessous.' : 'Le Bug Géant a gagné cette manche. Relis les niveaux où tu as hésité et reviens le combattre.') +
          '</p><button type="button" class="px-btn ' + (gagne ? '' : 'jaune') + ' rejouer">↺ ' + (gagne ? 'Rejouer le combat' : 'Réessayer') + '</button></div>';
        $('.quiz-fin', zone).prepend(Pixel.canvasSprite(gagne ? 'trophee' : 'bug', 5));
        $('.rejouer', zone).addEventListener('click', () => { pv = PV_MAX; vies = 3; sb.classList.remove('ko'); majVies(); recommencer(); });
        if (gagne) { certificat(); setTimeout(() => $('#certificat').scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'center' }), 900); }
      }
    });
    majVies();
    if (RPA.etat.fait.boss) certificat();

    $('#cert-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const nom = $('#cert-saisie').value.trim().slice(0, 40);
      RPA.etat.nom = nom;
      RPA.sauver();
      $('#cert-nom').textContent = nom || 'Héros anonyme';
      son.bon();
    });
    $('#btn-imprimer').addEventListener('click', () => window.print());
    return q;
  }

  document.addEventListener('DOMContentLoaded', () => {
    scene();
    demoCopie();
    initQuiz();
    grilleScore();
    diagramme();
    briques();
    duelSelecteur();
    atelier();
    lot();
    roi();
    cycle();
    escalier();
    boss();
  });
})();
