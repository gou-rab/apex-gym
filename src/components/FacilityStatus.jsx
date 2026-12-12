// ============================================================================
// APEX // Facility status badge, opening days & hourly crowd meter
// ============================================================================
import { useEffect, useMemo, useState } from 'react';
import { Activity, Clock, Users } from 'lucide-react';
import { DAYS_SHORT, OPENING_HOURS, formatHour, getCrowdForDay, getFacilityStatus } from '../data/gymData.js';

const crowdTone = (v) => (v >= 80 ? 'bg-warn' : v >= 55 ? 'bg-cyan' : 'bg-volt');
const crowdLabel = (v) => (v >= 80 ? 'Packed' : v >= 55 ? 'Busy' : v >= 30 ? 'Moderate' : 'Quiet');

export default function FacilityStatus() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const status = getFacilityStatus(now);
  const [day, setDay] = useState(now.getDay());
  const crowd = getCrowdForDay(day);
  const hours = Object.keys(crowd).map(Number);
  const isToday = day === now.getDay();
  const currentHour = now.getHours();

  // Live estimate: typical value for this hour with a small minute-based drift.
  const live = isToday && status.isOpen ? Math.max(5, Math.min(100, Math.round((crowd[currentHour] ?? 20) + Math.sin(now.getMinutes() / 9) * 4))) : 0;

  const quietest = useMemo(
    () =>
      [...hours]
        .filter((h) => !isToday || h > currentHour)
        .sort((a, b) => crowd[a] - crowd[b])
        .slice(0, 2)
        .sort((a, b) => a - b),
    [hours, crowd, isToday, currentHour]
  );

  return (
    <div className="panel w-full p-5 shadow-2xl" aria-label="Facility status and crowd meter">
      <div className="flex items-center justify-between">
        <p className="eyebrow flex items-center gap-2">
          <Activity className="h-3.5 w-3.5" /> Facility status
        </p>
        <span className={`flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase ${status.isOpen ? 'bg-volt/15 text-volt' : 'bg-warn/15 text-warn'}`}>
          <span className={`h-2 w-2 rounded-full ${status.isOpen ? 'animate-pulse bg-volt' : 'bg-warn'}`} />
          {status.isOpen ? 'Open now' : 'Closed'}
        </span>
      </div>
      <p className="mt-2 flex items-center gap-2 text-sm text-mute">
        <Clock className="h-3.5 w-3.5" /> {status.message}
      </p>

      {status.isOpen && (
        <div className="mt-4">
          <div className="flex items-baseline justify-between">
            <p className="flex items-center gap-2 text-sm">
              <Users className="h-4 w-4 text-cyan" /> Floor right now
            </p>
            <p className="font-display text-2xl font-bold">
              {live}%<span className="ml-2 text-xs font-normal text-mute">{crowdLabel(live)}</span>
            </p>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
            <div className={`h-full rounded-full ${crowdTone(live)} transition-all duration-700`} style={{ width: `${live}%` }} />
          </div>
        </div>
      )}

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <p className="label mb-0">Hourly occupancy</p>
          <div className="no-scrollbar flex gap-1 overflow-x-auto">
            {[1, 2, 3, 4, 5, 6, 0].map((d) => (
              <button key={d} onClick={() => setDay(d)} className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${day === d ? 'bg-volt text-black' : 'text-mute hover:text-ink'}`}>
                {DAYS_SHORT[d]}
              </button>
            ))}
          </div>
        </div>
        <div className="flex h-24 items-end gap-[3px]" role="img" aria-label={`Hourly crowd chart for ${DAYS_SHORT[day]}`}>
          {hours.map((h) => {
            const v = crowd[h];
            const current = isToday && h === currentHour;
            return (
              <div key={h} className="group relative flex h-full flex-1 flex-col justify-end">
                <div className={`w-full rounded-t-sm ${crowdTone(v)} ${current ? 'opacity-100 ring-2 ring-ink' : 'opacity-60 group-hover:opacity-100'}`} style={{ height: `${v}%` }} />
                <span className="pointer-events-none absolute -top-6 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded bg-ink px-1.5 py-0.5 font-mono text-[10px] text-bg group-hover:block">
                  {formatHour(h)} · {v}%
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-1 flex justify-between font-mono text-[10px] text-mute">
          <span>{formatHour(hours[0])}</span>
          <span>{formatHour(hours[hours.length - 1])}</span>
        </div>
        {quietest.length > 0 && (
          <p className="mt-3 rounded-md bg-volt/10 px-3 py-2 text-xs">
            Quietest {isToday ? 'remaining ' : ''}slots: <span className="font-semibold text-volt">{quietest.map(formatHour).join(' · ')}</span>
          </p>
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-1.5 border-t border-line pt-4 text-xs sm:grid-cols-2">
        <p className="flex justify-between gap-2">
          <span className="text-mute">Mon – Sat</span>
          <span className="font-mono">
            {formatHour(OPENING_HOURS[0].open)} – {formatHour(OPENING_HOURS[0].close)}
          </span>
        </p>
        <p className="flex justify-between gap-2">
          <span className="text-mute">Sunday</span>
          <span className="font-mono">
            {formatHour(7)} – {formatHour(16)}
          </span>
        </p>
        <p className="text-[11px] text-cyan sm:col-span-2">Sunday = Active Recovery & Mobility (no heavy-lifting classes)</p>
      </div>
    </div>
  );
}
