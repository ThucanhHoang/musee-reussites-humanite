// Certificat de restauration d'une salle (design Brandak « Je participe à… » détourné).
// Si la carte Brandak « Mémo, Gardien de l'Archive » est présente (/assets/img/brandak/certificat.png),
// elle est posée à gauche du texte ; sinon le logo et le texte sont centrés.
import { el } from './content.js';
import { getState } from './state.js';

const W = 1200;
const H = 850;

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// Découpe un texte en lignes qui tiennent dans maxWidth (police déjà réglée sur ctx).
function wrap(ctx, text, maxWidth) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const cur = lines[lines.length - 1];
    const test = cur ? `${cur} ${word}` : word;
    if (cur && ctx.measureText(test).width > maxWidth) lines.push(word);
    else lines[lines.length - 1] = test;
  }
  return lines;
}

async function drawCertificate(room) {
  const canvas = el('canvas', { width: W, height: H, class: 'certificate-canvas', role: 'img', 'aria-label': `Certificat de restauration de la salle ${room.title}` });
  const ctx = canvas.getContext('2d');
  const card = await loadImage('/assets/img/brandak/certificat.png');

  // Fond : la nuit de l'Archive, teintée de la couleur de la salle, et un double cadre doré.
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#0d1020');
  g.addColorStop(1, room.color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#ffd34d';
  ctx.lineWidth = 6;
  ctx.strokeRect(40, 40, W - 80, H - 80);
  ctx.setLineDash([14, 10]);
  ctx.strokeStyle = 'rgba(255,255,255,.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(60, 60, W - 120, H - 120);
  ctx.setLineDash([]);

  // Avec la carte Brandak « Mémo, Gardien de l'Archive » : la carte à gauche, sur un cartel clair,
  // et le texte à droite. Sans elle : le logo et le texte centrés.
  let x = W / 2;
  let maxWidth = W - 200;
  if (card) {
    ctx.fillStyle = '#f9fafd';
    ctx.beginPath();
    ctx.roundRect(90, 90, 536, 670, 24);
    ctx.fill();
    ctx.drawImage(card, 90, 90, 536, 670);
    x = 666;
    maxWidth = W - 90 - x;
    ctx.textAlign = 'left';
  } else {
    const logo = await loadImage('/assets/img/logo.svg');
    if (logo) ctx.drawImage(logo, W / 2 - 50, 90, 100, 100);
    ctx.textAlign = 'center';
  }

  const pseudo = getState().pseudo || 'Visiteur anonyme';
  let y = card ? 150 : 250;
  // Ombre légère : le texte reste lisible sur les salles claires (Société, orange).
  ctx.shadowColor = 'rgba(0, 0, 0, .45)';
  ctx.shadowBlur = 6;
  const line = (text, font, color, height) => {
    ctx.font = font;
    ctx.fillStyle = color;
    for (const l of wrap(ctx, text, maxWidth)) {
      ctx.fillText(l, x, y);
      y += height;
    }
  };
  line("L'ARCHIVE QUI S'EFFACE · 2046", `600 ${card ? 22 : 30}px Georgia, serif`, '#ffd34d', card ? 70 : 100);
  line('Certificat de restauration', `bold ${card ? 50 : 64}px Georgia, serif`, '#fff', card ? 60 : 90);
  if (card) y += 20;
  line('Nous certifions que', '32px system-ui, sans-serif', '#fff', 75);
  line(pseudo, 'bold 50px system-ui, sans-serif', '#fff', 75);
  line(`a restauré tous les souvenirs de la salle ${room.title}.`, '32px system-ui, sans-serif', '#fff', 42);
  y += 28;
  line(`« ${room.subtitle} »`, 'italic 26px Georgia, serif', '#dfe3ff', 36);
  y = H - 90;
  line('Mémo, gardien de l\'Archive', '22px system-ui, sans-serif', '#dfe3ff', 30);
  return canvas;
}

export async function openCertificate(room) {
  const canvas = await drawCertificate(room);
  const download = el('a', { class: 'btn btn-primary', download: `certificat-${room.id}.png`, href: '#' }, 'Télécharger le certificat (PNG)');
  download.addEventListener('click', (e) => {
    download.href = canvas.toDataURL('image/png');
    if (!download.href.startsWith('data:')) e.preventDefault();
  });
  const close = el('button', { type: 'button', class: 'btn' }, 'Fermer');
  const dialog = el('dialog', { class: 'dialog certificate-dialog', 'aria-labelledby': 'cert-title' },
    el('h2', { id: 'cert-title', text: `Salle ${room.title} restaurée !` }),
    canvas,
    el('div', { class: 'dialog-actions' }, download, close));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}
