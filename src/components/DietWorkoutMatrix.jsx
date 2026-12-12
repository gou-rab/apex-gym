// ============================================================================
// APEX // Diet control & workout chart generator + BMI / TDEE / protein calculator
// ============================================================================
import { useMemo, useState } from 'react';
import { Apple, Calculator, Dumbbell, Droplets, Flame, Printer, TrendingUp, Utensils } from 'lucide-react';
import { LEVELS, GOALS, DIETS, generatePlan } from '../data/gymData.js';
import { FOOD_PHOTOS } from '../data/media.js';
import { SafeImage } from './Media.jsx';

const ACTIVITY = [
  { id: 1.2, label: 'Sedentary (desk job, little exercise)' },
  { id: 1.375, label: 'Light (1–3 sessions / week)' },
  { id: 1.55, label: 'Moderate (3–5 sessions / week)' },
  { id: 1.725, label: 'Very active (6–7 sessions / week)' },
  { id: 1.9, label: 'Athlete (2× per day / physical job)' },
];

const PROTEIN_PER_KG = { gain: 2.0, loss: 2.2, endurance: 1.6 };

function Selector({ label, options, value, onChange }) {
  return (
    <div>
      <p className="label">{label}</p>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button key={o.id} role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)} className={`chip ${value === o.id ? 'chip-on' : ''}`}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function bmiBand(bmi) {
  // WHO Asia-Pacific cut-offs are lower; both shown for clarity.
  if (bmi < 18.5) return { label: 'Underweight', tone: 'text-cyan' };
  if (bmi < 23) return { label: 'Healthy', tone: 'text-volt' };
  if (bmi < 25) return { label: 'Overweight (Asian cut-off)', tone: 'text-warn' };
  if (bmi < 30) return { label: 'Overweight', tone: 'text-warn' };
  return { label: 'Obese', tone: 'text-warn' };
}

export default function DietWorkoutMatrix() {
  const [level, setLevel] = useState('beginner');
  const [goal, setGoal] = useState('gain');
  const [diet, setDiet] = useState('veg');
  const [tab, setTab] = useState('diet');

  const [calc, setCalc] = useState({ sex: 'male', age: 25, height: 172, weight: 70, activity: 1.55 });
  const setField = (k) => (e) => setCalc((c) => ({ ...c, [k]: k === 'sex' ? e.target.value : Number(e.target.value) }));

  const results = useMemo(() => {
    const { sex, age, height, weight, activity } = calc;
    if (!age || !height || !weight) return null;
    const bmi = weight / (height / 100) ** 2;
    // Mifflin-St Jeor
    const bmr = 10 * weight + 6.25 * height - 5 * age + (sex === 'male' ? 5 : -161);
    const tdee = bmr * activity;
    const target = goal === 'gain' ? tdee + 300 : goal === 'loss' ? tdee - 450 : tdee + 150;
    const protein = weight * PROTEIN_PER_KG[goal];
    return { bmi, bmr, tdee, target, protein };
  }, [calc, goal]);

  const plan = useMemo(() => generatePlan({ level, goal, diet, weightKg: calc.weight || 70 }), [level, goal, diet, calc.weight]);
  // Prefer the personalised calorie target when the calculator has valid input.
  const kcal = results ? Math.round(results.target / 10) * 10 : plan.macros.kcal;
  const protein = results ? Math.round(results.protein) : plan.macros.protein;
  const carbs = Math.max(0, Math.round(((kcal - protein * 4) * (goal === 'loss' ? 0.5 : goal === 'gain' ? 0.65 : 0.72)) / 4));
  const fat = Math.max(0, Math.round(((kcal - protein * 4) * (goal === 'loss' ? 0.5 : goal === 'gain' ? 0.35 : 0.28)) / 9));
  const band = results ? bmiBand(results.bmi) : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
      {/* Controls + calculator */}
      <div className="space-y-6">
        <div className="panel space-y-5 p-5">
          <Selector label="Experience level" options={LEVELS} value={level} onChange={setLevel} />
          <Selector label="Goal" options={GOALS} value={goal} onChange={setGoal} />
          <Selector label="Diet preference" options={DIETS} value={diet} onChange={setDiet} />
        </div>

        <div className="panel p-5">
          <div className="mb-4 flex items-center gap-2">
            <Calculator className="h-4 w-4 text-cyan" />
            <h4 className="font-display text-lg font-bold uppercase">BMI · TDEE · Protein</h4>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="col-span-2">
              <span className="label">Sex</span>
              <select className="field" value={calc.sex} onChange={setField('sex')}>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </label>
            <label>
              <span className="label">Age</span>
              <input className="field" type="number" min="14" max="90" value={calc.age} onChange={setField('age')} />
            </label>
            <label>
              <span className="label">Height (cm)</span>
              <input className="field" type="number" min="120" max="230" value={calc.height} onChange={setField('height')} />
            </label>
            <label className="col-span-2">
              <span className="label">Weight (kg)</span>
              <input className="field" type="number" min="30" max="250" value={calc.weight} onChange={setField('weight')} />
            </label>
            <label className="col-span-2">
              <span className="label">Activity</span>
              <select className="field" value={calc.activity} onChange={setField('activity')}>
                {ACTIVITY.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {results && (
            <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg border border-line p-3">
                <dt className="label">BMI</dt>
                <dd className="font-display text-2xl font-bold">{results.bmi.toFixed(1)}</dd>
                <dd className={`text-xs ${band.tone}`}>{band.label}</dd>
              </div>
              <div className="rounded-lg border border-line p-3">
                <dt className="label">BMR</dt>
                <dd className="font-display text-2xl font-bold">{Math.round(results.bmr)}</dd>
                <dd className="text-xs text-mute">kcal at rest</dd>
              </div>
              <div className="rounded-lg border border-line p-3">
                <dt className="label">TDEE</dt>
                <dd className="font-display text-2xl font-bold">{Math.round(results.tdee)}</dd>
                <dd className="text-xs text-mute">maintenance kcal</dd>
              </div>
              <div className="rounded-lg border border-volt/50 bg-volt/10 p-3">
                <dt className="label">Protein / day</dt>
                <dd className="font-display text-2xl font-bold text-volt">{Math.round(results.protein)} g</dd>
                <dd className="text-xs text-mute">{PROTEIN_PER_KG[goal]} g/kg</dd>
              </div>
            </dl>
          )}
          <p className="mt-3 text-[11px] leading-relaxed text-mute">Mifflin-St Jeor equation. BMI does not distinguish muscle from fat — use it alongside waist measurement and body-composition scans.</p>
        </div>
      </div>

      {/* Output */}
      <div className="panel overflow-hidden" id="plan-output">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5">
          <div>
            <p className="eyebrow">Generated plan</p>
            <h4 className="mt-1 font-display text-xl font-bold uppercase">
              {LEVELS.find((l) => l.id === level).label} · {GOALS.find((g) => g.id === goal).label.split(' (')[0]} · {DIETS.find((d) => d.id === diet).label}
            </h4>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setTab('diet')} className={`chip ${tab === 'diet' ? 'chip-on' : ''}`}>
              <Utensils className="mr-1 inline h-3.5 w-3.5" />
              Meal chart
            </button>
            <button onClick={() => setTab('workout')} className={`chip ${tab === 'workout' ? 'chip-on' : ''}`}>
              <Dumbbell className="mr-1 inline h-3.5 w-3.5" />
              Workout split
            </button>
            <button onClick={() => window.print()} className="chip" aria-label="Print plan">
              <Printer className="inline h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Macro strip */}
        <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-5">
          {[
            { icon: Flame, label: 'Calories', value: `${kcal}`, unit: 'kcal' },
            { icon: Apple, label: 'Protein', value: protein, unit: 'g' },
            { icon: TrendingUp, label: 'Carbs', value: carbs, unit: 'g' },
            { icon: Utensils, label: 'Fat', value: fat, unit: 'g' },
            { icon: Droplets, label: 'Water', value: plan.macros.water, unit: 'L' },
          ].map(({ icon: Icon, label, value, unit }) => (
            <div key={label} className="bg-panel p-4">
              <p className="label flex items-center gap-1.5">
                <Icon className="h-3.5 w-3.5 text-cyan" />
                {label}
              </p>
              <p className="font-display text-2xl font-bold">
                {value}
                <span className="ml-1 text-xs font-normal text-mute">{unit}</span>
              </p>
            </div>
          ))}
        </div>

        {tab === 'diet' ? (
          <div className="p-4">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {plan.meals.map((m) => (
                <article key={m.slot} className="group overflow-hidden rounded-xl border border-line bg-bg/40">
                  <div className="relative aspect-[4/3] overflow-hidden bg-line">
                    <SafeImage
                      src={FOOD_PHOTOS[m.img]}
                      alt={m.n}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                      fallback={<div className="flex h-full items-center justify-center text-mute"><Utensils className="h-8 w-8" /></div>}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                    <span className="absolute left-3 top-3 rounded-full bg-volt px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-black">{m.slot}</span>
                    <span className="absolute right-3 top-3 rounded-full bg-black/60 px-2 py-1 font-mono text-[10px] text-white backdrop-blur">{m.time}</span>
                    <h5 className="absolute inset-x-3 bottom-3 font-display text-lg font-bold uppercase leading-tight text-white">{m.n}</h5>
                  </div>
                  <p className="p-3 text-sm text-mute">{m.d}</p>
                </article>
              ))}
            </div>
            <p className="mt-4 text-xs text-mute">Portions are a starting point for {calc.weight || 70} kg. Adjust by ±10% every 2 weeks based on scale and mirror trends. Whole foods first; spread protein across 4–5 meals.</p>
          </div>
        ) : (
          <div className="p-4">
            <div className="grid gap-4 md:grid-cols-2">
              {plan.split.map((d) => (
                <div key={d.day} className="rounded-xl border border-line p-4">
                  <div className="mb-3 flex items-baseline justify-between">
                    <p className="font-display text-lg font-bold uppercase">
                      <span className="text-volt">{d.day}</span> · {d.focus}
                    </p>
                    <span className="font-mono text-[11px] text-mute">rest {d.rest}</span>
                  </div>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left font-mono text-[10px] uppercase tracking-wider text-mute">
                        <th className="pb-1 font-normal">Exercise</th>
                        <th className="pb-1 text-center font-normal">Sets</th>
                        <th className="pb-1 text-right font-normal">Reps</th>
                      </tr>
                    </thead>
                    <tbody>
                      {d.exercises.map(([name, sets, reps]) => (
                        <tr key={name} className="border-t border-line/60">
                          <td className="py-1.5">{name}</td>
                          <td className="py-1.5 text-center font-mono">{sets}</td>
                          <td className="py-1.5 text-right font-mono">{reps}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {d.finisher && <p className="mt-3 rounded-md bg-cyan/10 px-3 py-2 text-xs text-cyan">Finisher: {d.finisher}</p>}
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-xl border border-volt/40 bg-volt/5 p-4">
              <p className="eyebrow mb-2">Progressive overload rules</p>
              <ul className="space-y-1.5 text-sm">
                {plan.overload.map((r) => (
                  <li key={r} className="flex gap-2">
                    <span className="text-volt">▸</span>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
