// Chargement des contenus JSON (salles, œuvres, anomalies, répliques).
const cache = new Map();

export async function loadJson(name) {
  if (!cache.has(name)) {
    cache.set(name, fetch(`/content/${name}.json`).then((r) => {
      if (!r.ok) throw new Error(`Contenu ${name} introuvable`);
      return r.json();
    }));
  }
  return cache.get(name);
}

export async function loadMuseum() {
  const [rooms, artworks] = await Promise.all([loadJson('rooms'), loadJson('artworks')]);
  const byRoom = Object.fromEntries(rooms.map((r) => [r.id, artworks.filter((a) => a.room === r.id)]));
  return { rooms, artworks, byRoom, room: (id) => rooms.find((r) => r.id === id), artwork: (id) => artworks.find((a) => a.id === id) };
}

export function decode(b64) {
  try {
    return decodeURIComponent(escape(atob(b64)));
  } catch {
    return '';
  }
}

export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (k === 'dataset') Object.assign(node.dataset, v);
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c != null) node.append(c);
  return node;
}

// Illustration du pack Brandak, avec repli sur notre SVG si le fichier manque.
export function brandakImg(name, fallback, size) {
  const img = el('img', { src: `/assets/img/brandak/${name}.png`, alt: '', width: size, height: size, class: 'brandak-spot' });
  if (fallback) img.addEventListener('error', () => { img.src = fallback; }, { once: true });
  return img;
}

export function toast(message) {
  const t = document.querySelector('[data-toast]');
  if (!t) return;
  t.textContent = message;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 3500);
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
