'use strict';

const express = require('express');
const fs = require('fs');
const path = require('path');
const { artworkSvg, ogSvg, esc } = require('./lib/art');
const { createStats } = require('./lib/stats');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const PUBLIC = path.join(ROOT, 'public');
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, 'data');

const readJson = (p) => JSON.parse(fs.readFileSync(path.join(PUBLIC, 'content', p), 'utf8'));
const rooms = readJson('rooms.json');
const artworks = readJson('artworks.json');
const roomById = Object.fromEntries(rooms.map((r) => [r.id, r]));
const artById = Object.fromEntries(artworks.map((a) => [a.id, a]));

const layout = fs.readFileSync(path.join(ROOT, 'views', 'layout.html'), 'utf8');
const partial = (name) => fs.readFileSync(path.join(ROOT, 'views', `${name}.html`), 'utf8');

const stats = createStats(path.join(DATA_DIR, 'stats.json'));

const app = express();
app.set('trust proxy', true);
app.disable('x-powered-by');

// En-têtes de sécurité : aucune ressource tierce n'est autorisée.
app.use((req, res, next) => {
  res.set({
    'Content-Security-Policy': "default-src 'self'; img-src 'self' data: blob:; style-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Content-Type-Options': 'nosniff',
    'Permissions-Policy': 'interest-cohort=(), browsing-topics=()'
  });
  next();
});

function baseUrl(req) {
  return process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
}

function render(req, res, opts) {
  const base = baseUrl(req);
  const values = {
    title: esc(opts.title),
    description: esc(opts.description),
    url: esc(base + req.path),
    ogImage: esc(`${base}/og/${opts.og || 'default'}.png`),
    page: opts.page,
    id: esc(opts.id || ''),
    main: opts.main || '',
    footerYear: opts.footerYear || '2046',
    roomColor: opts.color || '#6b7cff'
  };
  const html = layout.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in values ? values[k] : ''));
  if (opts.count !== false) stats.record(req, req.path);
  res.status(opts.status || 200).type('html').send(html);
}

const DESC = "Musée virtuel des réussites de l'Humanité 2006-2046 : restaurez les souvenirs effacés de l'Archive.";

app.get('/', (req, res) => render(req, res, { page: 'hall', title: "L'Archive qui s'efface — Musée des réussites 2006-2046", description: DESC }));

app.get('/plan', (req, res) => render(req, res, { page: 'plan', title: "Plan de l'Archive — L'Archive qui s'efface", description: 'Les salles du musée et leur état de restauration.' }));

app.get('/salle/:id', (req, res, next) => {
  const room = roomById[req.params.id];
  if (!room) return next();
  render(req, res, {
    page: 'salle',
    id: room.id,
    title: `Salle ${room.title} — L'Archive qui s'efface`,
    description: `${room.subtitle}. ${room.intro}`,
    og: `salle-${room.id}`,
    color: room.color,
    footerYear: room.id === 'societe' ? '2026' : '2046'
  });
});

app.get('/oeuvre/:id', (req, res, next) => {
  const art = artById[req.params.id];
  if (!art) return next();
  const room = roomById[art.room];
  render(req, res, {
    page: 'oeuvre',
    id: art.id,
    title: `${art.title} (${art.year}) — L'Archive qui s'efface`,
    description: art.description,
    og: `oeuvre-${art.id}`,
    color: room.color
  });
});

app.get('/mur-des-prejuges', (req, res) => render(req, res, { page: 'prejuges', title: 'Le mur des préjugés — L\'Archive qui s\'efface', description: 'Cassez les « c\'est impossible » que l\'Histoire a démentis.', og: 'prejuges', color: '#ff6b5b' }));

app.get('/enquete', (req, res) => render(req, res, { page: 'enquete', title: "Carnet d'enquête — L'Archive qui s'efface", description: "La réalité de l'Archive est corrompue. Trouvez les anomalies." }));

app.get('/aide', (req, res) => render(req, res, { page: 'aide', title: "Aide — L'Archive qui s'efface", description: 'Comment visiter et restaurer l\'Archive.', main: partial('aide') }));

app.get('/mentions-legales', (req, res) => render(req, res, { page: 'legal', title: "Mentions légales — L'Archive qui s'efface", description: 'Mentions légales du site.', main: partial('mentions-legales') }));

app.get('/confidentialite', (req, res) => render(req, res, { page: 'legal', title: "Politique de confidentialité — L'Archive qui s'efface", description: 'Données personnelles et mesure d\'audience.', main: partial('confidentialite') }));

// Statistiques publiques en lecture seule (non comptées).
app.get('/stats', (req, res) => {
  const snap = stats.snapshot();
  const days = Object.keys(snap.days).sort().reverse();
  const today = new Date().toISOString().slice(0, 10);
  let total = 0;
  const rows = [];
  for (const day of days) {
    const pages = Object.entries(snap.days[day].pages).sort((a, b) => b[1] - a[1]);
    for (const [p, n] of pages) {
      total += n;
      rows.push(`<tr${day === today ? ' class="today"' : ''}><td>${day}</td><td><a href="${esc(p)}">${esc(p)}</a></td><td>${n}</td></tr>`);
    }
  }
  const refs = days.length ? Object.entries(snap.days[days[0]].referrers).sort((a, b) => b[1] - a[1]) : [];
  const main = `<section class="page-legal stats">
    <h1>Statistiques de fréquentation</h1>
    <p>Pages vues comptées par notre serveur, sans cookie et sans adresse IP. Mise à jour instantanée : rechargez la page après votre visite. Données conservées 13 mois au plus. <a href="/confidentialite#audience">En savoir plus</a>.</p>
    <p class="stats-total"><strong>${total}</strong> pages vues au total sur ${days.length} jour(s).</p>
    <h2>Pages vues par jour et par page</h2>
    <div class="table-wrap"><table><thead><tr><th scope="col">Jour</th><th scope="col">Page</th><th scope="col">Vues</th></tr></thead>
    <tbody>${rows.join('') || '<tr><td colspan="3">Aucune visite enregistrée pour l\'instant.</td></tr>'}</tbody></table></div>
    <h2>Provenance (${days[0] || today})</h2>
    <div class="table-wrap"><table><thead><tr><th scope="col">Domaine référent</th><th scope="col">Visites</th></tr></thead>
    <tbody>${refs.map(([d, n]) => `<tr><td>${esc(d)}</td><td>${n}</td></tr>`).join('') || '<tr><td colspan="2">—</td></tr>'}</tbody></table></div>
  </section>`;
  res.set('Cache-Control', 'no-store');
  render(req, res, { page: 'stats', title: "Statistiques — L'Archive qui s'efface", description: 'Statistiques de fréquentation publiques.', main, count: false });
});

// Illustrations des œuvres (SVG généré).
app.get('/img/oeuvre/:id.svg', (req, res, next) => {
  const art = artById[req.params.id];
  if (!art) return next();
  res.type('image/svg+xml').set('Cache-Control', 'public, max-age=3600').send(artworkSvg(art, roomById[art.room]));
});

// Images d'aperçu Open Graph en PNG (les réseaux sociaux ne lisent pas le SVG).
const ogCache = new Map();
let sharp = null;
try { sharp = require('sharp'); } catch { /* sharp indisponible : repli sur l'image fixe */ }

function ogSpec(key) {
  if (key === 'default') return { title: "L'Archive qui s'efface", subtitle: 'Musée des réussites de l\'Humanité', color: '#6b7cff' };
  if (key === 'prejuges') return { title: 'Le mur des préjugés', subtitle: 'Cassez les « c\'est impossible »', color: '#ff6b5b' };
  if (key.startsWith('salle-')) {
    const r = roomById[key.slice(6)];
    return r && { title: `Salle ${r.title}`, subtitle: r.subtitle, color: r.color };
  }
  if (key.startsWith('oeuvre-')) {
    const a = artById[key.slice(7)];
    if (!a) return null;
    const sub = `${a.year} · ${a.inventors}`;
    return { title: a.title, subtitle: sub.length > 52 ? `${sub.slice(0, 51)}…` : sub, color: roomById[a.room].color };
  }
  return null;
}

app.get('/og/:key.png', async (req, res, next) => {
  const spec = ogSpec(req.params.key);
  if (!spec) return next();
  const brandak = path.join(PUBLIC, 'assets', 'img', 'brandak', 'og.png');
  // Le hall et les pages génériques utilisent l'image Brandak (aux couleurs de la marque, avec l'URL du site).
  if (req.params.key === 'default') {
    return res.set('Cache-Control', 'public, max-age=86400').sendFile(brandak, (err) => err && next());
  }
  try {
    if (!ogCache.has(req.params.key)) {
      if (!sharp) return res.sendFile(brandak, (err) => err && next());
      ogCache.set(req.params.key, await sharp(Buffer.from(ogSvg(spec))).png().toBuffer());
    }
    res.type('png').set('Cache-Control', 'public, max-age=86400').send(ogCache.get(req.params.key));
  } catch (e) {
    next(e);
  }
});

// Pas de cache long : les modules JS ne sont pas versionnés, on revalide à chaque chargement (ETag).
app.use(express.static(PUBLIC, { maxAge: 0, index: false }));

app.use((req, res) => {
  if (req.accepts('html') && !path.extname(req.path)) {
    return render(req, res, { page: '404', status: 404, title: "Souvenir introuvable — L'Archive qui s'efface", description: 'Cette page a été effacée de l\'Archive.', count: false });
  }
  res.status(404).type('text').send('Introuvable');
});

// Chez alwaysdata, l'application doit écouter sur l'adresse fournie par la variable IP.
// (HOST n'est pas lu : certains shells, comme zsh, y mettent le nom de la machine.)
// En local, sans cette variable, on écoute sur toutes les interfaces comme avant.
const LISTEN_HOST = process.env.IP;
const onListen = () => console.log(`L'Archive écoute sur http://${LISTEN_HOST || 'localhost'}:${PORT}`);
if (LISTEN_HOST) app.listen(PORT, LISTEN_HOST, onListen);
else app.listen(PORT, onListen);

// Redémarrage après un déploiement : la CI écrit l'identifiant du commit dans .deploy-id.
// Chez alwaysdata, le serveur web n'est pas la machine SSH : la CI ne peut pas arrêter le
// processus elle-même. Il vérifie donc ce fichier toutes les 10 s et s'arrête s'il a changé ;
// alwaysdata relance le site à la requête suivante. Sans ce fichier (en local), rien ne se passe.
const DEPLOY_ID_FILE = path.join(__dirname, '.deploy-id');
const readDeployId = () => { try { return fs.readFileSync(DEPLOY_ID_FILE, 'utf8').trim(); } catch { return null; } };
const startDeployId = readDeployId();
if (startDeployId) {
  setInterval(() => {
    const current = readDeployId();
    if (current && current !== startDeployId) {
      console.log(`Nouveau déploiement (${current}) : arrêt pour redémarrage.`);
      process.exit(0);
    }
  }, 10_000).unref();
}
