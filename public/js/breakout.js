// Moteur de casse-briques sur <canvas>, posé par-dessus une image.
// Chaque brique cassée efface sa zone du canvas et révèle ce qu'il y a dessous.
import { prefersReducedMotion } from './content.js';

const W = 800;
const H = 600;

export function artworkBricks() {
  const cols = 10;
  const rows = 9;
  const bw = W / cols;
  const bh = 450 / rows;
  const bricks = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) bricks.push({ id: r * cols + c, x: c * bw, y: r * bh, w: bw, h: bh });
  return bricks;
}

export function labelBricks(items) {
  const cols = 3;
  const gap = 10;
  const bw = (W - gap * (cols + 1)) / cols;
  const bh = 70;
  return items.map((item, i) => ({
    id: i,
    x: gap + (i % cols) * (bw + gap),
    y: 20 + Math.floor(i / cols) * (bh + gap),
    w: bw,
    h: bh,
    label: item.phrase,
    data: item
  }));
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export function createBreakout({ canvas, bricks, mode = 'artwork', slow = false, lives = 3, broken = new Set(), preview = false, onBreak, onWin, onLose, onLifeLost, onStall }) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);

  const reduced = prefersReducedMotion();
  const speedFactor = (slow ? 0.65 : 1) * (reduced ? 0.75 : 1);
  const paddle = { w: 130, h: 14, x: W / 2 - 65, y: H - 40 };
  const ball = { r: 9, x: W / 2, y: paddle.y - 10, vx: 0, vy: 0, stuck: true };
  const keys = { left: false, right: false };
  const particles = [];
  let shake = 0;
  let livesLeft = lives;
  let running = false;
  let finished = false;
  let raf = 0;
  let last = 0;
  // Temps de jeu écoulé depuis la dernière brique cassée (pour les conseils de Mémo).
  const STALL_MS = 20000;
  let sinceBreak = 0;

  const alive = () => bricks.filter((b) => !broken.has(b.id));

  function launch() {
    if (!ball.stuck || finished) return;
    ball.stuck = false;
    const speed = 7 * speedFactor;
    const angle = (-Math.PI / 2) + (Math.random() - 0.5) * 0.8;
    ball.vx = Math.cos(angle) * speed;
    ball.vy = Math.sin(angle) * speed;
  }

  function resetBall() {
    ball.stuck = true;
    ball.vx = 0;
    ball.vy = 0;
  }

  function breakBrick(b) {
    broken.add(b.id);
    sinceBreak = 0;
    if (!reduced) {
      shake = 5;
      for (let i = 0; i < 10; i++) particles.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, life: 30 });
    }
    onBreak?.(b);
    if (alive().length === 0) {
      finished = true;
      stop();
      draw();
      onWin?.();
    }
  }

  function step(dt) {
    const move = 9 * dt;
    if (keys.left) paddle.x -= move;
    if (keys.right) paddle.x += move;
    paddle.x = Math.max(0, Math.min(W - paddle.w, paddle.x));

    if (ball.stuck) {
      ball.x = paddle.x + paddle.w / 2;
      ball.y = paddle.y - ball.r - 1;
      return;
    }

    sinceBreak += dt * 16.67;
    if (sinceBreak >= STALL_MS) {
      sinceBreak = 0;
      onStall?.();
    }

    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx); }
    if (ball.x > W - ball.r) { ball.x = W - ball.r; ball.vx = -Math.abs(ball.vx); }
    if (ball.y < ball.r) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); }

    // Raquette : l'angle de rebond dépend du point d'impact.
    if (ball.vy > 0 && ball.y + ball.r >= paddle.y && ball.y + ball.r <= paddle.y + paddle.h + 8 && ball.x >= paddle.x - ball.r && ball.x <= paddle.x + paddle.w + ball.r) {
      const hit = (ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
      const speed = Math.hypot(ball.vx, ball.vy);
      const angle = -Math.PI / 2 + hit * 1.05;
      ball.vx = Math.cos(angle) * speed;
      ball.vy = Math.sin(angle) * speed;
      ball.y = paddle.y - ball.r - 1;
    }

    // Briques : on ne traite qu'une collision par pas.
    for (const b of bricks) {
      if (broken.has(b.id)) continue;
      const nx = Math.max(b.x, Math.min(ball.x, b.x + b.w));
      const ny = Math.max(b.y, Math.min(ball.y, b.y + b.h));
      const dx = ball.x - nx;
      const dy = ball.y - ny;
      if (dx * dx + dy * dy <= ball.r * ball.r) {
        const overlapX = Math.min(ball.x + ball.r - b.x, b.x + b.w - (ball.x - ball.r));
        const overlapY = Math.min(ball.y + ball.r - b.y, b.y + b.h - (ball.y - ball.r));
        if (overlapX < overlapY) ball.vx = -ball.vx; else ball.vy = -ball.vy;
        breakBrick(b);
        break;
      }
    }

    if (ball.y - ball.r > H) {
      livesLeft -= 1;
      if (livesLeft <= 0) {
        finished = true;
        stop();
        draw();
        onLose?.();
      } else {
        onLifeLost?.(livesLeft);
        resetBall();
      }
    }

    for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
    for (let i = particles.length - 1; i >= 0; i--) if (particles[i].life <= 0) particles.splice(i, 1);
    if (shake > 0) shake = Math.max(0, shake - 0.5 * dt);
  }

  function drawBrick(b) {
    if (mode === 'label') {
      ctx.fillStyle = '#3a2a35';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = '#ff9b8f';
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
      ctx.fillStyle = '#fff';
      ctx.font = '600 17px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lines = wrapText(ctx, b.label, b.w - 16);
      lines.forEach((l, i) => ctx.fillText(l, b.x + b.w / 2, b.y + b.h / 2 + (i - (lines.length - 1) / 2) * 20));
      return;
    }
    // Brique du « mur d'oubli » : pierre grise brumeuse.
    const shade = 70 + ((b.id * 37) % 25);
    ctx.fillStyle = `rgb(${shade}, ${shade + 6}, ${shade + 22})`;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = 'rgba(13,16,32,.9)';
    ctx.lineWidth = 3;
    ctx.strokeRect(b.x + 1.5, b.y + 1.5, b.w - 3, b.h - 3);
    ctx.strokeStyle = 'rgba(255,255,255,.12)';
    ctx.beginPath();
    ctx.moveTo(b.x + 8, b.y + 8);
    ctx.lineTo(b.x + b.w * 0.5, b.y + b.h * 0.6);
    ctx.stroke();
  }

  function draw() {
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    for (const b of bricks) if (!broken.has(b.id)) drawBrick(b);
    if (mode === 'artwork') {
      ctx.fillStyle = 'rgba(13,16,32,.82)';
      ctx.fillRect(0, 450, W, H - 450);
    }
    for (const p of particles) {
      ctx.fillStyle = `rgba(255,211,77,${Math.max(0, p.life / 30)})`;
      ctx.fillRect(p.x, p.y, 4, 4);
    }
    if (preview) {
      ctx.restore();
      return;
    }
    ctx.fillStyle = '#ffd34d';
    ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(`Balles : ${'●'.repeat(livesLeft)}`, 14, H - 10);
    if (ball.stuck && !finished) {
      ctx.textAlign = 'center';
      ctx.fillText('Espace, Entrée ou toucher pour lancer', W / 2, H - 70);
    }
    ctx.restore();
  }

  function loop(t) {
    const dt = last ? Math.min(2.5, (t - last) / 16.67) : 1;
    last = t;
    step(dt);
    if (!running) return;
    draw();
    raf = requestAnimationFrame(loop);
  }

  function start() {
    if (running || finished) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  // Contrôles : souris / toucher.
  function pointerX(e) {
    const rect = canvas.getBoundingClientRect();
    return ((e.clientX - rect.left) / rect.width) * W;
  }
  const onPointerMove = (e) => { paddle.x = pointerX(e) - paddle.w / 2; };
  const onPointerDown = (e) => { onPointerMove(e); launch(); };
  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') { keys.left = true; e.preventDefault(); }
    else if (e.key === 'ArrowRight') { keys.right = true; e.preventDefault(); }
    else if (e.key === ' ' || e.key === 'Enter') { launch(); e.preventDefault(); }
  };
  const onKeyUp = (e) => {
    if (e.key === 'ArrowLeft') keys.left = false;
    if (e.key === 'ArrowRight') keys.right = false;
  };
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('keydown', onKeyDown);
  canvas.addEventListener('keyup', onKeyUp);

  function destroy() {
    stop();
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('keydown', onKeyDown);
    canvas.removeEventListener('keyup', onKeyUp);
  }

  draw();
  return { start, stop, draw, destroy, launch, broken, get remaining() { return alive().length; } };
}

// Dessin statique du mur d'oubli (avant la partie).
export function drawStaticWall(canvas, broken = new Set()) {
  const engine = createBreakout({ canvas, bricks: artworkBricks(), broken, preview: true });
  engine.destroy();
}
