// Certificat de restauration d'une salle (design Brandak « Je participe à… » détourné).
// Si le fond Brandak est présent dans /assets/img/brandak/certificat.png il est utilisé, sinon un fond dessiné.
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

async function drawCertificate(room) {
  const canvas = el('canvas', { width: W, height: H, class: 'certificate-canvas', role: 'img', 'aria-label': `Certificat de restauration de la salle ${room.title}` });
  const ctx = canvas.getContext('2d');
  const bg = await loadImage('/assets/img/brandak/certificat.png');
  if (bg) {
    ctx.drawImage(bg, 0, 0, W, H);
  } else {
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
  }
  const logo = await loadImage('/assets/img/logo.svg');
  if (logo) ctx.drawImage(logo, W / 2 - 50, 90, 100, 100);
  const pseudo = getState().pseudo || 'Visiteur anonyme';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd34d';
  ctx.font = '600 30px Georgia, serif';
  ctx.fillText("L'ARCHIVE QUI S'EFFACE · 2046", W / 2, 250);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('Certificat de restauration', W / 2, 350);
  ctx.font = '32px system-ui, sans-serif';
  ctx.fillText('Nous certifions que', W / 2, 440);
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.fillText(pseudo, W / 2, 515);
  ctx.font = '32px system-ui, sans-serif';
  ctx.fillText(`a restauré tous les souvenirs de la salle ${room.title}.`, W / 2, 590);
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillStyle = '#dfe3ff';
  ctx.fillText(`« ${room.subtitle} »`, W / 2, 660);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText('Mémo, gardien de l\'Archive', W / 2, 760);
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
