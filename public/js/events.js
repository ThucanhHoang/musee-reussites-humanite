// Petit bus d'événements partagé entre les modules.
// Événements : room:enter, artwork:restored, game:lost, game:start, anomaly:found, anomaly:miss, user:idle, room:complete
const bus = new EventTarget();

export function emit(type, detail = {}) {
  bus.dispatchEvent(new CustomEvent(type, { detail }));
}

export function on(type, handler) {
  const fn = (e) => handler(e.detail);
  bus.addEventListener(type, fn);
  return () => bus.removeEventListener(type, fn);
}
