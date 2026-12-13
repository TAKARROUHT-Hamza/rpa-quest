/* Moteur commun : progression, XP, son, carte, dialogues de Bip, quiz, loupe, glossaire. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Progression ---------- */
  const CLE = 'rpa-quest-v1';
  const MISSIONS = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9', 'n10', 'boss'];
  const XP_MAX = 690;
  const RANGS = [[0, 'Stagiaire'], [60, 'Apprenti robot'], [220, 'Développeur RPA'], [420, 'Architecte RPA'], [640, 'Maître des robots']];

  let etat = { xp: 0, fait: {}, gains: {}, son: false, nom: '' };
  try { etat = Object.assign(etat, JSON.parse(localStorage.getItem(CLE)) || {}); } catch (e) { /* rien */ }
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* stockage refusé */ } };

  function rang(xp) {
    let r = RANGS[0][1];
    RANGS.forEach(([seuil, nom]) => { if (xp >= seuil) r = nom; });
    return r;
  }

  function majHud() {
    $('#hud-xp').textContent = etat.xp;
    $('#hud-rang').textContent = rang(etat.xp);
    const pct = Math.min(100, (etat.xp / XP_MAX) * 100);
    $('#xp-rempli').style.width = pct + '%';
    $('#xp-barre').setAttribute('aria-valuenow', String(etat.xp));
  }

  function popXP(texte) {
    const p = $('#pop-xp');
    p.textContent = texte;
    p.classList.remove('vole');
    void p.offsetWidth;
    p.classList.add('vole');
  }

  /* Un gain identifié n'est compté qu'une fois : rejouer ne gonfle pas l'XP. */
  function gagner(cle, n) {
    const deja = etat.gains[cle] || 0;
    if (n <= deja) return 0;
    const delta = n - deja;
    etat.gains[cle] = n;
    etat.xp += delta;
    sauver();
    majHud();
    popXP('+' + delta + ' XP');
    son.monte();
    return delta;
  }

  function terminer(id) {
    const premiere = !etat.fait[id];
    etat.fait[id] = true;
    sauver();
    majCarte();
    const m = $('[data-mission="' + id + '"]');
    if (m) m.classList.add('reussie');
    return premiere;
  }

  function majCarte() {
    const prochain = MISSIONS.find((id) => !etat.fait[id]);
    $$('[data-noeud]').forEach((a) => {
      const id = a.dataset.noeud;
      a.classList.toggle('fait', !!etat.fait[id]);
      a.classList.toggle('actuel', id === prochain);
      const old = $('.noeud-etoile', a);
      if (etat.fait[id] && !old) {
        const s = document.createElement('span');
        s.className = 'noeud-etoile';
        s.appendChild(Pixel.canvasSprite('etoile', 3));
        s.setAttribute('aria-label', 'réussi');
        a.appendChild(s);
      } else if (!etat.fait[id] && old) {
        old.remove();
      }
    });
    $$('[data-mission]').forEach((m) => m.classList.toggle('reussie', !!etat.fait[m.dataset.mission]));
    const btn = $('#btn-continuer');
    if (btn) {
      const fini = Object.keys(etat.fait).length;
      if (prochain && fini > 0) { btn.textContent = '▶ Continuer'; btn.href = '#' + prochain; }
      else if (!prochain) { btn.textContent = '★ Tout réussi'; btn.href = '#boss'; }
    }
  }

  /* ---------- Son 8 bits (coupé par défaut) ---------- */
  let ctxAudio = null;
  function bip(freq, duree, type, quand) {
    if (!etat.son) return;
    try {
      ctxAudio = ctxAudio || new (window.AudioContext || window.webkitAudioContext)();
      const t = ctxAudio.currentTime + (quand || 0);
      const o = ctxAudio.createOscillator();
      const g = ctxAudio.createGain();
      o.type = type || 'square';
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.06, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
      o.connect(g).connect(ctxAudio.destination);
      o.start(t);
      o.stop(t + duree);
    } catch (e) { /* audio indisponible */ }
  }
  const son = {
    clic: () => bip(660, 0.05),
    bon: () => { bip(660, 0.08); bip(990, 0.12, 'square', 0.08); },
    faux: () => { bip(200, 0.12, 'sawtooth'); bip(140, 0.18, 'sawtooth', 0.1); },
    monte: () => { [523, 659, 784, 1046].forEach((f, i) => bip(f, 0.08, 'square', i * 0.07)); },
    tape: () => bip(1200 + Math.random() * 300, 0.015, 'square'),
    coup: () => { bip(120, 0.2, 'triangle'); bip(90, 0.25, 'sawtooth', 0.05); }
  };

  function majBoutonSon() {
    const b = $('#btn-son');
    b.textContent = etat.son ? '♪ on' : '♪ off';
    b.setAttribute('aria-pressed', String(etat.son));
    b.setAttribute('aria-label', etat.son ? 'Couper le son' : 'Activer le son');
  }

  /* ---------- Dialogues de Bip : effet machine à écrire ---------- */
  function initDialogues() {
    const blocs = $$('[data-typer]');
    blocs.forEach((p) => { p.dataset.texte = p.textContent.trim(); });
    if (reduit || !('IntersectionObserver' in window)) {
      blocs.forEach((p) => p.classList.add('fini'));
      return;
    }
    blocs.forEach((p) => {
      p.style.minHeight = p.offsetHeight + 'px';
      p.setAttribute('aria-label', p.dataset.texte);
      p.textContent = '';
    });
    const io = new IntersectionObserver((entrees) => {
      entrees.forEach(async (e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        const p = e.target;
        const t = p.dataset.texte;
        for (let i = 1; i <= t.length; i++) {
          p.textContent = t.slice(0, i);
          if (i % 3 === 0) son.tape();
          await sleep(t[i - 1] === '.' || t[i - 1] === '!' || t[i - 1] === '?' ? 160 : 18);
        }
        p.classList.add('fini');
      });
    }, { threshold: 0.6 });
    blocs.forEach((p) => io.observe(p));
  }

  /* ---------- Quiz réutilisable ---------- */
  function echapper(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  /*
   * cfg : { id, questions: [{ q, options, a, pourquoi }], xp (par bonne réponse),
   *         surReponse(ok) → false pour arrêter, surFin(score, total), finPerso(el, score, total) }
   */
  function Quiz(el, cfg) {
    let i = 0;
    let score = 0;
    let arret = false;
    const qs = cfg.questions;

    function poser() {
      const q = qs[i];
      el.innerHTML =
        '<div class="quiz-tete"><span>Question ' + (i + 1) + '/' + qs.length + '</span><span class="quiz-score">★ ' + score + '</span></div>' +
        '<p class="quiz-q">' + q.q + '</p>' +
        '<div class="quiz-options">' +
        q.options.map((o, k) => '<button type="button" class="opt" data-k="' + k + '"><span class="lettre">' + String.fromCharCode(65 + k) + '</span>' + echapper(o) + '</button>').join('') +
        '</div><div class="quiz-retour" aria-live="polite"></div>';
      $$('.opt', el).forEach((b) => b.addEventListener('click', () => repondre(parseInt(b.dataset.k, 10))));
    }

    function repondre(k) {
      const q = qs[i];
      const ok = k === q.a;
      if (ok) score++;
      $$('.opt', el).forEach((b, j) => {
        b.disabled = true;
        if (j === q.a) b.classList.add('bon');
        else if (j === k) b.classList.add('faux');
        else b.classList.add('terne');
      });
      ok ? son.bon() : son.faux();
      $('.quiz-score', el).textContent = '★ ' + score;
      if (cfg.surReponse && cfg.surReponse(ok) === false) arret = true;
      const dernier = i === qs.length - 1 || arret;
      const retour = $('.quiz-retour', el);
      retour.innerHTML =
        '<div class="retour-boite"><p><span class="verdict ' + (ok ? 'ok' : 'ko') + '">' + (ok ? 'Bien joué !' : 'Raté…') + '</span>' + q.pourquoi + '</p>' +
        '<button type="button" class="px-btn jaune suivant">' + (dernier ? 'Résultat ▶' : 'Suivant ▶') + '</button></div>';
      const suivant = $('.suivant', retour);
      suivant.addEventListener('click', () => {
        son.clic();
        if (dernier) fin(); else { i++; poser(); $('.opt', el).focus(); }
      });
      suivant.focus({ preventScroll: true });
    }

    function fin() {
      if (cfg.finPerso) { cfg.finPerso(el, score, qs.length, recommencer); return; }
      let gain = 0;
      if (cfg.xp) gain = gagner('quiz-' + cfg.id, score * cfg.xp);
      const premiere = terminer(cfg.id);
      const parfait = score === qs.length;
      el.innerHTML =
        '<div class="quiz-fin">' +
        '<p class="gros">' + score + ' / ' + qs.length + '</p>' +
        '<p>' + (parfait ? 'Sans faute. Mission réussie !' : score >= qs.length / 2 ? 'Mission réussie. Rejoue pour viser le sans-faute.' : 'Mission terminée. Relis le niveau et retente ta chance.') +
        (gain ? ' <b>+' + gain + ' XP</b>' : (premiere ? '' : '')) + '</p>' +
        '<button type="button" class="px-btn recommencer">↺ Rejouer</button></div>';
      const tete = Pixel.canvasSprite(parfait ? 'trophee' : 'robotJoie', 5);
      $('.quiz-fin', el).prepend(tete);
      $('.recommencer', el).addEventListener('click', recommencer);
      if (cfg.surFin) cfg.surFin(score, qs.length);
    }

    function recommencer() { i = 0; score = 0; arret = false; poser(); }

    poser();
    return { recommencer };
  }

  /* ---------- Loupe sur les captures ---------- */
  function initLoupe() {
    const d = $('#loupe');
    $$('.vignette').forEach((v) => v.addEventListener('click', () => {
      $$('#loupe-cadre .tuto-repere').forEach((r) => r.remove());
      $('#loupe-img').src = v.dataset.grand;
      $('#loupe-img').alt = $('img', v).alt;
      $('#loupe-legende').textContent = v.dataset.legende;
      if (d.showModal) d.showModal(); else window.open(v.dataset.grand, '_blank');
    }));
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  }

  /* ---------- Cartes de vocabulaire ---------- */
  const VOCAB = [
    ['Robot', 'robot', 'Le programme qui exécute le processus à la place de l\'humain.', 'Chaque matin, il saisit les factures du jour.'],
    ['Flux', 'engrenage', 'L\'enchaînement des actions qui décrit le travail. Aussi appelé workflow.', 'Recevoir → contrôler → saisir → archiver.'],
    ['Action', 'piece', 'Une brique de base : lire une cellule, cliquer, envoyer un e-mail. « Activité » chez UiPath.', 'Copier le n° de facture.'],
    ['Variable', 'doc', 'Une boîte nommée où le robot range une valeur pour plus tard.', '%Montant% contient 349,99.'],
    ['Sélecteur', 'loupe', 'La « carte d\'identité » d\'un élément à l\'écran, pour le retrouver même s\'il bouge.', 'Le bouton nommé « Enregistrer ».'],
    ['Déclencheur', 'eclair', 'Ce qui lance le robot : une heure, un e-mail reçu, un fichier déposé, un clic.', 'Tous les jours à 7 h.'],
    ['Orchestrateur', 'chateau', 'La tour de contrôle : planifie, distribue et surveille les robots.', 'Lance 10 robots à 2 h et alerte en cas d\'échec.'],
    ['File d\'attente', 'drapeau', 'La liste des éléments à traiter, partagée entre plusieurs robots.', '500 factures pour 3 robots.'],
    ['Exception', 'bug', 'Un cas qui sort des règles ou une panne. Le robot doit savoir quoi en faire.', 'Facture sans n° de commande.'],
    ['Journal', 'bouclier', 'La trace de tout ce que le robot a fait : quoi, quand, résultat. Le « log ».', '07:02 FAC-104 saisie OK.']
  ];

  function initVocab() {
    const zone = $('#cartes-vocab');
    if (!zone) return;
    let vues = new Set();
    VOCAB.forEach(([mot, sprite, def, ex], k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'carte-vocab';
      b.setAttribute('aria-label', mot + ' : ' + def + ' Exemple : ' + ex);
      b.innerHTML = '<span class="carte-vocab-inner"><span class="carte-face recto"></span><span class="carte-face verso"><b>' + mot + '</b>' + def + '<i>Ex. : ' + ex + '</i></span></span>';
      const recto = $('.recto', b);
      recto.appendChild(Pixel.canvasSprite(sprite, sprite === 'chateau' ? 3 : 4));
      recto.insertAdjacentHTML('beforeend', '<b>' + mot + '</b><small>retourner ↻</small>');
      b.addEventListener('click', () => {
        b.classList.toggle('retournee');
        son.clic();
        vues.add(k);
        if (vues.size === VOCAB.length) gagner('vocab', 10);
      });
      zone.appendChild(b);
    });
  }

  /* ---------- Glossaire ---------- */
  const GLOSSAIRE = [
    ['Action / activité', 'Brique élémentaire d\'un robot : cliquer, lire une cellule, écrire un fichier.'],
    ['Agent IA', 'IA capable de raisonner et d\'enchaîner des actions, souvent avec des robots comme outils. Un humain valide.'],
    ['API', 'Porte d\'entrée prévue pour que deux logiciels échangent des données sans passer par l\'écran.'],
    ['As-is / to-be', 'Le processus tel qu\'il est aujourd\'hui, et tel qu\'il sera avec le robot.'],
    ['Assisté (attended)', 'Robot lancé par l\'utilisateur, sur son poste, pendant qu\'il travaille.'],
    ['Boucle (For each)', 'Répète les mêmes actions pour chaque élément d\'une liste (chaque ligne, chaque fichier).'],
    ['BPM', 'Business Process Management : piloter et redessiner un processus de bout en bout.'],
    ['Centre d\'excellence (CoE)', 'L\'équipe qui fixe les règles, valide les projets et tient l\'inventaire des robots.'],
    ['Chatbot', 'Robot qui dialogue en langage naturel et peut déclencher des actions.'],
    ['Condition (If)', 'Fait un choix : si la règle est vraie, on fait ceci, sinon cela.'],
    ['Coffre-fort de secrets', 'Endroit protégé où sont rangés les mots de passe des robots, jamais écrits dans le flux.'],
    ['Exception métier', 'La donnée viole une règle. On ne réessaie pas : on transmet à un humain.'],
    ['Exception système', 'Panne technique. On réessaie, on redémarre, puis on alerte.'],
    ['Hypercare', 'Période de suivi rapproché juste après la mise en production.'],
    ['Journal (log)', 'Trace de chaque étape : quoi, quand, avec quel résultat.'],
    ['KPI', 'Indicateur clé : taux de réussite, durée moyenne, temps économisé…'],
    ['Knowbot', 'Robot qui cherche et collecte de l\'information.'],
    ['Moindre privilège', 'Donner au robot uniquement les droits dont il a besoin.'],
    ['Non assisté (unattended)', 'Robot qui tourne seul sur un serveur, planifié ou déclenché par un événement.'],
    ['OCR', 'Reconnaissance de caractères : lire le texte d\'une image ou d\'un PDF scanné.'],
    ['Orchestrateur', 'Console centrale qui planifie, distribue et surveille les robots.'],
    ['PDD', 'Process Definition Document : la description du processus, validée par le métier avant le robot.'],
    ['Piste d\'audit', 'Qui a lancé quoi, quand, avec quelle version, sur quelles données, avec quel résultat.'],
    ['Probot', 'Robot qui applique des règles sur des données structurées.'],
    ['RACI', 'Qui Réalise, qui Approuve, qui est Consulté, qui est Informé.'],
    ['RGPD', 'Règlement européen sur les données personnelles : minimiser, protéger, ne pas garder trop longtemps.'],
    ['ROI', 'Retour sur investissement : (gain − coût) ÷ coût.'],
    ['RPA', 'Robotic Process Automation : un logiciel qui imite l\'utilisateur pour faire des tâches répétitives.'],
    ['Sélecteur', 'Description d\'un élément d\'écran (type, nom, attributs) pour le retrouver de façon fiable.'],
    ['Shadow RPA', 'Robots créés hors de tout cadre, sans propriétaire ni contrôle.'],
    ['Sous-flux', 'Morceau de robot réutilisable, appelé depuis le flux principal.'],
    ['Transaction', 'Un élément traité de bout en bout (une facture). Son échec n\'arrête pas les autres.'],
    ['Variable', 'Boîte nommée qui garde une valeur : un texte, un nombre, un tableau.']
  ];

  function initGlossaire() {
    const dl = $('#glossaire');
    if (!dl) return;
    dl.innerHTML = GLOSSAIRE.map(([m, d]) => '<div data-m="' + echapper((m + ' ' + d).toLowerCase()) + '"><dt>' + echapper(m) + '</dt><dd>' + echapper(d) + '</dd></div>').join('') + '<p class="vide" hidden>Aucun mot trouvé.</p>';
    const champ = $('#filtre-glossaire');
    const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    champ.addEventListener('input', () => {
      const q = norm(champ.value.trim());
      let n = 0;
      $$('div', dl).forEach((d) => {
        const ok = !q || norm(d.dataset.m).includes(q);
        d.hidden = !ok;
        if (ok) n++;
      });
      $('.vide', dl).hidden = n > 0;
    });
  }

  /* ---------- Démarrage ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    Pixel.monter();
    majHud();
    majCarte();
    majBoutonSon();
    initDialogues();
    initLoupe();
    initVocab();
    initGlossaire();

    $('#btn-son').addEventListener('click', () => {
      etat.son = !etat.son;
      sauver();
      majBoutonSon();
      son.bon();
    });
    $('#btn-reset').addEventListener('click', () => {
      const b = $('#btn-reset');
      if (b.dataset.confirme) {
        const garderSon = etat.son;
        etat = { xp: 0, fait: {}, gains: {}, son: garderSon, nom: '' };
        sauver();
        majHud();
        majCarte();
        b.textContent = 'Progression effacée';
        delete b.dataset.confirme;
        setTimeout(() => { b.textContent = 'Effacer ma progression'; }, 2500);
      } else {
        b.dataset.confirme = '1';
        b.textContent = 'Sûr ? Touche encore pour tout effacer';
        setTimeout(() => { if (b.dataset.confirme) { delete b.dataset.confirme; b.textContent = 'Effacer ma progression'; } }, 4000);
      }
    });
  });

  window.RPA = { $, $$, sleep, reduit, get etat() { return etat; }, sauver, gagner, terminer, son, Quiz, echapper };
})();
