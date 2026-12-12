// ============================================================================
// APEX // AI-Powered Fitness & Biomechanics Lab — main layout
// ============================================================================
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Activity,
  ArrowRight,
  Award,
  BadgeCheck,
  CalendarCheck,
  Check,
  ChevronDown,
  Clock,
  Dumbbell,
  HeartPulse,
  Mail,
  MapPin,
  Menu,
  MessageSquareWarning,
  Phone,
  Shield,
  Sparkles,
  Stethoscope,
  Target,
  X,
  Zap,
} from 'lucide-react';
import FacilityStatus from './components/FacilityStatus.jsx';
import EquipmentPreview from './components/EquipmentPreview.jsx';
import DietWorkoutMatrix from './components/DietWorkoutMatrix.jsx';
import PixelText from './components/PixelText.jsx';
import { MediaBackground, SafeImage } from './components/Media.jsx';
import { AnimatedStat, ContactFooter, LiveFloorCam } from './components/Showcase.jsx';
import { EQUIPMENT_PHOTOS, SECTION_MEDIA } from './data/media.js';
import { AdminDrawer, AdvisoryForm, ComplaintPortal, EquipmentRequestForm, MembershipModal } from './components/FormsAndAdmin.jsx';
import { CLASS_SCHEDULE, DAYS_SHORT, EQUIPMENT, GUIDES, GYM, MUSCLE_GROUPS, PRICING, TRAINERS, TRANSFORMATIONS } from './data/gymData.js';
import { getReservations, subscribe, toggleReservation } from './lib/storage.js';
import { THEMES, useTheme } from './lib/theme.jsx';

const SceneCanvas = lazy(() => import('./components/SceneCanvas.jsx'));

gsap.registerPlugin(ScrollTrigger);

const NAV = [
  ['Stage', '#stage'],
  ['Equipment', '#equipment'],
  ['Classes', '#classes'],
  ['Coaches', '#coaches'],
  ['Planner', '#planner'],
  ['Pricing', '#pricing'],
  ['Support', '#support'],
  ['Contact', '#contact'],
];

// ---------------------------------------------------------------------------
function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

function SectionHead({ eyebrow, title, children }) {
  return (
    <div className="mb-10 max-w-3xl" data-reveal>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="h-section mt-3">{title}</h2>
      {children && <p className="mt-4 text-base text-mute md:text-lg">{children}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
function Navbar({ onJoin }) {
  const { theme, setThemeId } = useTheme();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const ThemeSwitch = ({ compact }) => (
    <div className={`flex rounded-lg border border-line bg-bg/60 p-0.5 ${compact ? 'w-full' : ''}`} role="radiogroup" aria-label="Theme">
      {Object.values(THEMES).map((t) => (
        <button
          key={t.id}
          role="radio"
          aria-checked={theme.id === t.id}
          onClick={() => setThemeId(t.id)}
          title={t.label}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold ${theme.id === t.id ? 'bg-volt text-black' : 'text-mute hover:text-ink'}`}
        >
          <span className="h-2.5 w-2.5 rounded-full border border-black/20" style={{ background: t.scene.accent }} />
          <span className={compact ? '' : 'hidden 2xl:inline'}>{t.label}</span>
        </button>
      ))}
    </div>
  );

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b ${scrolled ? 'border-line bg-bg/85 backdrop-blur-md' : 'border-transparent'}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        <a href="#top" className="flex shrink-0 items-center gap-2.5">
          <svg viewBox="0 0 64 64" className="h-8 w-8">
            <rect width="64" height="64" rx="14" fill="rgb(var(--panel))" stroke="rgb(var(--line))" />
            <path d="M14 48 32 14l18 34h-9l-9-18-9 18z" fill="rgb(var(--volt))" />
            <rect x="24" y="40" width="16" height="4" rx="2" fill="rgb(var(--cyan))" />
          </svg>
          <span className="font-display text-xl font-bold tracking-wider">
            APEX<span className="text-volt"> //</span>
          </span>
        </a>
        <nav className="hidden items-center gap-4 whitespace-nowrap lg:flex xl:gap-5">
          {NAV.map(([l, h]) => (
            <a key={h} href={h} className="text-sm text-mute hover:text-ink">
              {l}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <ThemeSwitch />
          <button className="btn-volt whitespace-nowrap" onClick={() => onJoin()}>
            Free Trial
          </button>
        </div>
        <button className="rounded-lg border border-line p-2 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="carbon border-t border-line px-4 pb-5 pt-3 md:hidden">
          <nav className="grid gap-1">
            {NAV.map(([l, h]) => (
              <a key={h} href={h} onClick={() => setOpen(false)} className="rounded-md px-2 py-2 text-sm hover:bg-bg/60">
                {l}
              </a>
            ))}
          </nav>
          <div className="mt-4 space-y-3">
            <ThemeSwitch compact />
            <button
              className="btn-volt w-full"
              onClick={() => {
                setOpen(false);
                onJoin();
              }}
            >
              Book Free Trial
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

// ---------------------------------------------------------------------------
function HeroAndStage({ onJoin }) {
  const { theme } = useTheme();
  const wrapper = useRef();
  const [selected, setSelected] = useState(null);
  const [tour, setTour] = useState(null);
  const [has3D] = useState(webglAvailable);
  const selectedMuscle = MUSCLE_GROUPS.find((m) => m.id === selected);
  const tourEquipment = EQUIPMENT.find((e) => e.id === tour);

  return (
    <div ref={wrapper} className="relative" id="top">
      {/* Pinned 3D canvas spanning hero + stage */}
      <div className="absolute inset-0">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {has3D ? (
          <Suspense fallback={<div className="h-full w-full bg-gradient-to-br from-bg via-panel to-bg" />}>
            <SceneCanvas triggerRef={wrapper} selected={selected} onSelect={setSelected} onTourChange={setTour} />
          </Suspense>
        ) : (
          <div className="carbon flex h-full items-center justify-center text-sm text-mute">3D preview needs WebGL — all features below still work.</div>
        )}
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/2 bg-gradient-to-r from-bg/80 to-transparent lg:block" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" />
      </div>
      </div>

      {/* HERO */}
      <section className="pointer-events-none relative z-10 flex min-h-screen items-center pt-20">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 md:px-6 lg:grid-cols-[1.1fr_380px] lg:items-center">
          <div className="pointer-events-auto max-w-2xl" data-hero>
            <p className="eyebrow inline-flex items-center gap-2 rounded-full border border-volt/40 bg-bg/60 px-3 py-1.5 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> AI-powered fitness & biomechanics lab
            </p>
            <h1 className="mt-6">
              <PixelText
                label="Train with data. Move like science."
                themeKey={theme.id}
                maxFontSize={118}
                lines={[
                  [{ t: 'TRAIN WITH', c: '--ink' }],
                  [{ t: 'DATA', c: '--volt' }, { t: '.', c: '--ink' }],
                  [{ t: 'MOVE LIKE', c: '--ink' }],
                  [{ t: 'SCIENCE', c: '--cyan' }, { t: '.', c: '--ink' }],
                ]}
              />
            </h1>
            <p className="mt-6 max-w-lg rounded-xl bg-bg/50 text-base text-mute backdrop-blur-sm md:text-lg">
              Velocity-tracked barbells, AI form scoring, certified coaches and a physio on the floor. Built for beginners, tuned for athletes.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button className="btn-volt px-6 py-3 text-base" onClick={() => onJoin()}>
                Book Free Trial <ArrowRight className="h-4 w-4" />
              </button>
              <a href="#stage" className="btn-ghost bg-bg/60 px-6 py-3 text-base backdrop-blur">
                Explore the lab
              </a>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4">
              {[
                ['42', 'smart stations'],
                ['9', 'certified coaches'],
                ['2,300+', 'members'],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="font-display text-3xl font-bold">{v}</dt>
                  <dd className="text-xs text-mute">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="pointer-events-auto" data-hero>
            <FacilityStatus />
          </div>
        </div>
        <a href="#stage" className="pointer-events-auto absolute bottom-6 left-1/2 -translate-x-1/2 text-mute hover:text-volt" aria-label="Scroll to 3D stage">
          <ChevronDown className="h-6 w-6 animate-bounce" />
        </a>
      </section>

      {/* STAGE (scroll-driven machine tour + muscle selector) */}
      <section id="stage" className="pointer-events-none relative z-10 h-[260vh]">
        <div className="sticky top-0 flex h-screen flex-col justify-between px-4 pb-6 pt-20 md:px-6">
          <div className="mx-auto w-full max-w-7xl">
            <div className="pointer-events-auto max-w-md rounded-2xl border border-line bg-bg/70 p-5 backdrop-blur-md">
              <p className="eyebrow">Biomechanics stage</p>
              <h2 className="mt-2 font-display text-3xl font-bold uppercase leading-none md:text-4xl">Pick a muscle group</h2>
              <p className="mt-3 text-sm text-mute">
                {selectedMuscle
                  ? `Focused on ${selectedMuscle.machineName}. Tap empty space or the ✕ to return to the scroll tour.`
                  : tourEquipment
                    ? `Scroll tour: ${tourEquipment.name} — ${tourEquipment.specs[0]}.`
                    : 'Scroll to tour the smart machines, or tap a muscle group / machine to fly the camera to it.'}
              </p>
            </div>
          </div>
          <div className="mx-auto flex w-full max-w-7xl flex-col-reverse items-stretch gap-3 md:flex-row md:items-end md:justify-between">
            <div className="pointer-events-auto no-scrollbar flex gap-2 overflow-x-auto rounded-2xl border border-line bg-bg/70 p-2 backdrop-blur-md md:inline-flex md:self-end">
              {MUSCLE_GROUPS.map((m) => (
                <button key={m.id} onClick={() => setSelected(selected === m.id ? null : m.id)} className={`chip whitespace-nowrap px-4 py-2 text-sm ${selected === m.id ? 'chip-on' : ''}`} aria-pressed={selected === m.id}>
                  {m.label}
                </button>
              ))}
              {selected && (
                <button onClick={() => setSelected(null)} className="chip whitespace-nowrap px-4 py-2 text-sm">
                  ↺ Free tour
                </button>
              )}
            </div>
            <div className="self-end">
              <LiveFloorCam machineId={selectedMuscle ? selectedMuscle.machine : tour} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
function EquipmentSection() {
  return (
    <section id="equipment" className="relative z-10 isolate">
      <MediaBackground media={SECTION_MEDIA.equipment} />
      <div className="mx-auto max-w-7xl px-4 py-24 md:px-6">
      <SectionHead eyebrow="02 · Equipment" title="Machines that measure every rep">
        Commercial-grade steel with sensors built in: bar velocity, cable tension, rep counts and form scores stream to the APEX app.
      </SectionHead>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {EQUIPMENT.map((e) => (
          <article key={e.id} className="panel group overflow-hidden" data-reveal>
            <div className="carbon relative h-52 overflow-hidden border-b border-line">
              <SafeImage
                src={EQUIPMENT_PHOTOS[e.id]}
                alt={`${e.name} at APEX`}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                fallback={<EquipmentPreview type={e.preview} className="mx-auto h-full w-full max-w-[220px]" />}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <span className="absolute left-3 top-3 rounded bg-black/70 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cyan">{e.brand}</span>
              <div className="absolute bottom-3 right-3 h-14 w-14 rounded-lg border border-white/20 bg-black/60 p-1 backdrop-blur" title="Blueprint">
                <EquipmentPreview type={e.preview} className="h-full w-full" />
              </div>
            </div>
            <div className="p-5">
              <h3 className="font-display text-xl font-bold uppercase">{e.name}</h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {e.muscles.map((m) => (
                  <span key={m} className="rounded-full bg-volt/10 px-2 py-0.5 text-[11px] font-semibold text-volt">
                    {m}
                  </span>
                ))}
              </div>
              <ul className="mt-4 space-y-1 text-sm">
                {e.specs.map((s) => (
                  <li key={s} className="flex gap-2">
                    <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan" /> {s}
                  </li>
                ))}
              </ul>
              <div className="mt-4 border-t border-line pt-3">
                <p className="label flex items-center gap-1.5">
                  <Shield className="h-3 w-3" /> Safety
                </p>
                <p className="text-xs text-mute">{e.safety.join(' · ')}</p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-14 grid gap-8 rounded-2xl border border-line bg-panel/80 p-6 backdrop-blur-md md:p-8 lg:grid-cols-[1fr_1.3fr]" data-reveal>
        <div>
          <p className="eyebrow">Request new instrument</p>
          <h3 className="mt-2 font-display text-3xl font-bold uppercase">Missing a machine for your goal?</h3>
          <p className="mt-3 text-mute">Tell us what to buy next. Requests with the most member votes are reviewed at the monthly equipment meeting — 11 machines have been added this way.</p>
        </div>
        <EquipmentRequestForm />
      </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
function ClassesSection() {
  const [day, setDay] = useState(() => new Date().getDay());
  const [type, setType] = useState('All');
  const [reserved, setReserved] = useState(getReservations);
  useEffect(() => subscribe(() => setReserved(getReservations())), []);

  const classes = CLASS_SCHEDULE.filter((c) => c.day === day && (type === 'All' || c.type === type)).sort((a, b) => a.time.localeCompare(b.time));
  const types = ['All', 'HIIT', 'Strength', 'Mobility', 'Conditioning'];

  return (
    <section id="classes" className="relative isolate z-10 border-y border-line py-24">
      <MediaBackground media={SECTION_MEDIA.classes} strength="light" />
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <SectionHead eyebrow="03 · Group classes" title="Live class timetable">
          Coach-led sessions capped small so every rep gets eyes on it. Reserve a spot in one tap.
        </SectionHead>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4" data-reveal>
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
            {[1, 2, 3, 4, 5, 6, 0].map((d) => (
              <button key={d} onClick={() => setDay(d)} className={`chip px-4 py-2 ${day === d ? 'chip-on' : ''}`}>
                {DAYS_SHORT[d]}
                {d === new Date().getDay() && <span className="ml-1 text-[9px]">•</span>}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {types.map((t) => (
              <button key={t} onClick={() => setType(t)} className={`chip ${type === t ? 'border-cyan bg-cyan text-black hover:text-black' : ''}`}>
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3" data-reveal>
          {classes.length === 0 && <p className="panel p-8 text-center text-mute">No {type !== 'All' ? type : ''} classes on {DAYS_SHORT[day]}. Try another day.</p>}
          {classes.map((c) => {
            const isRes = reserved.includes(c.id);
            const left = c.capacity - c.booked - (isRes ? 1 : 0);
            const full = left <= 0 && !isRes;
            return (
              <div key={c.id} className={`panel grid items-center gap-4 p-4 md:grid-cols-[90px_1.4fr_1fr_140px_150px] ${isRes ? 'border-volt' : ''}`}>
                <div>
                  <p className="font-display text-2xl font-bold">{c.time}</p>
                  <p className="font-mono text-[11px] text-mute">{c.duration} min</p>
                </div>
                <div>
                  <p className="font-display text-lg font-bold uppercase">{c.name}</p>
                  <p className="text-xs text-mute">
                    {c.type} · Coach {c.coach}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="label mb-0">Intensity</span>
                  <div className="flex gap-0.5" aria-label={`Intensity ${c.intensity} of 5`}>
                    {[1, 2, 3, 4, 5].map((i) => (
                      <span key={i} className={`h-3 w-2 rounded-sm ${i <= c.intensity ? (c.intensity >= 4 ? 'bg-warn' : 'bg-volt') : 'bg-line'}`} />
                    ))}
                  </div>
                </div>
                <div>
                  <p className={`text-sm font-semibold ${full ? 'text-warn' : left <= 3 ? 'text-cyan' : ''}`}>{full ? 'Class full' : `${left} spots left`}</p>
                  <div className="mt-1 h-1 rounded-full bg-line">
                    <div className="h-full rounded-full bg-cyan" style={{ width: `${Math.min(100, ((c.booked + (isRes ? 1 : 0)) / c.capacity) * 100)}%` }} />
                  </div>
                </div>
                <button disabled={full} onClick={() => toggleReservation(c.id)} className={isRes ? 'btn-ghost border-volt text-volt' : 'btn-volt'}>
                  {isRes ? (
                    <>
                      <Check className="h-4 w-4" /> Reserved
                    </>
                  ) : full ? (
                    'Waitlist'
                  ) : (
                    <>
                      <CalendarCheck className="h-4 w-4" /> Reserve Spot
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-xs text-mute">Reservations are saved on this device. Cancel up to 2 hours before class so others can take your spot.</p>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
function CoachesSection({ onJoin }) {
  const [guide, setGuide] = useState(GUIDES[0].id);
  const active = GUIDES.find((g) => g.id === guide);
  return (
    <section id="coaches" className="relative isolate z-10">
      <MediaBackground media={SECTION_MEDIA.coaches} />
      <div className="mx-auto max-w-7xl px-4 py-24 md:px-6">
      <SectionHead eyebrow="04 · Coach-as-a-doctor desk" title="Certified coaches. Clinical thinking.">
        Every programme starts with an assessment — movement screen, injury history and goals — before a single weight is lifted.
      </SectionHead>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {TRAINERS.map((t) => (
          <article key={t.id} className="panel flex flex-col p-5" data-reveal>
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-volt/40 bg-volt/10 font-display text-xl font-bold text-volt">{t.initials}</div>
              <div>
                <h3 className="font-display text-lg font-bold uppercase leading-tight">{t.name}</h3>
                <p className="text-xs text-mute">{t.years} yrs experience</p>
              </div>
            </div>
            <p className="mt-3 text-sm font-semibold text-cyan">{t.role}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {t.certs.map((c) => (
                <span key={c} className="flex items-center gap-1 rounded-md border border-line px-1.5 py-0.5 font-mono text-[10px]">
                  <BadgeCheck className="h-3 w-3 text-volt" /> {c}
                </span>
              ))}
            </div>
            <ul className="mt-3 flex-1 space-y-1 text-sm text-mute">
              {t.specialties.map((s) => (
                <li key={s}>▸ {s}</li>
              ))}
            </ul>
            <button className="btn-ghost mt-4 w-full" onClick={() => onJoin(`Consultation with ${t.name}`)}>
              Book consult · {GYM.currency}
              {t.rate.toLocaleString('en-IN')}
            </button>
          </article>
        ))}
      </div>

      <div className="mt-14 grid gap-6 lg:grid-cols-[280px_1fr]" data-reveal>
        <div className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
          {GUIDES.map((g) => (
            <button key={g.id} onClick={() => setGuide(g.id)} className={`whitespace-nowrap rounded-xl border px-4 py-3 text-left text-sm font-semibold lg:whitespace-normal ${guide === g.id ? 'border-volt bg-volt/10 text-ink' : 'border-line text-mute hover:text-ink'}`}>
              {g.title}
            </button>
          ))}
        </div>
        <div className="panel p-6">
          <p className="eyebrow flex items-center gap-2">
            <Stethoscope className="h-3.5 w-3.5" /> Science-backed guide
          </p>
          <h3 className="mt-2 font-display text-2xl font-bold uppercase">{active.title}</h3>
          <ol className="mt-5 space-y-4">
            {active.steps.map((s, i) => (
              <li key={s} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-volt font-display font-bold text-black">{i + 1}</span>
                <p className="pt-1 text-sm md:text-base">{s}</p>
              </li>
            ))}
          </ol>
          {active.note && (
            <p className="mt-6 flex gap-3 rounded-xl border border-warn/40 bg-warn/10 p-4 text-sm">
              <HeartPulse className="h-5 w-5 shrink-0 text-warn" />
              {active.note}
            </p>
          )}
          <p className="mt-6 text-[11px] text-mute">General education, not medical advice. Stop training and see a doctor if you feel chest pain, dizziness or sharp joint pain.</p>
        </div>
      </div>

      <div className="mt-14 grid gap-8 rounded-2xl border border-line bg-panel/80 p-6 backdrop-blur-md md:p-8 lg:grid-cols-[1fr_1.3fr]" data-reveal>
        <div>
          <p className="eyebrow">Ask the head coach</p>
          <h3 className="mt-2 font-display text-3xl font-bold uppercase">Stuck on a plateau or a niggle?</h3>
          <p className="mt-3 text-mute">Send a training, nutrition or bodybuilding question. Coach Arjun’s team answers within 48 hours; pain-related questions are reviewed with our physio.</p>
        </div>
        <AdvisoryForm coaches={TRAINERS} />
      </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
function TransformationsSection() {
  return (
    <section id="transformations" className="relative isolate z-10 overflow-hidden border-y border-line py-28">
      <MediaBackground media={SECTION_MEDIA.transformations} strength="light" />
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <SectionHead eyebrow="06 · Results" title="Verified transformations">
          Measured at our body-composition station and logged lift sessions — watch each number move from day one to the final check-in.
        </SectionHead>
        <div className="grid gap-5 md:grid-cols-3">
          {TRANSFORMATIONS.map((t) => (
            <article key={t.id} className="panel bg-panel/75 p-5 backdrop-blur-md" data-reveal>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-xl font-bold uppercase">{t.name}</h3>
                  <p className="text-xs text-mute">
                    Age {t.age} · {t.weeks} weeks
                  </p>
                </div>
                <span className="rounded-full bg-cyan/15 px-2.5 py-1 text-[11px] font-semibold text-cyan">{t.goal}</span>
              </div>
              <div className="relative mt-4 flex items-center gap-2 font-mono text-[10px] uppercase text-mute">
                <span>Week 0</span>
                <span className="relative h-px flex-1 overflow-hidden bg-line">
                  <span className="timeline-fill absolute inset-y-0 left-0 bg-volt" />
                </span>
                <span>Week {t.weeks}</span>
              </div>
              <div className="mt-4 space-y-2">
                {t.stats.map((st) => (
                  <AnimatedStat key={st.label} label={st.label} before={st.before} after={st.after} />
                ))}
              </div>
              <p className="mt-4 text-sm italic text-mute">“{t.quote}”</p>
              <p className="mt-2 flex items-center gap-1 font-mono text-[10px] uppercase text-volt">
                <BadgeCheck className="h-3 w-3" /> Verified by APEX coaching staff
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
function PricingSection({ onJoin }) {
  const [billing, setBilling] = useState('monthly');
  return (
    <section id="pricing" className="relative isolate z-10 py-24">
      <MediaBackground media={SECTION_MEDIA.pricing} />
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="flex flex-wrap items-end justify-between gap-6" data-reveal>
          <div>
            <p className="eyebrow">Transparent pricing</p>
            <h2 className="h-section mt-3">No joining fee. No lock-in tricks.</h2>
          </div>
          <div className="flex rounded-lg border border-line bg-bg p-1" role="radiogroup" aria-label="Billing period">
            {['monthly', 'annual'].map((b) => (
              <button key={b} role="radio" aria-checked={billing === b} onClick={() => setBilling(b)} className={`rounded-md px-4 py-2 text-sm font-semibold capitalize ${billing === b ? 'bg-volt text-black' : 'text-mute'}`}>
                {b}
                {b === 'annual' && <span className="ml-1.5 text-[10px]">save up to 25%</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {PRICING.map((p) => {
            const perMonth = billing === 'annual' ? Math.round(p.monthly * (1 - p.annualDiscount)) : p.monthly;
            return (
              <article key={p.id} className={`panel relative flex flex-col p-6 ${p.highlight ? 'border-volt shadow-[0_0_40px_-10px_rgb(var(--volt)/0.5)]' : ''}`} data-reveal>
                {p.highlight && <span className="absolute -top-3 left-6 rounded-full bg-volt px-3 py-1 text-[11px] font-bold uppercase text-black">Most popular</span>}
                <h3 className="font-display text-2xl font-bold uppercase">{p.name}</h3>
                <p className="mt-1 text-sm text-mute">{p.blurb}</p>
                <p className="mt-6 font-display text-5xl font-bold">
                  {GYM.currency}
                  {perMonth.toLocaleString('en-IN')}
                  <span className="text-base font-normal text-mute">/mo</span>
                </p>
                <p className="mt-1 h-5 text-xs text-mute">
                  {billing === 'annual' ? (
                    <>
                      Billed {GYM.currency}
                      {(perMonth * 12).toLocaleString('en-IN')}/year · <span className="text-volt">save {Math.round(p.annualDiscount * 100)}%</span>
                    </>
                  ) : (
                    'Billed monthly · cancel anytime'
                  )}
                </p>
                <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-volt" /> {f}
                    </li>
                  ))}
                </ul>
                <button className={`${p.highlight ? 'btn-volt' : 'btn-ghost'} mt-8 w-full`} onClick={() => onJoin(p.name, billing)}>
                  Join now
                </button>
              </article>
            );
          })}
        </div>
        <p className="mt-6 text-center text-sm text-mute">
          Not sure yet?{' '}
          <button onClick={() => onJoin()} className="font-semibold text-volt underline-offset-4 hover:underline">
            Book a free 3-day trial
          </button>
        </p>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
export default function App() {
  const [modal, setModal] = useState({ open: false, plan: null, billing: 'monthly' });
  const [adminOpen, setAdminOpen] = useState(false);

  const openJoin = useCallback((plan = null, billing = 'monthly') => setModal({ open: true, plan, billing }), []);
  const closeJoin = useCallback(() => setModal((m) => ({ ...m, open: false })), []);
  const closeAdmin = useCallback(() => setAdminOpen(false), []);

  // GSAP entrance + scroll reveals
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return undefined;
    const ctx = gsap.context(() => {
      gsap.from('[data-hero]', { y: 40, opacity: 0, duration: 1, stagger: 0.15, ease: 'power3.out', delay: 0.2 });
      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 40,
          opacity: 0,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
      });
    });
    const refresh = setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => {
      clearTimeout(refresh);
      ctx.revert();
    };
  }, []);

  return (
    <div className="min-h-screen overflow-x-clip">
      <Navbar onJoin={openJoin} />
      <main>
        <HeroAndStage onJoin={openJoin} />
        <EquipmentSection />
        <ClassesSection />
        <CoachesSection onJoin={openJoin} />

        <section id="planner" className="relative isolate z-10">
          <MediaBackground media={SECTION_MEDIA.planner} />
          <div className="mx-auto max-w-7xl px-4 py-24 md:px-6">
          <SectionHead eyebrow="05 · AI-assisted planner" title="Diet control & workout chart generator">
            Pick your level, goal and diet. Get a whole-food meal chart, macro targets and a weekly split with progressive-overload rules — then fine-tune calories with the TDEE calculator.
          </SectionHead>
          <div data-reveal>
            <DietWorkoutMatrix />
          </div>
          </div>
        </section>

        <TransformationsSection />
        <PricingSection onJoin={openJoin} />

        <section id="support" className="relative isolate z-10">
          <MediaBackground media={SECTION_MEDIA.support} />
          <div className="mx-auto max-w-7xl px-4 py-24 md:px-6">
          <SectionHead eyebrow="07 · Member voice" title="Complaint, hygiene & resolution desk">
            Broken machine, dirty locker room or a billing issue? Raise a ticket — every one is tracked, prioritised and visible to the owner.
          </SectionHead>
          <div className="grid gap-4 md:grid-cols-3" data-reveal>
            {[
              [Clock, 'Urgent: 2 h', 'Safety and hygiene issues jump the queue.'],
              [Target, '94% resolved < 72 h', 'Measured across the last 90 days.'],
              [MessageSquareWarning, 'Anonymous option', 'Speak freely about staff or members.'],
            ].map(([Icon, t, d]) => (
              <div key={t} className="flex gap-3 rounded-xl border border-line bg-panel/70 p-4 backdrop-blur">
                <Icon className="h-5 w-5 shrink-0 text-cyan" />
                <div>
                  <p className="font-semibold">{t}</p>
                  <p className="text-sm text-mute">{d}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="panel mt-8 p-6 md:p-8" data-reveal>
            <ComplaintPortal />
          </div>
          </div>
        </section>
      </main>

      <ContactFooter onJoin={openJoin} onAdmin={() => setAdminOpen(true)} />

      <MembershipModal open={modal.open} onClose={closeJoin} initialPlan={modal.plan} billing={modal.billing} />
      <AdminDrawer open={adminOpen} onClose={closeAdmin} />
    </div>
  );
}
