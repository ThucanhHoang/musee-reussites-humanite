// Boutons de partage : simples liens, aucune requête vers un réseau avant le clic.
import { el, toast } from './content.js';

const ICONS = {
  mastodon: '/assets/img/icons/mastodon.svg',
  bluesky: '/assets/img/icons/bluesky.svg',
  linkedin: '/assets/img/icons/linkedin.svg',
  link: '/assets/img/icons/link.svg'
};

export function shareBar({ url, title }) {
  const text = `${title} — à restaurer dans L'Archive qui s'efface`;
  const enc = encodeURIComponent;
  const links = [
    { id: 'mastodon', label: 'Mastodon', href: `https://toot.kytta.dev/?text=${enc(`${text} ${url}`)}` },
    { id: 'bluesky', label: 'Bluesky', href: `https://bsky.app/intent/compose?text=${enc(`${text} ${url}`)}` },
    { id: 'linkedin', label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` }
  ];
  const copy = el('button', {
    type: 'button',
    class: 'share-btn',
    onclick: async () => {
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        const ta = el('textarea', { class: 'sr-only' });
        ta.value = url;
        document.body.append(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      toast('Lien copié');
    }
  }, el('img', { src: ICONS.link, alt: '', width: 20, height: 20 }), 'Copier le lien');

  return el('div', { class: 'share-bar', role: 'group', 'aria-label': 'Partager' },
    el('span', { class: 'share-title', text: 'Partager :' }),
    ...links.map((l) => el('a', { class: 'share-btn', href: l.href, target: '_blank', rel: 'noopener noreferrer' },
      el('img', { src: ICONS[l.id], alt: '', width: 20, height: 20 }), l.label,
      el('span', { class: 'sr-only', text: ' (nouvel onglet)' }))),
    copy);
}
