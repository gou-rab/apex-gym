// ============================================================================
// APEX // Showcase pieces
// - LiveFloorCam: real workout clip for the machine in focus on the 3D stage
// - AnimatedStat: before -> after counter for transformation cards
// - ContactFooter: "Get in touch" block with a floating photo strip and a
//   giant pixel-dissolve wordmark
// ============================================================================
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowUpRight, Clock, Mail, MapPin, Phone, Shield } from 'lucide-react';
import { LazyVideo, SafeImage } from './Media.jsx';
import PixelText from './PixelText.jsx';
import { FOOTER_GALLERY, MACHINE_VIDEOS, SOCIAL_LINKS } from '../data/media.js';
import { GYM } from '../data/gymData.js';
import { useTheme } from '../lib/theme.jsx';

// ---------------------------------------------------------------------------
export function LiveFloorCam({ machineId }) {
  const clip = MACHINE_VIDEOS[machineId] || MACHINE_VIDEOS.default;
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="pointer-events-auto relative w-[170px] overflow-hidden rounded-2xl border border-line bg-black shadow-2xl sm:w-[220px] lg:w-[260px]">
      <LazyVideo key={clip.src} src={clip.src} poster={clip.poster} className="aspect-[3/4] w-full" fallback={<div className="h-full w-full bg-gradient-to-br from-panel to-bg" />} />
      {/* camera overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/50" />
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-2.5 font-mono text-[10px] uppercase text-white">
        <span className="flex items-center gap-1.5 rounded bg-black/50 px-1.5 py-0.5">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" /> Live
        </span>
        <span className="rounded bg-black/50 px-1.5 py-0.5">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
      </div>
      {['left-2 top-9 border-l border-t', 'right-2 top-9 border-r border-t', 'left-2 bottom-12 border-l border-b', 'right-2 bottom-12 border-r border-b'].map((c) => (
        <span key={c} className={`pointer-events-none absolute h-4 w-4 border-volt/80 ${c}`} />
      ))}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 text-white">
        <p className="font-mono text-[10px] uppercase tracking-widest text-volt">Floor cam</p>
        <p className="font-display text-sm font-bold uppercase leading-tight">{clip.label}</p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
const parse = (str) => {
  const s = String(str).trim();
  const time = s.match(/^(\d+):(\d{2})$/);
  if (time) return { n: +time[1] * 60 + +time[2], fmt: (v) => `${Math.floor(v / 60)}:${String(Math.round(v % 60)).padStart(2, '0')}` };
  const m = s.match(/^(-?\d+(?:\.\d+)?)(.*)$/);
  if (!m) return { n: 0, fmt: () => s };
  const suffix = m[2];
  const dec = (m[1].split('.')[1] || '').length;
  return { n: parseFloat(m[1]), fmt: (v) => `${v.toFixed(dec)}${suffix}` };
};

const secondsOf = (s) => {
  const t = String(s).match(/^(\d+):(\d{2})$/);
  if (t) return +t[1] * 60 + +t[2];
  const sec = String(s).match(/^(\d+)\s*s$/);
  return sec ? +sec[1] : null;
};

export function AnimatedStat({ label, before, after }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(before);
  const [pct, setPct] = useState(0);
  const a = parse(after);
  // Time values ("35 s" -> "2:10") are compared in seconds
  const bSec = secondsOf(before);
  const aSec = secondsOf(after);
  const from = bSec !== null && aSec !== null ? bSec : parse(before).n;
  const to = bSec !== null && aSec !== null ? aSec : a.n;
  const up = to >= from;

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let tween;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const o = { v: from, p: 0 };
        tween = gsap.to(o, {
          v: to,
          p: 100,
          duration: 2.4,
          ease: 'power2.inOut',
          onUpdate: () => {
            setDisplay(a.fmt(o.v));
            setPct(o.p);
          },
        });
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      tween?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [before, after]);

  return (
    <div ref={ref} className="rounded-lg bg-bg/60 px-3 py-2.5 backdrop-blur">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="text-mute">{label}</span>
        <span className="font-mono">
          <span className="text-mute">{before}</span>
          <span className="mx-1.5 text-mute">→</span>
          <span className="font-bold text-volt">{display}</span>
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
        <div className={`h-full rounded-full ${up ? 'bg-volt' : 'bg-cyan'}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
export function ContactFooter({ onJoin, onAdmin }) {
  const { theme } = useTheme();
  const strip = [...FOOTER_GALLERY, ...FOOTER_GALLERY]; // duplicated for a seamless loop
  return (
    <footer className="relative z-10 overflow-hidden border-t border-line pt-24" id="contact">
      <div className="mx-auto max-w-4xl px-4 text-center">
        <p className="eyebrow">08 · Visit the lab</p>
        <h2 className="h-section mt-4">Your strongest year starts with one visit</h2>
        <p className="mx-auto mt-4 max-w-xl text-mute">{GYM.address}</p>
        <div className="mt-10 flex flex-col items-center gap-8">
          <button onClick={() => onJoin()} className="group border border-line bg-panel/60 px-8 py-4 font-mono text-sm font-semibold uppercase tracking-[0.2em] text-ink backdrop-blur hover:border-volt hover:text-volt">
            [ Get in touch ]
          </button>
          <nav className="flex flex-wrap justify-center gap-x-8 gap-y-3" aria-label="Social links">
            {SOCIAL_LINKS.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="group flex items-center gap-1 font-mono text-sm uppercase tracking-widest text-mute hover:text-ink">
                {s.label}
                <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
              </a>
            ))}
          </nav>
        </div>
      </div>

      {/* Floating photo strip */}
      <div className="group/strip relative mt-20 overflow-hidden py-6" aria-label="Gym photos">
        <div className="marquee-track flex w-max gap-3 group-hover/strip:[animation-play-state:paused]">
          {strip.map((img, i) => (
            <figure
              key={i}
              className="float-card relative h-56 w-72 shrink-0 overflow-hidden bg-panel sm:h-72 sm:w-96"
              style={{ animationDelay: `${(i % FOOTER_GALLERY.length) * -0.7}s` }}
              aria-hidden={i >= FOOTER_GALLERY.length}
            >
              <SafeImage src={img.src} alt={img.alt} className="h-full w-full object-cover grayscale transition-all duration-700 hover:scale-105 hover:grayscale-0" fallback={<div className="carbon h-full w-full" />} />
            </figure>
          ))}
        </div>
      </div>

      {/* Info row */}
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-12 text-sm sm:grid-cols-3 md:px-6">
        <p className="flex gap-3 text-mute">
          <MapPin className="h-4 w-4 shrink-0 text-volt" /> {GYM.address}
        </p>
        <p className="flex gap-3 text-mute">
          <Clock className="h-4 w-4 shrink-0 text-volt" /> Mon–Sat 5 AM – 11 PM · Sun 7 AM – 4 PM
        </p>
        <div className="space-y-2">
          <a className="flex gap-3 text-mute hover:text-ink" href={`tel:+${GYM.ownerWhatsApp}`}>
            <Phone className="h-4 w-4 shrink-0 text-volt" /> {GYM.phoneDisplay}
          </a>
          <a className="flex gap-3 text-mute hover:text-ink" href={`mailto:${GYM.ownerEmail}`}>
            <Mail className="h-4 w-4 shrink-0 text-volt" /> {GYM.ownerEmail}
          </a>
        </div>
      </div>

      {/* Giant interactive wordmark */}
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <PixelText lines={[[{ t: 'APEX', c: '--ink' }, { t: '//', c: '--volt' }]]} label="APEX" maxFontSize={320} align="center" gap={3} radius={110} themeKey={theme.id} />
        <p className="mt-2 text-center font-mono text-[11px] uppercase tracking-[0.3em] text-mute">Move your cursor over the letters</p>
      </div>

      <div className="mt-10 border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-mute md:px-6">
          <p>© {new Date().getFullYear()} APEX Performance Lab · Photos: Unsplash · Videos: Pexels</p>
          <button onClick={onAdmin} className="flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1 opacity-70 hover:opacity-100">
            <Shield className="h-3 w-3" /> Facility Admin View
          </button>
        </div>
      </div>
    </footer>
  );
}
