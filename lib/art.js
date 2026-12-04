'use strict';
// Génère les illustrations des œuvres en SVG (aucune image tierce).

const W = 800;
const H = 600;

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const motifs = {
  helix(c) {
    let d1 = '';
    let d2 = '';
    let rungs = '';
    for (let y = 80; y <= 520; y += 4) {
      const x1 = 400 + Math.sin(y / 40) * 110;
      const x2 = 400 - Math.sin(y / 40) * 110;
      d1 += `${y === 80 ? 'M' : 'L'}${x1.toFixed(1)},${y} `;
      d2 += `${y === 80 ? 'M' : 'L'}${x2.toFixed(1)},${y} `;
      if (y % 28 === 0) rungs += `<line x1="${x1.toFixed(1)}" y1="${y}" x2="${x2.toFixed(1)}" y2="${y}" stroke="#fff" stroke-opacity=".5" stroke-width="6"/>`;
    }
    return `${rungs}<path d="${d1}" stroke="${c}" stroke-width="14" fill="none" stroke-linecap="round"/>
      <path d="${d2}" stroke="#fff" stroke-width="14" fill="none" stroke-linecap="round"/>
      <g transform="translate(560 300) rotate(-20)" stroke="#fff" stroke-width="10" fill="none">
        <circle cx="0" cy="-40" r="26"/><circle cx="0" cy="40" r="26"/>
        <line x1="18" y1="-22" x2="110" y2="30"/><line x1="18" y1="22" x2="110" y2="-30"/></g>`;
  },
  drop(c) {
    let wave = 'M330,330 ';
    for (let x = 330; x <= 470; x += 5) wave += `L${x},${(330 + Math.sin(x / 12) * 22).toFixed(1)} `;
    return `<path d="M400,90 C470,200 540,280 540,360 A140,140 0 0 1 260,360 C260,280 330,200 400,90 Z" fill="${c}" fill-opacity=".85" stroke="#fff" stroke-width="8"/>
      <path d="${wave}" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  },
  fold(c) {
    let d = 'M180,300 ';
    for (let t = 0; t <= 12; t += 0.05) {
      const x = 180 + t * 37 + Math.cos(t * 3) * 40;
      const y = 300 + Math.sin(t * 3) * 120 * Math.cos(t / 4);
      d += `L${x.toFixed(1)},${y.toFixed(1)} `;
    }
    return `<path d="${d}" stroke="${c}" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" stroke="#fff" stroke-width="6" fill="none" stroke-opacity=".7"/>`;
  },
  shield(c) {
    return `<path d="M400,90 L560,150 C560,340 490,460 400,520 C310,460 240,340 240,150 Z" fill="${c}" stroke="#fff" stroke-width="10"/>
      <rect x="375" y="220" width="50" height="160" fill="#fff"/><rect x="320" y="275" width="160" height="50" fill="#fff"/>`;
  },
  globe(c) {
    return `<circle cx="400" cy="300" r="170" fill="${c}" stroke="#fff" stroke-width="8"/>
      <ellipse cx="400" cy="300" rx="70" ry="170" fill="none" stroke="#fff" stroke-width="5" stroke-opacity=".7"/>
      <line x1="230" y1="300" x2="570" y2="300" stroke="#fff" stroke-width="5" stroke-opacity=".7"/>
      <path d="M260,200 Q400,160 540,200 M260,400 Q400,440 540,400" stroke="#fff" stroke-width="5" fill="none" stroke-opacity=".7"/>
      <g fill="#fff"><circle cx="200" cy="470" r="28"/><circle cx="600" cy="470" r="28"/><rect x="215" y="455" width="370" height="30" rx="15"/></g>`;
  },
  sun(c) {
    let rays = '';
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      rays += `<line x1="${(400 + Math.cos(a) * 110).toFixed(1)}" y1="${(220 + Math.sin(a) * 110).toFixed(1)}" x2="${(400 + Math.cos(a) * 160).toFixed(1)}" y2="${(220 + Math.sin(a) * 160).toFixed(1)}" stroke="#ffd34d" stroke-width="12" stroke-linecap="round"/>`;
    }
    let panels = '';
    for (let i = 0; i < 4; i++) panels += `<polygon points="${130 + i * 140},520 ${230 + i * 140},520 ${250 + i * 140},440 ${150 + i * 140},440" fill="${c}" stroke="#fff" stroke-width="5"/>`;
    return `${rays}<circle cx="400" cy="220" r="90" fill="#ffd34d"/>${panels}`;
  },
  blocks(c) {
    let b = '';
    const rows = [[250, 420], [330, 420], [410, 420], [290, 340], [370, 340], [330, 260]];
    rows.forEach(([x, y]) => { b += `<rect x="${x}" y="${y}" width="76" height="76" rx="6" fill="#9aa3ad" stroke="#fff" stroke-width="5"/>`; });
    let bubbles = '';
    [[360, 200, 20], [420, 150, 14], [390, 100, 10], [450, 210, 12]].forEach(([x, y, r]) => { bubbles += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#fff" stroke-width="4"/>`; });
    return b + bubbles;
  },
  tree(c) {
    let t = '';
    for (let i = 0; i < 6; i++) {
      const x = 130 + i * 108;
      t += `<rect x="${x - 8}" y="380" width="16" height="90" fill="#7a5233"/><circle cx="${x}" cy="350" r="62" fill="${c}" stroke="#fff" stroke-width="5"/>`;
    }
    return `<rect x="80" y="470" width="640" height="16" rx="8" fill="#fff" fill-opacity=".6"/>${t}`;
  },
  wave(c) {
    let w = '';
    for (let r = 60; r <= 260; r += 40) w += `<circle cx="400" cy="300" r="${r}" fill="none" stroke="${c}" stroke-width="8" stroke-opacity="${(1.2 - r / 300).toFixed(2)}"/>`;
    return `${w}<circle cx="370" cy="300" r="22" fill="#fff"/><circle cx="430" cy="300" r="22" fill="#fff"/>`;
  },
  ring() {
    // Anneau de lumière autour de l'ombre.
    return `<rect x="250" y="150" width="300" height="300" rx="70" fill="none" stroke="#ffb347" stroke-width="46"/>
      <rect x="250" y="150" width="300" height="300" rx="70" fill="none" stroke="#ffe0a3" stroke-width="12"/>
      <rect x="296" y="196" width="208" height="208" rx="44" fill="#000"/>`;
  },
  rocket(c) {
    return `<path d="M400,90 C440,140 450,220 450,330 L350,330 C350,220 360,140 400,90 Z" fill="#fff"/>
      <circle cx="400" cy="210" r="22" fill="${c}"/>
      <path d="M350,280 L300,360 L350,340 Z M450,280 L500,360 L450,340 Z" fill="${c}"/>
      <path d="M370,335 L400,400 L430,335 Z" fill="#ffb347"/>
      <rect x="250" y="470" width="300" height="24" rx="6" fill="#fff" fill-opacity=".7"/>
      <line x1="300" y1="470" x2="270" y2="420" stroke="#fff" stroke-width="6"/><line x1="500" y1="470" x2="530" y2="420" stroke="#fff" stroke-width="6"/>`;
  },
  moon(c) {
    return `<circle cx="400" cy="300" r="190" fill="#e8e6df"/>
      <circle cx="320" cy="230" r="30" fill="#cfccc2"/><circle cx="470" cy="360" r="45" fill="#cfccc2"/><circle cx="360" cy="390" r="20" fill="#cfccc2"/>
      <path d="M420,150 A60,60 0 0 1 540,150 Z" fill="${c}" stroke="#fff" stroke-width="5"/>
      <circle cx="480" cy="130" r="6" fill="#ffd34d"/>`;
  },
  eye(c) {
    return `<rect x="290" y="80" width="220" height="440" rx="34" fill="#1d2233" stroke="#fff" stroke-width="10"/>
      <path d="M320,300 Q400,200 480,300 Q400,400 320,300 Z" fill="#fff"/>
      <circle cx="400" cy="300" r="40" fill="${c}"/><circle cx="400" cy="300" r="16" fill="#111"/>`;
  },
  chip(c) {
    let pins = '';
    for (let i = 0; i < 10; i++) pins += `<rect x="${210 + i * 40}" y="140" width="12" height="30" fill="#ffd34d"/>`;
    return `<rect x="180" y="160" width="440" height="290" rx="20" fill="#2e8b57" stroke="#fff" stroke-width="8"/>${pins}
      <rect x="350" y="250" width="110" height="110" fill="#222" stroke="${c}" stroke-width="6"/>
      <rect x="220" y="370" width="70" height="50" fill="#ccc"/><rect x="510" y="200" width="80" height="60" fill="#ccc"/>`;
  },
  gear(c) {
    let teeth = '';
    for (let i = 0; i < 8; i++) teeth += `<rect x="380" y="140" width="40" height="60" fill="${c}" transform="rotate(${i * 45} 400 300)"/>`;
    return `${teeth}<circle cx="400" cy="300" r="130" fill="${c}" stroke="#fff" stroke-width="6"/><circle cx="400" cy="300" r="50" fill="#1d2233"/>
      <rect x="200" y="420" width="400" height="30" rx="15" fill="#fff" transform="rotate(-30 400 435)"/>`;
  },
  hands(c) {
    const hand = (x, flip) => `<g transform="translate(${x} 330) scale(${flip} 1)"><rect x="-50" y="-10" width="100" height="130" rx="40" fill="#fff"/>
      ${[0, 1, 2, 3].map((i) => `<rect x="${-48 + i * 26}" y="-110" width="22" height="110" rx="11" fill="#fff"/>`).join('')}
      <rect x="45" y="-20" width="70" height="24" rx="12" fill="#fff" transform="rotate(-40 45 -10)"/></g>`;
    return `${hand(300, 1)}${hand(500, -1)}
      <g fill="${c}" stroke="#fff" stroke-width="5"><rect x="160" y="90" width="120" height="70" rx="20"/><rect x="520" y="90" width="120" height="70" rx="20"/></g>`;
  },
  leaf(c) {
    return `<path d="M200,450 C200,200 400,110 620,140 C620,360 460,470 200,450 Z" fill="${c}" stroke="#fff" stroke-width="8"/>
      <path d="M220,440 L560,170 M330,350 L330,260 M330,260 L380,260 M430,270 L430,200 M430,270 L500,270 M300,380 L420,380" stroke="#fff" stroke-width="7" fill="none"/>
      <g fill="#fff"><circle cx="380" cy="260" r="10"/><circle cx="430" cy="200" r="10"/><circle cx="500" cy="270" r="10"/><circle cx="420" cy="380" r="10"/></g>`;
  },
  umbrella(c) {
    let drops = '';
    [[200, 120], [300, 70], [520, 90], [610, 140], [420, 50]].forEach(([x, y]) => { drops += `<path d="M${x},${y} q8,18 0,24 q-8,-6 0,-24 Z" fill="#9fd3ff"/>`; });
    return `${drops}<path d="M180,300 A220,170 0 0 1 620,300 Z" fill="${c}" stroke="#fff" stroke-width="8"/>
      <path d="M400,300 L400,480 Q400,520 360,510" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path d="M470,380 L440,440 L470,440 L445,500" stroke="#ffd34d" stroke-width="10" fill="none" stroke-linejoin="round"/>`;
  },
  fridge(c) {
    return `<rect x="260" y="80" width="200" height="440" rx="18" fill="#eef2f7" stroke="#fff" stroke-width="6"/>
      <line x1="260" y1="230" x2="460" y2="230" stroke="#b8c2cc" stroke-width="6"/>
      <rect x="430" y="140" width="10" height="60" rx="5" fill="#9aa3ad"/><rect x="430" y="270" width="10" height="80" rx="5" fill="#9aa3ad"/>
      <rect x="480" y="150" width="210" height="150" rx="24" fill="${c}" stroke="#fff" stroke-width="6"/>
      <path d="M520,200 L650,200 M520,235 L630,235 M520,270 L600,270" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`;
  },
  sock(c) {
    const sock = (x, rot) => `<g transform="translate(${x} 160) rotate(${rot})"><path d="M0,0 L80,0 L80,220 Q80,280 20,290 L-60,290 Q-100,280 -90,240 Q-80,210 -30,210 L0,210 Z" fill="${c}" stroke="#fff" stroke-width="8"/>
      <rect x="0" y="0" width="80" height="40" fill="#fff" fill-opacity=".6"/></g>`;
    return `${sock(300, -8)}${sock(470, 8)}<path d="M385,300 a24,24 0 0 1 48,0" stroke="#e33" stroke-width="18" fill="none"/>`;
  }
};

function artworkSvg(artwork, room) {
  const color = room ? room.color : '#6b7cff';
  const draw = motifs[artwork.motif] || motifs.globe;
  let stars = '';
  for (let i = 0; i < 40; i++) {
    const x = (i * 197) % W;
    const y = (i * 131) % H;
    stars += `<circle cx="${x}" cy="${y}" r="${1 + (i % 3)}" fill="#fff" fill-opacity=".25"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(artwork.alt)}">
  <defs><radialGradient id="bg" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="${color}" stop-opacity=".55"/><stop offset="1" stop-color="#0d1020"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>${stars}
  ${draw(color)}
</svg>`;
}

// Coupe le titre en 2 lignes au plus (environ 26 caractères par ligne à 68 px),
// pour qu'un titre long ne déborde pas de l'image de partage.
function wrapTitle(title, max = 26) {
  const lines = [''];
  for (const word of title.split(' ')) {
    const cur = lines[lines.length - 1];
    if (!cur || (cur + ' ' + word).length <= max) lines[lines.length - 1] = cur ? `${cur} ${word}` : word;
    else lines.push(word);
  }
  if (lines.length > 2) lines.splice(1, lines.length - 1, lines.slice(1).join(' '));
  if (lines[1] && lines[1].length > max) lines[1] = lines[1].slice(0, max - 1).trimEnd() + '…';
  return lines;
}

function ogSvg({ title, subtitle, color }) {
  const lines = wrapTitle(title);
  const two = lines.length > 1;
  const t = lines.map((l, i) => `<tspan x="90" dy="${i ? 82 : 0}">${esc(l)}</tspan>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d1020"/><stop offset="1" stop-color="${color || '#6b7cff'}"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <rect x="40" y="40" width="1120" height="550" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-dasharray="14 10"/>
  <text x="90" y="150" font-family="Georgia, serif" font-size="34" fill="#ffd34d" letter-spacing="4">L'ARCHIVE QUI S'EFFACE · 2046</text>
  <text x="90" y="${two ? 265 : 320}" font-family="Georgia, serif" font-size="68" font-weight="bold" fill="#fff">${t}</text>
  <text x="90" y="${two ? 430 : 400}" font-family="Arial, sans-serif" font-size="34" fill="#dfe3ff">${esc(subtitle || '')}</text>
  <text x="90" y="530" font-family="Arial, sans-serif" font-size="28" fill="#fff" fill-opacity=".8">Restaurez les réussites de l'Humanité 2006-2046</text>
</svg>`;
}

module.exports = { artworkSvg, ogSvg, esc };
