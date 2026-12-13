/* Pixel art dessiné à la main : chaque lettre est une couleur, « . » est transparent. */
(function () {
  const PAL = {
    k: '#1a1c2c', w: '#f4f4f4', g: '#94b0c2', d: '#566c86', N: '#333c57',
    b: '#3b5dc9', B: '#41a6f6', c: '#73eff7', y: '#ffcd75', o: '#ef7d57',
    r: '#b13e53', R: '#5d275d', G: '#38b764', l: '#a7f070', s: '#f2c09a',
    h: '#5d275d', P: '#3b5dc9', t: '#257179'
  };

  const SPRITES = {
    robot: [
      '.......yy.......',
      '.......kk.......',
      '..kkkkkkkkkkkk..',
      '.kggggggggggggk.',
      '.kgkkkkkkkkkkgk.',
      '.kgkcckkkkcckgk.',
      '.kgkcckkkkcckgk.',
      '.kgkkkkkkkkkkgk.',
      '.kggggrrrrggggk.',
      '..kkkkkkkkkkkk..',
      '....kbbbbbbk....',
      '..kkbbbccbbbkk..',
      '.kgkbbbccbbbkgk.',
      '.kgkbbbbbbbbkgk.',
      '..k.kkkkkkkk.k..',
      '....kdk..kdk....'
    ],
    robot2: [
      '.......oo.......',
      '.......kk.......',
      '..kkkkkkkkkkkk..',
      '.kggggggggggggk.',
      '.kgkkkkkkkkkkgk.',
      '.kgkkkkkkkkkkgk.',
      '.kgkcckkkkcckgk.',
      '.kgkkkkkkkkkkgk.',
      '.kggggrrrrggggk.',
      '..kkkkkkkkkkkk..',
      '....kbbbbbbk....',
      '..kkbbbccbbbkk..',
      '.kgkbbbccbbbkgk.',
      '.kgkbbbbbbbbkgk.',
      '..k.kkkkkkkk.k..',
      '...kdk....kdk...'
    ],
    robotJoie: [
      '.......ll.......',
      '.......kk.......',
      '..kkkkkkkkkkkk..',
      '.kggggggggggggk.',
      '.kgkkkkkkkkkkgk.',
      '.kgkkcckkcckkgk.',
      '.kgkckkkkkkckgk.',
      '.kgkkkkkkkkkkgk.',
      '.kggggrrrrggggk.',
      '..kkkkkkkkkkkk..',
      'kg..kbbbbbbk..gk',
      '.kgkbbbccbbbkgk.',
      '..kkbbbccbbbkk..',
      '....kbbbbbbk....',
      '....kkkkkkkk....',
      '....kdk..kdk....'
    ],
    humain: [
      '................',
      '.....kkkkkk.....',
      '....khhhhhhk....',
      '....khsssshk....',
      '....kskssksk....',
      '....kssssssk....',
      '.....ksrrsk.....',
      '......kkkk......',
      '....kPPwwPPk....',
      '...kPPPwwPPPk...',
      '..kPkPPwwPPkPk..',
      '..kskPPPPPPksk..',
      '...kkPPPPPPkk...',
      '....kNNNNNNk....',
      '....kNNkkNNk....',
      '....kkk..kkk....'
    ],
    doc: [
      'kkkkkkkk..',
      'kwwwwwwkk.',
      'kwwwwwwkwk',
      'kwggggwkkk',
      'kwwwwwwwwk',
      'kwggggggwk',
      'kwwwwwwwwk',
      'kwggggggwk',
      'kwwwwwwwwk',
      'kwggggwwwk',
      'kwwwwwwwwk',
      'kkkkkkkkkk'
    ],
    piece: [
      '..kkkk..',
      '.kyyyyk.',
      'kyywyyyk',
      'kywyyoyk',
      'kywyyoyk',
      'kyyyyoyk',
      '.kyooyk.',
      '..kkkk..'
    ],
    coeur: [
      '.kk.kk.',
      'krrkrrk',
      'krwrrrk',
      'krrrrrk',
      '.krrrk.',
      '..krk..',
      '...k...'
    ],
    coeurVide: [
      '.kk.kk.',
      'kNNkNNk',
      'kNNNNNk',
      'kNNNNNk',
      '.kNNNk.',
      '..kNk..',
      '...k...'
    ],
    etoile: [
      '....k....',
      '...kyk...',
      '...kyk...',
      'kkkyyykkk',
      '.kyyyyyk.',
      '..kyyyk..',
      '.kyykyyk.',
      '.kyk.kyk.',
      '.kk...kk.'
    ],
    bug: [
      '...k........k...',
      '....k......k....',
      '.....kkkkkk.....',
      '....kRRRRRRk....',
      '...kRwkRRwkRk...',
      '...kRRRRRRRRk...',
      'k.kkkkkkkkkkkk.k',
      '.kkrrrrkkrrrrkk.',
      '..krrorrkrrorrk.',
      'kkkrrrrrkrrrrrkk',
      '..krrorrkrrorrk.',
      '.kkrrrrrkrrrrrk.',
      'k..kkrrrkrrrkk.k',
      '....kkkkkkkk....'
    ],
    bug2: [
      '..k..........k..',
      '...k........k...',
      '.....kkkkkk.....',
      '....kRRRRRRk....',
      '...kRkwRRkwRk...',
      '...kRRRRRRRRk...',
      '.kkkkkkkkkkkkkk.',
      'kkkrrrrkkrrrrkkk',
      '..krrorrkrrorrk.',
      '.kkrrrrrkrrrrrk.',
      '..krrorrkrrorrk.',
      'kkkrrrrrkrrrrrkk',
      '.k.kkrrrkrrrkkk.',
      '....kkkkkkkk....'
    ],
    trophee: [
      '..kkkkkkkk..',
      'kkkywyyyyokk',
      'k.kywyyyok.k',
      'k.kywyyyok.k',
      '.kkyyyyyokk.',
      '...kyyyyok..',
      '....kyyok...',
      '.....kok....',
      '.....kyk....',
      '....kkkkk...',
      '...kyyyyok..',
      '...kkkkkkk..'
    ],
    bouclier: [
      'kkkkkkkkkk',
      'kccbbbbbbk',
      'kcbbbwbbbk',
      'kcbbwwwbbk',
      'kbbbbwbbbk',
      'kbbbbwbbbk',
      '.kbbbbbbk.',
      '.kbbbbbbk.',
      '..kbbbbk..',
      '...kbbk...',
      '....kk....'
    ],
    cadenas: [
      '...kkkk...',
      '..kggggk..',
      '.kgk..kgk.',
      '.kgk..kgk.',
      'kkkkkkkkkk',
      'kyyyyyyyok',
      'kyyykkyyok',
      'kyyykkyyok',
      'kyyyykyyok',
      'kyyyyyyyok',
      'kkkkkkkkkk'
    ],
    drapeau: [
      'kk........',
      'kkkkkkkk..',
      'kkrrrrrrk.',
      'kkrwrrrrrk',
      'kkrrrrrrk.',
      'kkkkkkkk..',
      'kk........',
      'kk........',
      'kk........',
      'kk........',
      'kkkk......',
      'kkkkk.....'
    ],
    engrenage: [
      '...kkkk...',
      '.kkkggkkk.',
      '.kggggggk.',
      'kkggkkggkk',
      'kggk..kggk',
      'kggk..kggk',
      'kkggkkggkk',
      '.kggggggk.',
      '.kkkggkkk.',
      '...kkkk...'
    ],
    chateau: [
      'k.k.k.........k.k.k',
      'kkkkk.........kkkkk',
      'kgggk.k.k.k.k.kgggk',
      'kgdgkkkkkkkkkkkgdgk',
      'kgggkgggggggggkgggk',
      'kgggkgdgggggdgkgggk',
      'kgggkgggggggggkgggk',
      'kggggggkkkkkggggggk',
      'kggggggkNNNkggggggk',
      'kggggggkNNNkggggggk',
      'kkkkkkkkkkkkkkkkkkk'
    ],
    loupe: [
      '..kkkk....',
      '.kccwck...',
      'kcwcccck..',
      'kcccccck..',
      'kcccccck..',
      '.kccccko..',
      '..kkkkkoo.',
      '.......ooo',
      '........oo'
    ],
    eclair: [
      '....kkkk',
      '...kyyk.',
      '..kyyk..',
      '.kyyykkk',
      'kkkyyyyk',
      '...kyyk.',
      '..kyyk..',
      '.kyk....',
      '.kk.....'
    ]
  };

  const cache = {};

  function largeur(rows) {
    return rows.reduce((m, r) => Math.max(m, r.length), 0);
  }

  function dessiner(ctx, nom, x, y, echelle, pal) {
    const rows = SPRITES[nom];
    if (!rows) return;
    const p = Object.assign({}, PAL, pal || {});
    const e = echelle || 1;
    for (let j = 0; j < rows.length; j++) {
      const ligne = rows[j];
      for (let i = 0; i < ligne.length; i++) {
        const c = ligne[i];
        if (c === '.' || !p[c]) continue;
        ctx.fillStyle = p[c];
        ctx.fillRect(Math.round(x + i * e), Math.round(y + j * e), e, e);
      }
    }
  }

  function canvasSprite(nom, echelle, pal) {
    const rows = SPRITES[nom];
    const e = echelle || 4;
    const cv = document.createElement('canvas');
    cv.width = largeur(rows) * e;
    cv.height = rows.length * e;
    cv.className = 'sprite';
    cv.setAttribute('aria-hidden', 'true');
    dessiner(cv.getContext('2d'), nom, 0, 0, e, pal);
    return cv;
  }

  /* <span data-sprite="robot" data-echelle="4" data-anim="robot2"></span> */
  function monter(racine) {
    (racine || document).querySelectorAll('[data-sprite]:not([data-monte])').forEach((el) => {
      const nom = el.dataset.sprite;
      const e = parseInt(el.dataset.echelle || '4', 10);
      const cv = canvasSprite(nom, e);
      el.appendChild(cv);
      el.dataset.monte = '1';
      if (el.dataset.anim && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const noms = [nom, el.dataset.anim];
        let f = 0;
        const ctx = cv.getContext('2d');
        setInterval(() => {
          f = (f + 1) % 2;
          ctx.clearRect(0, 0, cv.width, cv.height);
          dessiner(ctx, noms[f], 0, 0, e);
        }, parseInt(el.dataset.vitesse || '520', 10));
      }
    });
  }

  window.Pixel = { PAL, SPRITES, dessiner, canvasSprite, monter, largeur };
})();
