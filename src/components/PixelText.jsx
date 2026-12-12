// ============================================================================
// APEX // Pixel-dissolve text
// Text is rasterised into small square "pixels". Around the pointer the pixels
// scatter like dust, then spring back into the letters when it moves away.
// Accessible: the real text is kept for screen readers (pass it as `label`).
// ============================================================================
import { useEffect, useRef } from 'react';

const cssColor = (name) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v ? `rgb(${v.split(' ').join(',')})` : '#fff';
};

/**
 * lines: [[{ t: 'TRAIN WITH', c: '--ink' }], [{ t: 'DATA', c: '--volt' }, { t: '.', c: '--ink' }]]
 */
export default function PixelText({
  lines,
  label,
  maxFontSize = 120,
  lineHeight = 0.92,
  fontFamily = '"Chakra Petch", ui-sans-serif, system-ui, sans-serif',
  fontWeight = 700,
  gap = 3,
  radius = 80,
  align = 'left',
  themeKey = '',
  className = '',
}) {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const dot = useRef(null);

  useEffect(() => {
    const el = wrap.current;
    const cv = canvas.current;
    if (!el || !cv) return undefined;
    const ctx = cv.getContext('2d');
    if (!ctx) return undefined;

    let particles = []; // { x, y, ox, oy, vx, vy, c }
    let colorGroups = []; // indices grouped by colour for fast drawing
    let W = 0;
    let H = 0;
    let dpr = 1;
    let pointer = { x: -9999, y: -9999, active: false };
    let raf = 0;
    let running = false;
    let visible = true;
    let cell = gap;

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = el.clientWidth;
      // Fit the widest line to the container width
      const probe = document.createElement('canvas').getContext('2d');
      probe.font = `${fontWeight} 100px ${fontFamily}`;
      const widest = Math.max(...lines.map((ln) => ln.reduce((w, s) => w + probe.measureText(s.t).width, 0)));
      const fontSize = Math.min(maxFontSize, (W / widest) * 100 * 0.98);
      const lh = fontSize * lineHeight;
      H = Math.ceil(lh * lines.length + fontSize * 0.15);
      cell = Math.max(2, Math.round(gap * (fontSize / 100) + 1));

      cv.width = W * dpr;
      cv.height = H * dpr;
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;

      // Rasterise once into an offscreen canvas, then sample
      const off = document.createElement('canvas');
      off.width = W;
      off.height = H;
      const o = off.getContext('2d', { willReadFrequently: true });
      o.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
      o.textBaseline = 'alphabetic';
      lines.forEach((ln, i) => {
        const lineW = ln.reduce((w, s) => w + o.measureText(s.t).width, 0);
        let x = align === 'center' ? (W - lineW) / 2 : 0;
        const y = lh * (i + 1) - fontSize * 0.12;
        ln.forEach((seg) => {
          o.fillStyle = cssColor(seg.c);
          o.fillText(seg.t, x, y);
          x += o.measureText(seg.t).width;
        });
      });
      const data = o.getImageData(0, 0, W, H).data;
      particles = [];
      const groups = new Map();
      for (let y = 0; y < H; y += cell) {
        for (let x = 0; x < W; x += cell) {
          const i = (y * W + x) * 4;
          if (data[i + 3] > 128) {
            const c = `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`;
            const idx = particles.length;
            particles.push({ x, y, ox: x, oy: y, vx: 0, vy: 0 });
            if (!groups.has(c)) groups.set(c, []);
            groups.get(c).push(idx);
          }
        }
      }
      colorGroups = [...groups.entries()];
      draw();
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const s = cell + 0.35; // slight overlap = solid letters at rest
      for (const [c, idxs] of colorGroups) {
        ctx.fillStyle = c;
        for (const i of idxs) {
          const p = particles[i];
          ctx.fillRect(p.x, p.y, s, s);
        }
      }
    };

    const step = () => {
      let moving = false;
      const r2 = radius * radius;
      for (const p of particles) {
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < r2) {
            const d = Math.sqrt(d2) || 1;
            const f = (1 - d / radius) * 6;
            p.vx += (dx / d) * f + (Math.random() - 0.5) * 2.5;
            p.vy += (dy / d) * f + (Math.random() - 0.5) * 2.5;
          }
        }
        // spring home + damping
        p.vx += (p.ox - p.x) * 0.06;
        p.vy += (p.oy - p.y) * 0.06;
        p.vx *= 0.82;
        p.vy *= 0.82;
        p.x += p.vx;
        p.y += p.vy;
        if (Math.abs(p.vx) > 0.05 || Math.abs(p.vy) > 0.05 || Math.abs(p.x - p.ox) > 0.3 || Math.abs(p.y - p.oy) > 0.3) moving = true;
        else {
          p.x = p.ox;
          p.y = p.oy;
        }
      }
      draw();
      if ((moving || pointer.active) && visible) raf = requestAnimationFrame(step);
      else running = false;
    };

    const kick = () => {
      if (!running && visible) {
        running = true;
        raf = requestAnimationFrame(step);
      }
    };

    const onMove = (e) => {
      const rect = cv.getBoundingClientRect();
      pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
      if (dot.current) {
        dot.current.style.opacity = '1';
        dot.current.style.transform = `translate(${pointer.x - 7}px, ${pointer.y - 7}px)`;
      }
      kick();
    };
    const onLeave = () => {
      pointer.active = false;
      if (dot.current) dot.current.style.opacity = '0';
      kick();
    };

    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerdown', onMove);
    cv.addEventListener('pointerleave', onLeave);
    cv.addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && onLeave());

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) kick();
    });
    io.observe(el);

    let resizeT;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeT);
      resizeT = setTimeout(build, 120);
    });
    ro.observe(el);

    // Wait for the display font so letters are sampled in the right shape
    const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    // Defer one tick so the theme's CSS variables are applied before sampling colours
    const first = setTimeout(build, 30);
    ready.then(() => setTimeout(build, 30)).catch(() => {});

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resizeT);
      clearTimeout(first);
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerdown', onMove);
      cv.removeEventListener('pointerleave', onLeave);
    };
    // themeKey forces a rebuild when theme colours change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [themeKey, maxFontSize, gap, radius, align, JSON.stringify(lines)]);

  return (
    <div ref={wrap} className={`relative w-full ${className}`}>
      {label && <span className="sr-only">{label}</span>}
      <canvas ref={canvas} aria-hidden="true" className="block touch-pan-y" />
      <span
        ref={dot}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-3.5 w-3.5 rounded-full bg-cyan opacity-0 shadow-[0_0_20px_rgb(var(--cyan))] transition-opacity duration-200"
      />
    </div>
  );
}
