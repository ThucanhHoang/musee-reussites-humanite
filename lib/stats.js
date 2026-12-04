'use strict';
// Mesure d'audience maison, sans cookie et sans donnée personnelle.
// On ne conserve que : jour, chemin de la page, domaine référent. Jamais d'IP ni d'identifiant.

const fs = require('fs');
const path = require('path');

const BOT_RE = /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|curl|wget|python|httpclient|headless|lighthouse|monitor/i;
const RETENTION_DAYS = 395; // 13 mois

function createStats(file) {
  let data = { days: {} };
  try {
    data = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!data.days) data = { days: {} };
  } catch {
    /* premier démarrage */
  }

  let timer = null;
  function save() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFile(file, JSON.stringify(data), () => {});
    }, 500);
  }

  function purge(today) {
    const limit = new Date(today);
    limit.setDate(limit.getDate() - RETENTION_DAYS);
    const cut = limit.toISOString().slice(0, 10);
    for (const day of Object.keys(data.days)) if (day < cut) delete data.days[day];
  }

  function referrerDomain(ref, ownHost) {
    if (!ref) return '(direct)';
    try {
      const host = new URL(ref).hostname;
      return host === ownHost ? '(interne)' : host;
    } catch {
      return '(inconnu)';
    }
  }

  function record(req, pagePath) {
    const ua = req.get('user-agent') || '';
    if (!ua || BOT_RE.test(ua)) return false;
    // Préchargement simple d'un lien : pas une visite. En revanche, quand on tape une adresse,
    // Chrome et Edge « pré-affichent » souvent la page (Sec-Purpose: prefetch;prerender) puis
    // l'affichent sans nouvelle requête : cette requête-là est la visite, on la compte.
    const purpose = (req.get('sec-purpose') || req.get('purpose') || '').toLowerCase();
    if (purpose && !purpose.includes('prerender')) return false;
    const day = new Date().toISOString().slice(0, 10);
    purge(day);
    const d = (data.days[day] ||= { pages: {}, referrers: {} });
    d.pages[pagePath] = (d.pages[pagePath] || 0) + 1;
    const refDomain = referrerDomain(req.get('referer'), req.hostname);
    d.referrers[refDomain] = (d.referrers[refDomain] || 0) + 1;
    save();
    return true;
  }

  function snapshot() {
    return JSON.parse(JSON.stringify(data));
  }

  return { record, snapshot };
}

module.exports = { createStats };
