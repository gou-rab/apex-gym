// ============================================================================
// APEX // Forms (membership, equipment request, coach advisory, complaints)
// + confirmation cards with WhatsApp / Email forwarding
// + PIN-protected owner admin drawer
// ============================================================================
import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Copy, Lock, Mail, MessageCircle, RotateCcw, Shield, Trash2, X } from 'lucide-react';
import { COLLECTIONS, create, list, mailtoLink, recordToText, remove, resetDemo, subscribe, update, whatsappLink } from '../lib/storage.js';
import { COMPLAINT_CATEGORIES, GYM, PRICING, PRIORITIES } from '../data/gymData.js';

const ADMIN_PIN = '1234';

// ---------------------------------------------------------------------------
// Shared hook: live view of a collection
// ---------------------------------------------------------------------------
export function useCollection(name) {
  const [rows, setRows] = useState(() => list(name));
  useEffect(() => subscribe(() => setRows(list(name))), [name]);
  return rows;
}

// ---------------------------------------------------------------------------
// Confirmation card
// ---------------------------------------------------------------------------
export function ConfirmationCard({ title, record, onReset, extra }) {
  const [copied, setCopied] = useState(false);
  const text = recordToText(title, record);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(record.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="rounded-xl border border-volt/50 bg-volt/5 p-5" role="status" aria-live="polite">
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-volt" />
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-bold uppercase">{title} received</p>
          <p className="mt-1 text-sm text-mute">Saved on this device. Forward it to the front desk so the team sees it right away.</p>
          <div className="mt-3 flex items-center gap-2">
            <span className="label mb-0">Tracking ID</span>
            <code className="rounded-md bg-bg px-2 py-1 font-mono text-base font-bold text-volt">{record.id}</code>
            <button onClick={copy} className="text-mute hover:text-ink" aria-label="Copy tracking ID">
              <Copy className="h-4 w-4" />
            </button>
            {copied && <span className="text-xs text-volt">Copied</span>}
          </div>
          {extra}
          <div className="mt-4 flex flex-wrap gap-2">
            <a className="btn bg-[#25D366] text-black hover:brightness-110" href={whatsappLink(GYM.ownerWhatsApp, text)} target="_blank" rel="noreferrer">
              <MessageCircle className="h-4 w-4" /> Send via WhatsApp
            </a>
            <a className="btn-ghost" href={mailtoLink(GYM.ownerEmail, `APEX ${title} · ${record.id}`, text)}>
              <Mail className="h-4 w-4" /> Send via Email
            </a>
            {onReset && (
              <button className="btn-ghost" onClick={onReset}>
                Submit another
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Membership / Free trial modal
// ---------------------------------------------------------------------------
export function MembershipModal({ open, onClose, initialPlan, billing = 'monthly' }) {
  const [form, setForm] = useState({ name: '', phone: '', email: '', plan: '', preferredTime: 'Morning (6–9 AM)', goal: '' });
  const [done, setDone] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setForm((f) => ({ ...f, plan: initialPlan || 'Free 3-Day Trial' }));
      setDone(null);
      setError('');
    }
  }, [open, initialPlan]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !/^[0-9+\-\s]{8,15}$/.test(form.phone.trim())) {
      setError('Please enter your name and a valid phone number.');
      return;
    }
    setError('');
    setDone(create('trials', { ...form, billing }));
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label="Book a free trial or join">
      <div className="carbon max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-line p-6 sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-start justify-between">
          <div>
            <p className="eyebrow">Membership desk</p>
            <h3 className="mt-1 font-display text-2xl font-bold uppercase">Book free trial / Join now</h3>
          </div>
          <button onClick={onClose} className="rounded-lg border border-line p-1.5 text-mute hover:text-ink" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>

        {done ? (
          <ConfirmationCard
            title="Membership request"
            record={done}
            extra={<p className="mt-2 text-sm">We’ll call you within 4 working hours to confirm your first visit. Bring ID, a towel and indoor shoes.</p>}
          />
        ) : (
          <form onSubmit={submit} className="grid gap-4">
            <label>
              <span className="label">Plan</span>
              <select className="field" value={form.plan} onChange={set('plan')}>
                <option>Free 3-Day Trial</option>
                {PRICING.map((p) => (
                  <option key={p.id}>{p.name}</option>
                ))}
                {initialPlan && initialPlan !== 'Free 3-Day Trial' && !PRICING.some((p) => p.name === initialPlan) && <option>{initialPlan}</option>}
              </select>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label>
                <span className="label">Full name *</span>
                <input className="field" value={form.name} onChange={set('name')} placeholder="Your name" required />
              </label>
              <label>
                <span className="label">Phone *</span>
                <input className="field" value={form.phone} onChange={set('phone')} placeholder="98765 43210" inputMode="tel" required />
              </label>
            </div>
            <label>
              <span className="label">Email</span>
              <input className="field" type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" />
            </label>
            <label>
              <span className="label">Preferred visit time</span>
              <select className="field" value={form.preferredTime} onChange={set('preferredTime')}>
                <option>Morning (6–9 AM)</option>
                <option>Late morning (9 AM–12 PM)</option>
                <option>Afternoon (12–5 PM)</option>
                <option>Evening (6–9 PM)</option>
                <option>Sunday recovery session</option>
              </select>
            </label>
            <label>
              <span className="label">Main goal</span>
              <textarea className="field min-h-[80px]" value={form.goal} onChange={set('goal')} placeholder="e.g. lose 8 kg, first powerlifting meet, fix back pain" />
            </label>
            {error && <p className="text-sm text-warn">{error}</p>}
            <button type="submit" className="btn-volt w-full">
              Confirm request
            </button>
            <p className="text-center text-[11px] text-mute">Billing: {billing === 'annual' ? 'Annual (discounted)' : 'Monthly'} · No payment taken online</p>
          </form>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Equipment request
// ---------------------------------------------------------------------------
export function EquipmentRequestForm() {
  const [form, setForm] = useState({ name: '', item: '', reason: '', goal: 'Strength' });
  const [done, setDone] = useState(null);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    if (!form.item.trim()) return;
    setDone(create('equipment', { ...form, name: form.name || 'Member', votes: 1, status: 'Under Review' }));
  };
  if (done)
    return (
      <ConfirmationCard
        title="Equipment request"
        record={done}
        onReset={() => {
          setDone(null);
          setForm({ name: '', item: '', reason: '', goal: 'Strength' });
        }}
      />
    );
  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="label">Your name</span>
          <input className="field" value={form.name} onChange={set('name')} placeholder="Optional" />
        </label>
        <label>
          <span className="label">Health goal</span>
          <select className="field" value={form.goal} onChange={set('goal')}>
            <option>Strength</option>
            <option>Hypertrophy</option>
            <option>Fat loss / Cardio</option>
            <option>Rehab / Mobility</option>
            <option>Sport-specific</option>
          </select>
        </label>
      </div>
      <label>
        <span className="label">Machine or instrument *</span>
        <input className="field" value={form.item} onChange={set('item')} placeholder="e.g. Belt squat machine, GHD, Assault bike" required />
      </label>
      <label>
        <span className="label">Why would it help you?</span>
        <textarea className="field min-h-[90px]" value={form.reason} onChange={set('reason')} placeholder="How you'd use it, how often, which classes it would help…" />
      </label>
      <button className="btn-volt justify-self-start" type="submit">
        Submit request
      </button>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Coach advisory
// ---------------------------------------------------------------------------
export function AdvisoryForm({ coaches = [] }) {
  const [form, setForm] = useState({ name: '', email: '', topic: 'Training Program', coach: 'Head Coach', question: '' });
  const [done, setDone] = useState(null);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    if (!form.question.trim() || !form.name.trim()) return;
    setDone(create('advisories', form));
  };
  if (done)
    return (
      <ConfirmationCard
        title="Coach question"
        record={done}
        extra={<p className="mt-2 text-sm">Coaches reply within 48 hours. Questions about pain or medical conditions may be referred to our physiotherapist.</p>}
        onReset={() => {
          setDone(null);
          setForm((f) => ({ ...f, question: '' }));
        }}
      />
    );
  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="label">Name *</span>
          <input className="field" value={form.name} onChange={set('name')} required />
        </label>
        <label>
          <span className="label">Email</span>
          <input className="field" type="email" value={form.email} onChange={set('email')} />
        </label>
        <label>
          <span className="label">Topic</span>
          <select className="field" value={form.topic} onChange={set('topic')}>
            <option>Training Program</option>
            <option>Nutrition</option>
            <option>Injury Prevention</option>
            <option>Posture</option>
            <option>Bodybuilding / Contest Prep</option>
            <option>Supplements</option>
          </select>
        </label>
        <label>
          <span className="label">Ask</span>
          <select className="field" value={form.coach} onChange={set('coach')}>
            <option>Head Coach</option>
            {coaches.map((c) => (
              <option key={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        <span className="label">Your question *</span>
        <textarea className="field min-h-[110px]" value={form.question} onChange={set('question')} placeholder="Include age, training experience, current lifts or injuries — the more context, the better the answer." required />
      </label>
      <button className="btn-volt justify-self-start" type="submit">
        Send to coach
      </button>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Complaint portal
// ---------------------------------------------------------------------------
export function ComplaintPortal() {
  const [form, setForm] = useState({ category: COMPLAINT_CATEGORIES[0], priority: 'Medium', anonymous: false, name: '', contact: '', message: '' });
  const [done, setDone] = useState(null);
  const [lookup, setLookup] = useState('');
  const complaints = useCollection('complaints');
  const found = lookup.trim().length >= 6 ? complaints.find((c) => c.id.toLowerCase() === lookup.trim().toLowerCase()) : null;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    if (form.message.trim().length < 10) return;
    const payload = form.anonymous ? { ...form, name: 'Anonymous', contact: '' } : form;
    setDone(create('complaints', payload));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      {done ? (
        <ConfirmationCard
          title="Complaint ticket"
          record={done}
          extra={<p className="mt-2 text-sm">Priority {done.priority}: {done.priority === 'Urgent' ? 'addressed within 2 hours' : done.priority === 'High' ? 'within 24 hours' : 'within 3 working days'}.</p>}
          onReset={() => {
            setDone(null);
            setForm((f) => ({ ...f, message: '' }));
          }}
        />
      ) : (
        <form onSubmit={submit} className="grid gap-4">
          <div>
            <span className="label">Category</span>
            <div className="flex flex-wrap gap-2">
              {COMPLAINT_CATEGORIES.map((c) => (
                <button type="button" key={c} onClick={() => setForm((f) => ({ ...f, category: c }))} className={`chip ${form.category === c ? 'chip-on' : ''}`}>
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="label">Priority</span>
            <div className="flex flex-wrap gap-2">
              {PRIORITIES.map((p) => (
                <button type="button" key={p} onClick={() => setForm((f) => ({ ...f, priority: p }))} className={`chip ${form.priority === p ? (p === 'Urgent' || p === 'High' ? 'border-warn bg-warn text-black' : 'chip-on') : ''}`}>
                  {p}
                </button>
              ))}
            </div>
          </div>
          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-line p-3">
            <input type="checkbox" checked={form.anonymous} onChange={set('anonymous')} className="h-4 w-4 accent-[rgb(var(--volt))]" />
            <span className="text-sm">
              Submit anonymously <span className="text-mute">— we won’t store your name or contact</span>
            </span>
          </label>
          {!form.anonymous && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label>
                <span className="label">Name</span>
                <input className="field" value={form.name} onChange={set('name')} />
              </label>
              <label>
                <span className="label">Phone or email</span>
                <input className="field" value={form.contact} onChange={set('contact')} />
              </label>
            </div>
          )}
          <label>
            <span className="label">What happened? *</span>
            <textarea className="field min-h-[110px]" value={form.message} onChange={set('message')} placeholder="Location, machine number, time — details help us fix it faster (min 10 characters)." required minLength={10} />
          </label>
          <button className="btn-volt justify-self-start" type="submit">
            Raise ticket
          </button>
        </form>
      )}

      <div className="rounded-xl border border-line p-4">
        <p className="label">Track a ticket</p>
        <input className="field font-mono uppercase" value={lookup} onChange={(e) => setLookup(e.target.value)} placeholder="APX-0000" />
        {found ? (
          <div className="mt-3 space-y-1 text-sm">
            <p className="font-mono text-volt">{found.id}</p>
            <p>
              Status: <StatusPill status={found.status} />
            </p>
            <p className="text-mute">{found.category} · {found.priority}</p>
          </div>
        ) : (
          lookup.trim().length >= 6 && <p className="mt-3 text-sm text-mute">No ticket with that ID on this device.</p>
        )}
        <p className="mt-4 text-[11px] text-mute">Try a demo ticket: APX-7702</p>
      </div>
    </div>
  );
}

function StatusPill({ status }) {
  const tone = /resolved|approved|answered|contacted/i.test(status) ? 'bg-volt/15 text-volt' : /progress|review/i.test(status) ? 'bg-cyan/15 text-cyan' : 'bg-warn/15 text-warn';
  return <span className={`rounded-full px-2 py-0.5 font-mono text-[11px] ${tone}`}>{status}</span>;
}

// ---------------------------------------------------------------------------
// Owner / Admin drawer
// ---------------------------------------------------------------------------
const STATUS_OPTIONS = {
  trials: ['New', 'Contacted', 'Joined', 'Not interested'],
  advisories: ['New', 'Answered'],
  equipment: ['Under Review', 'Approved', 'Declined'],
  complaints: ['Open', 'In Progress', 'Resolved'],
};

const SUMMARY_FIELDS = {
  trials: (r) => [r.name, r.phone, r.plan, r.preferredTime, r.goal],
  advisories: (r) => [r.name, r.topic, r.coach, r.question],
  equipment: (r) => [r.item, r.goal, r.reason, `${r.votes || 1} vote(s) · ${r.name}`],
  complaints: (r) => [`${r.category} · ${r.priority}`, r.message, r.anonymous ? 'Anonymous' : `${r.name} ${r.contact ? `· ${r.contact}` : ''}`],
};

export function AdminDrawer({ open, onClose }) {
  const [pin, setPin] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [tab, setTab] = useState('complaints');
  const [pinError, setPinError] = useState(false);
  const trials = useCollection('trials');
  const advisories = useCollection('advisories');
  const equipment = useCollection('equipment');
  const complaints = useCollection('complaints');
  const data = { trials, advisories, equipment, complaints };

  useEffect(() => {
    if (!open) {
      setPin('');
      setPinError(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const counts = useMemo(
    () => ({
      openComplaints: complaints.filter((c) => c.status !== 'Resolved').length,
      newTrials: trials.filter((t) => t.status === 'New').length,
      pendingQs: advisories.filter((a) => a.status === 'New').length,
      requests: equipment.length,
    }),
    [complaints, trials, advisories, equipment]
  );

  const tryUnlock = (e) => {
    e.preventDefault();
    if (pin === ADMIN_PIN) {
      setUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
      setPin('');
    }
  };

  return (
    <div className={`fixed inset-0 z-[110] ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`} onClick={onClose} />
      <aside
        className={`carbon absolute right-0 top-0 flex h-full w-full max-w-2xl flex-col border-l border-line shadow-2xl transition-transform duration-500 ${open ? 'translate-x-0' : 'translate-x-full'}`}
        role="dialog"
        aria-label="Facility admin view"
      >
        <header className="flex items-center justify-between border-b border-line p-5">
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-volt" />
            <div>
              <p className="eyebrow">Owner quick-view</p>
              <h3 className="font-display text-xl font-bold uppercase">Facility Admin</h3>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg border border-line p-1.5 text-mute hover:text-ink" aria-label="Close admin">
            <X className="h-4 w-4" />
          </button>
        </header>

        {!unlocked ? (
          <form onSubmit={tryUnlock} className="m-auto w-full max-w-xs p-6 text-center">
            <Lock className="mx-auto h-10 w-10 text-mute" />
            <p className="mt-4 font-display text-lg font-bold uppercase">Enter staff PIN</p>
            <p className="mt-1 text-xs text-mute">Demo PIN: 1234</p>
            <input
              className={`field mt-4 text-center font-mono text-2xl tracking-[0.6em] ${pinError ? 'border-warn' : ''}`}
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              autoFocus={open}
              aria-label="PIN"
            />
            {pinError && <p className="mt-2 text-sm text-warn">Incorrect PIN</p>}
            <button className="btn-volt mt-4 w-full" type="submit">
              Unlock
            </button>
          </form>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-px border-b border-line bg-line sm:grid-cols-4">
              {[
                ['Open complaints', counts.openComplaints],
                ['New trials', counts.newTrials],
                ['Pending questions', counts.pendingQs],
                ['Equipment requests', counts.requests],
              ].map(([l, v]) => (
                <div key={l} className="bg-panel p-4">
                  <p className="label">{l}</p>
                  <p className="font-display text-3xl font-bold text-volt">{v}</p>
                </div>
              ))}
            </div>
            <nav className="no-scrollbar flex gap-2 overflow-x-auto border-b border-line p-3">
              {Object.entries(COLLECTIONS).map(([k, v]) => (
                <button key={k} onClick={() => setTab(k)} className={`chip whitespace-nowrap ${tab === k ? 'chip-on' : ''}`}>
                  {v.label} ({data[k].length})
                </button>
              ))}
            </nav>
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {data[tab].length === 0 && <p className="py-10 text-center text-sm text-mute">No records yet.</p>}
              {data[tab].map((r) => (
                <article key={r.id} className="rounded-xl border border-line bg-bg/40 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <code className="font-mono text-sm font-bold text-volt">{r.id}</code>
                      <StatusPill status={r.status} />
                    </div>
                    <span className="font-mono text-[11px] text-mute">{new Date(r.createdAt).toLocaleString()}</span>
                  </div>
                  <div className="mt-2 space-y-0.5 text-sm">
                    {SUMMARY_FIELDS[tab](r)
                      .filter(Boolean)
                      .map((line, i) => (
                        <p key={i} className={i === 0 ? 'font-semibold' : 'text-mute'}>
                          {line}
                        </p>
                      ))}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <select className="field w-auto py-1.5 text-xs" value={r.status} onChange={(e) => update(tab, r.id, { status: e.target.value })} aria-label="Update status">
                      {STATUS_OPTIONS[tab].map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                    {r.phone && (
                      <a className="chip" href={whatsappLink(r.phone.replace(/\D/g, '').length === 10 ? `91${r.phone.replace(/\D/g, '')}` : r.phone.replace(/\D/g, ''), `Hi ${r.name}, this is APEX Performance Lab about your request ${r.id}.`)} target="_blank" rel="noreferrer">
                        WhatsApp member
                      </a>
                    )}
                    <button className="chip ml-auto hover:border-warn hover:text-warn" onClick={() => remove(tab, r.id)} aria-label={`Delete ${r.id}`}>
                      <Trash2 className="inline h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
            <footer className="flex items-center justify-between gap-3 border-t border-line p-4">
              <p className="text-[11px] text-mute">Data lives in this browser’s localStorage only.</p>
              <div className="flex gap-2">
                <button className="btn-ghost py-2 text-xs" onClick={() => setUnlocked(false)}>
                  <Lock className="h-3.5 w-3.5" /> Lock
                </button>
                <button
                  className="btn-ghost py-2 text-xs hover:border-warn hover:text-warn"
                  onClick={() => {
                    if (window.confirm('Reset all demo data to the original sample entries?')) resetDemo();
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
                </button>
              </div>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
