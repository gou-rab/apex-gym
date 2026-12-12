// ============================================================================
// APEX // Static facility data. Edit this file to customise the gym.
// ============================================================================

export const GYM = {
  name: 'APEX',
  tagline: 'AI-Powered Fitness & Biomechanics Lab',
  // Owner contact used by the "Send via WhatsApp / Email" buttons.
  // WhatsApp number: country code + number, digits only.
  ownerWhatsApp: '919876543210',
  ownerEmail: 'owner@apexlab.fit',
  phoneDisplay: '+91 98765 43210',
  address: '3rd Floor, Kinetic Tower, MG Road, Bengaluru 560001',
  currency: '₹',
};

// ---------------------------------------------------------------------------
// Opening hours. day: 0 = Sunday ... 6 = Saturday. Times in 24h decimal.
// ---------------------------------------------------------------------------
export const OPENING_HOURS = [
  { day: 1, label: 'Monday', open: 5, close: 23, note: 'Full floor + classes' },
  { day: 2, label: 'Tuesday', open: 5, close: 23, note: 'Full floor + classes' },
  { day: 3, label: 'Wednesday', open: 5, close: 23, note: 'Full floor + classes' },
  { day: 4, label: 'Thursday', open: 5, close: 23, note: 'Full floor + classes' },
  { day: 5, label: 'Friday', open: 5, close: 23, note: 'Full floor + classes' },
  { day: 6, label: 'Saturday', open: 5, close: 23, note: 'Full floor + classes' },
  { day: 0, label: 'Sunday', open: 7, close: 16, note: 'Active Recovery & Mobility' },
];

export const formatHour = (h) => {
  const hr = Math.floor(h);
  const min = Math.round((h - hr) * 60);
  const suffix = hr >= 12 ? 'PM' : 'AM';
  const h12 = hr % 12 === 0 ? 12 : hr % 12;
  return `${h12}:${String(min).padStart(2, '0')} ${suffix}`;
};

export const getFacilityStatus = (date = new Date()) => {
  const today = OPENING_HOURS.find((d) => d.day === date.getDay());
  const now = date.getHours() + date.getMinutes() / 60;
  const isOpen = now >= today.open && now < today.close;
  let message;
  if (isOpen) {
    const minsLeft = Math.round((today.close - now) * 60);
    message = minsLeft <= 60 ? `Closing in ${minsLeft} min` : `Open until ${formatHour(today.close)}`;
  } else if (now < today.open) {
    message = `Opens today at ${formatHour(today.open)}`;
  } else {
    const tomorrow = OPENING_HOURS.find((d) => d.day === (date.getDay() + 1) % 7);
    message = `Opens ${tomorrow.label} at ${formatHour(tomorrow.open)}`;
  }
  return { isOpen, today, message, now };
};

// Typical floor occupancy (% of 120-person capacity) per hour.
export const CROWD_DATA = {
  weekday: {
    5: 22, 6: 58, 7: 74, 8: 61, 9: 38, 10: 26, 11: 21, 12: 30, 13: 34, 14: 19,
    15: 17, 16: 29, 17: 63, 18: 88, 19: 94, 20: 79, 21: 52, 22: 27,
  },
  saturday: {
    5: 15, 6: 34, 7: 56, 8: 71, 9: 76, 10: 68, 11: 54, 12: 41, 13: 33, 14: 28,
    15: 30, 16: 44, 17: 58, 18: 62, 19: 55, 20: 40, 21: 26, 22: 14,
  },
  sunday: { 7: 24, 8: 46, 9: 61, 10: 57, 11: 42, 12: 31, 13: 22, 14: 18, 15: 14 },
};

export const getCrowdForDay = (day) =>
  day === 0 ? CROWD_DATA.sunday : day === 6 ? CROWD_DATA.saturday : CROWD_DATA.weekday;

// ---------------------------------------------------------------------------
// Muscle groups -> 3D machine focus (used by the 3D stage)
// ---------------------------------------------------------------------------
export const MUSCLE_GROUPS = [
  {
    id: 'chest',
    label: 'Chest',
    machine: 'rack',
    machineName: 'Biomechanical Power Rack',
    load: 'Bench: 0.75–1.25× bodyweight (intermediate)',
    cues: ['Retract & depress scapulae', 'Bar path over mid-chest', 'Leg drive, glutes on bench'],
    telemetry: 'Bar velocity 0.45 m/s · ROM 98%',
  },
  {
    id: 'back',
    label: 'Back',
    machine: 'cable',
    machineName: 'AI Cable Crossover',
    load: 'Lat pulldown: 0.6–0.9× bodyweight',
    cues: ['Lead with elbows', 'Ribs down, no lean-back', 'Full stretch at top'],
    telemetry: 'Cable tension 42 kg · Tempo 3-1-2',
  },
  {
    id: 'legs',
    label: 'Legs',
    machine: 'rack',
    machineName: 'Biomechanical Power Rack',
    load: 'Back squat: 1.0–1.75× bodyweight',
    cues: ['Brace 360° before descent', 'Knees track over toes', 'Hips & chest rise together'],
    telemetry: 'Depth sensor: parallel ✓ · Knee valgus 2°',
  },
  {
    id: 'shoulders',
    label: 'Shoulders',
    machine: 'dumbbell',
    machineName: 'Smart Dumbbell / Kettlebell Rack',
    load: 'DB press: 15–35 kg per hand',
    cues: ['Stack wrist over elbow', 'Press slightly in front of face', 'No lumbar arch'],
    telemetry: 'Paired DB sync 97% · Rep count auto',
  },
  {
    id: 'core',
    label: 'Core',
    machine: 'cable',
    machineName: 'AI Cable Crossover',
    load: 'Pallof press: 10–25 kg',
    cues: ['Exhale through the press', 'Resist rotation', 'Square hips to anchor'],
    telemetry: 'Anti-rotation hold 30s · Drift 1.2 cm',
  },
  {
    id: 'recovery',
    label: 'Recovery',
    machine: 'cryo',
    machineName: 'Recovery Cryo-Pod',
    load: 'Session: 2–3 min at −110 °C (supervised)',
    cues: ['Dry skin only', 'Gloves & socks on', 'Skip if cold-sensitive conditions'],
    telemetry: 'Chamber −110 °C · HRV +12 ms post',
  },
];

// ---------------------------------------------------------------------------
// Equipment gallery
// ---------------------------------------------------------------------------
export const EQUIPMENT = [
  {
    id: 'rack',
    name: 'Biomechanical Power Rack',
    brand: 'APEX Forge R9',
    preview: 'rack',
    specs: ['11-gauge steel uprights', '20 kg Olympic bar, 1500 lb rated', 'Bar-velocity sensors (VBT)'],
    muscles: ['Quads', 'Glutes', 'Chest', 'Back'],
    safety: ['Adjustable spotter arms', 'Auto-lock J-hooks', 'Non-slip rubber platform'],
  },
  {
    id: 'cable',
    name: 'AI Cable Crossover',
    brand: 'APEX Vector C4',
    preview: 'cable',
    specs: ['Dual 100 kg stacks', 'Digital resistance mode 1–90 kg', 'Form camera with rep scoring'],
    muscles: ['Chest', 'Lats', 'Delts', 'Core'],
    safety: ['Soft-stop eccentric', 'Emergency release', 'Load cap per profile'],
  },
  {
    id: 'dumbbell',
    name: 'Smart Dumbbell & Kettlebell Rack',
    brand: 'APEX Iron Grid',
    preview: 'dumbbell',
    specs: ['2.5–60 kg urethane dumbbells', '8–40 kg competition kettlebells', 'NFC rep tracking'],
    muscles: ['Shoulders', 'Arms', 'Full body'],
    safety: ['Angled cradle storage', 'Weight-matched slots', 'Rubberised flooring'],
  },
  {
    id: 'cryo',
    name: 'Recovery Cryo-Pod',
    brand: 'APEX Glacier',
    preview: 'cryo',
    specs: ['−85 °C to −130 °C', '2–3 min sessions', 'HRV & skin-temp monitoring'],
    muscles: ['Recovery', 'Inflammation control'],
    safety: ['Staff-supervised only', 'O₂ monitoring', 'Medical screening required'],
  },
  {
    id: 'treadmill',
    name: 'Curved Self-Powered Treadmill',
    brand: 'APEX Arc',
    preview: 'treadmill',
    specs: ['No motor — runner powered', 'Slat belt, 0–30 km/h', 'Gait analysis sensors'],
    muscles: ['Hamstrings', 'Glutes', 'Cardio'],
    safety: ['Side rails', 'Brake lever', 'Low step-height'],
  },
  {
    id: 'rower',
    name: 'Air-Magnetic Rower',
    brand: 'APEX Stroke',
    preview: 'rower',
    specs: ['10 resistance levels', 'Watts, split & stroke rate', 'Bluetooth HR pairing'],
    muscles: ['Back', 'Legs', 'Cardio'],
    safety: ['Quick-release straps', 'Low seat rail', 'Flywheel guard'],
  },
];

// ---------------------------------------------------------------------------
// Coaches
// ---------------------------------------------------------------------------
export const TRAINERS = [
  {
    id: 't1',
    name: 'Arjun Mehta',
    role: 'Head Coach · Strength & Conditioning',
    initials: 'AM',
    years: 12,
    certs: ['NSCA-CSCS', 'MSc Sports Science', 'USAW L2'],
    specialties: ['Powerlifting', 'Athletic performance', 'Return-to-lift after injury'],
    rate: 1500,
  },
  {
    id: 't2',
    name: 'Dr. Kavya Rao',
    role: 'Sports Physiotherapist',
    initials: 'KR',
    years: 9,
    certs: ['MPT (Sports)', 'FMS L2', 'Dry Needling'],
    specialties: ['Posture correction', 'Knee & shoulder rehab', 'Mobility screening'],
    rate: 1800,
  },
  {
    id: 't3',
    name: 'Rohan Fernandes',
    role: 'Hypertrophy & Physique Coach',
    initials: 'RF',
    years: 7,
    certs: ['ACE-CPT', 'Precision Nutrition L1', 'IFBB Pro Card'],
    specialties: ['Bodybuilding', 'Contest prep', 'Body recomposition'],
    rate: 1400,
  },
  {
    id: 't4',
    name: 'Sana Qureshi',
    role: 'Conditioning & Mobility Lead',
    initials: 'SQ',
    years: 6,
    certs: ['NASM-CPT', 'Yoga Alliance RYT-200', 'Kettlebell (SFG I)'],
    specialties: ['HIIT', 'Fat loss', 'Women’s strength'],
    rate: 1200,
  },
];

// ---------------------------------------------------------------------------
// Class schedule
// ---------------------------------------------------------------------------
export const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CLASS_SCHEDULE = [
  { id: 'c1', day: 1, time: '06:00', duration: 45, name: 'Volt HIIT', type: 'HIIT', intensity: 4, coach: 'Sana Qureshi', capacity: 20, booked: 14 },
  { id: 'c2', day: 1, time: '07:30', duration: 60, name: 'Barbell Foundations', type: 'Strength', intensity: 3, coach: 'Arjun Mehta', capacity: 12, booked: 9 },
  { id: 'c3', day: 1, time: '19:00', duration: 50, name: 'Hypertrophy Push', type: 'Strength', intensity: 4, coach: 'Rohan Fernandes', capacity: 14, booked: 13 },
  { id: 'c4', day: 2, time: '06:30', duration: 45, name: 'Mobility Flow', type: 'Mobility', intensity: 1, coach: 'Dr. Kavya Rao', capacity: 18, booked: 7 },
  { id: 'c5', day: 2, time: '18:00', duration: 45, name: 'Engine Conditioning', type: 'Conditioning', intensity: 5, coach: 'Sana Qureshi', capacity: 16, booked: 16 },
  { id: 'c6', day: 2, time: '20:00', duration: 60, name: 'Powerlifting Club', type: 'Strength', intensity: 5, coach: 'Arjun Mehta', capacity: 10, booked: 6 },
  { id: 'c7', day: 3, time: '06:00', duration: 45, name: 'Volt HIIT', type: 'HIIT', intensity: 4, coach: 'Sana Qureshi', capacity: 20, booked: 11 },
  { id: 'c8', day: 3, time: '12:30', duration: 30, name: 'Lunch Express Core', type: 'Conditioning', intensity: 2, coach: 'Rohan Fernandes', capacity: 15, booked: 5 },
  { id: 'c9', day: 3, time: '19:00', duration: 50, name: 'Hypertrophy Pull', type: 'Strength', intensity: 4, coach: 'Rohan Fernandes', capacity: 14, booked: 10 },
  { id: 'c10', day: 4, time: '06:30', duration: 45, name: 'Posture Lab', type: 'Mobility', intensity: 2, coach: 'Dr. Kavya Rao', capacity: 12, booked: 8 },
  { id: 'c11', day: 4, time: '18:00', duration: 45, name: 'Kettlebell Complex', type: 'Conditioning', intensity: 4, coach: 'Sana Qureshi', capacity: 16, booked: 12 },
  { id: 'c12', day: 4, time: '20:00', duration: 60, name: 'Olympic Lifting', type: 'Strength', intensity: 5, coach: 'Arjun Mehta', capacity: 8, booked: 7 },
  { id: 'c13', day: 5, time: '06:00', duration: 45, name: 'Volt HIIT', type: 'HIIT', intensity: 4, coach: 'Sana Qureshi', capacity: 20, booked: 17 },
  { id: 'c14', day: 5, time: '19:00', duration: 50, name: 'Hypertrophy Legs', type: 'Strength', intensity: 5, coach: 'Rohan Fernandes', capacity: 14, booked: 9 },
  { id: 'c15', day: 6, time: '08:00', duration: 60, name: 'Team WOD', type: 'HIIT', intensity: 5, coach: 'Sana Qureshi', capacity: 24, booked: 19 },
  { id: 'c16', day: 6, time: '10:00', duration: 60, name: 'Deadlift Clinic', type: 'Strength', intensity: 3, coach: 'Arjun Mehta', capacity: 10, booked: 4 },
  { id: 'c17', day: 0, time: '08:00', duration: 60, name: 'Sunday Mobility Reset', type: 'Mobility', intensity: 1, coach: 'Dr. Kavya Rao', capacity: 20, booked: 12 },
  { id: 'c18', day: 0, time: '10:00', duration: 45, name: 'Zone 2 Cardio Circuit', type: 'Conditioning', intensity: 2, coach: 'Sana Qureshi', capacity: 18, booked: 6 },
];

// ---------------------------------------------------------------------------
// Transformation guide
// ---------------------------------------------------------------------------
export const GUIDES = [
  {
    id: 'hypertrophy',
    title: 'Hypertrophy Roadmap',
    steps: [
      'Train each muscle 2× per week with 10–20 hard sets weekly.',
      'Work in the 6–15 rep range, stopping 1–3 reps short of failure.',
      'Add weight or reps every 1–2 weeks (progressive overload). Log every session.',
      'Eat 1.6–2.2 g protein per kg bodyweight and a 200–300 kcal surplus.',
      'Sleep 7–9 h; deload every 6–8 weeks by halving sets.',
    ],
  },
  {
    id: 'fatloss',
    title: 'Sustainable Fat Loss',
    steps: [
      'Set a 300–500 kcal daily deficit (≈0.5–1% bodyweight loss per week).',
      'Keep lifting heavy to preserve muscle; do not swap weights for cardio.',
      'Hit 8–10k steps daily — the easiest lever for energy expenditure.',
      'Keep protein high (2.0–2.4 g/kg) and fill half your plate with vegetables.',
      'Take a maintenance-calorie week every 8–12 weeks to manage fatigue.',
    ],
  },
  {
    id: 'posture',
    title: 'Posture Correction',
    steps: [
      'Get a screen: wall test, overhead squat and thoracic rotation check.',
      'Strengthen the upper back: face pulls, band pull-aparts, rows (2:1 pull to push).',
      'Mobilise thoracic spine & hip flexors daily for 5–10 min.',
      'Train deep core: dead bugs, bird dogs, side planks.',
      'Fix the environment: screen at eye level, stand/walk every 45 min.',
    ],
  },
  {
    id: 'warmup',
    title: 'Warm-up & Mobility Protocol',
    steps: [
      '3–5 min easy cardio (rower, bike) to raise core temperature.',
      'Dynamic mobility: leg swings, hip openers, arm circles, cat-cow (5 min).',
      'Activation: glute bridges, band pull-aparts, scap push-ups (2 × 10).',
      'Ramp-up sets: 50% × 8, 70% × 5, 85% × 2 before working weight.',
      'Cool down with 5 min of breathing and light static stretching.',
    ],
  },
  {
    id: 'supplements',
    title: 'Evidence-Based Supplement Basics',
    steps: [
      'Protein powder: a food, not magic — use it only to reach daily protein targets.',
      'Creatine monohydrate: 3–5 g daily, any time, no loading needed. Best-studied supplement for strength.',
      'Electrolytes: sodium, potassium & magnesium for long or hot sessions and heavy sweaters.',
      'Caffeine: 3 mg/kg 30–60 min pre-workout; avoid within 8 h of sleep.',
      'Skip "fat burners" and proprietary blends — evidence is weak and labels are often inaccurate.',
    ],
    note: 'Medical clearance: if you have a heart condition, high blood pressure, diabetes, kidney or liver disease, are pregnant, or take regular medication, consult your doctor before starting a new programme or any supplement.',
  },
];

// ---------------------------------------------------------------------------
// Transformations
// ---------------------------------------------------------------------------
export const TRANSFORMATIONS = [
  {
    id: 'm1', name: 'Vikram S.', age: 29, weeks: 24, goal: 'Muscle Gain',
    stats: [
      { label: 'Bodyweight', before: '64 kg', after: '71 kg' },
      { label: 'Squat 1RM', before: '70 kg', after: '125 kg' },
      { label: 'Body fat', before: '14%', after: '13%' },
    ],
    quote: 'Tracking bar speed showed me exactly when to add weight.',
  },
  {
    id: 'm2', name: 'Priya N.', age: 34, weeks: 20, goal: 'Fat Loss',
    stats: [
      { label: 'Bodyweight', before: '78 kg', after: '66 kg' },
      { label: 'Body fat', before: '35%', after: '26%' },
      { label: 'Deadlift', before: '40 kg', after: '85 kg' },
    ],
    quote: 'I lost the weight and got stronger. Never thought both could happen.',
  },
  {
    id: 'm3', name: 'Daniel K.', age: 41, weeks: 16, goal: 'Posture & Pain',
    stats: [
      { label: 'Back pain (0–10)', before: '7', after: '2' },
      { label: 'Thoracic rotation', before: '28°', after: '46°' },
      { label: 'Plank hold', before: '35 s', after: '2:10' },
    ],
    quote: 'Desk job neck pain is gone. The physio screen changed everything.',
  },
];

// ---------------------------------------------------------------------------
// Pricing (monthly price per tier; annual billing = 12 months minus discount)
// ---------------------------------------------------------------------------
export const PRICING = [
  {
    id: 'starter',
    name: 'Monthly Starter',
    monthly: 2499,
    annualDiscount: 0.15,
    blurb: 'Full gym floor access for self-guided training.',
    features: ['Full equipment floor', 'Locker & shower access', '2 group classes / week', 'Free body-composition scan'],
    highlight: false,
  },
  {
    id: 'quarterly',
    name: 'Quarterly Transformation',
    monthly: 3999,
    annualDiscount: 0.2,
    blurb: 'Structured 12-week programme with coaching check-ins.',
    features: ['Everything in Starter', 'Unlimited group classes', 'Monthly coach review', 'Smart-equipment telemetry app', '1 recovery session / month'],
    highlight: true,
  },
  {
    id: 'pro',
    name: 'Annual Pro + PT',
    monthly: 7999,
    annualDiscount: 0.25,
    blurb: 'Personal training and a custom diet plan, all year.',
    features: ['Everything in Quarterly', '8 PT sessions / month', 'Custom diet plan (updated monthly)', 'Physio screening each quarter', 'Unlimited cryo & recovery'],
    highlight: false,
  },
];

// ---------------------------------------------------------------------------
// Diet & workout matrix
// ---------------------------------------------------------------------------
export const LEVELS = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced Athlete' },
];
export const GOALS = [
  { id: 'gain', label: 'Muscle Gain (Hypertrophy)' },
  { id: 'loss', label: 'Fat Loss / Shred' },
  { id: 'endurance', label: 'Athletic Endurance' },
];
export const DIETS = [
  { id: 'veg', label: 'Vegetarian' },
  { id: 'nonveg', label: 'Non-Vegetarian' },
  { id: 'vegan', label: 'Vegan' },
];

// Meals keyed by diet -> goal. Each item: n = food name, d = portion detail,
// img = key in FOOD_PHOTOS (src/data/media.js). Portions are for ~70 kg.
const MEALS = {
  veg: {
    gain: {
      breakfast: { n: 'Paneer Bhurji & Rotis', d: '150 g paneer bhurji, 3 multigrain rotis, 1 glass milk', img: 'paneer' },
      pre: { n: 'Banana Peanut-Butter Toast', d: '1 banana + 2 tbsp peanut butter on 2 slices toast', img: 'toast' },
      post: { n: 'Milk Protein Shake & Poha', d: 'Whey/milk shake (30 g protein) + 1 cup vegetable poha', img: 'shake' },
      snack: { n: 'Greek Yogurt & Almonds', d: '200 g Greek yogurt, 15 almonds, 1 tsp honey', img: 'yogurt' },
      dinner: { n: 'Rajma Chawal & Curd', d: '1.5 cups rajma or chole, 1.5 cups rice, curd, salad', img: 'curryRice' },
    },
    loss: {
      breakfast: { n: 'Paneer Moong Dal Chilla', d: '2 moong dal chillas stuffed with paneer + mint chutney', img: 'thali' },
      pre: { n: 'Apple & Black Coffee', d: '1 medium apple, 1 cup black coffee', img: 'fruit' },
      post: { n: 'Curd & Roasted Chana', d: '200 g low-fat curd + 30 g roasted chana', img: 'yogurt' },
      snack: { n: 'Sprouts Salad', d: 'Moong sprouts, cucumber, tomato, lemon, chaat masala', img: 'sprouts' },
      dinner: { n: 'Paneer Tikka & Veggies', d: '150 g paneer/tofu tikka, sautéed vegetables, 1 roti', img: 'paneer' },
    },
    endurance: {
      breakfast: { n: 'Banana Oats Bowl', d: 'Oats with milk, banana, raisins & walnuts', img: 'oats' },
      pre: { n: 'Idli Sambar', d: '3 idlis with sambar', img: 'thali' },
      post: { n: 'Chocolate Milk & Potatoes', d: '300 ml chocolate milk + 2 boiled potatoes with chaat masala', img: 'shake' },
      snack: { n: 'Dates & Mixed Nuts', d: '4 dates + a handful of mixed nuts', img: 'nuts' },
      dinner: { n: 'Dal Khichdi & Paneer', d: '2 cups dal khichdi, 100 g paneer, vegetables', img: 'dalRice' },
    },
  },
  nonveg: {
    gain: {
      breakfast: { n: 'Egg Omelette & Toast', d: '4-egg omelette, 3 toast, 1 glass milk', img: 'omelette' },
      pre: { n: 'Banana & Honey Rice Cakes', d: '1 banana + 2 rice cakes with honey', img: 'fruit' },
      post: { n: 'Grilled Chicken & Rice', d: '150 g grilled chicken + 1.5 cups rice', img: 'chickenRice' },
      snack: { n: 'Yogurt & PB Sandwich', d: 'Greek yogurt + peanut butter sandwich', img: 'toast' },
      dinner: { n: 'Fish Curry & Rice', d: '180 g fish curry, rice, dal, salad', img: 'fishCurry' },
    },
    loss: {
      breakfast: { n: 'Egg-White Scramble', d: '2 eggs + 3 whites, 1 toast, sautéed vegetables', img: 'eggs' },
      pre: { n: 'Orange & Black Coffee', d: '1 orange, 1 cup black coffee', img: 'fruit' },
      post: { n: 'Chicken Breast Salad', d: '150 g grilled chicken breast + large salad', img: 'salad' },
      snack: { n: 'Boiled Eggs', d: '2 boiled eggs or 200 g low-fat curd', img: 'eggs' },
      dinner: { n: 'Tandoori Fish & Greens', d: '180 g tandoori fish, stir-fried greens, ½ cup brown rice', img: 'fishCurry' },
    },
    endurance: {
      breakfast: { n: 'Egg Bhurji & Paratha', d: '3-egg bhurji, 2 light parathas, fruit', img: 'omelette' },
      pre: { n: 'Banana & Jam Toast', d: '1 banana + toast with jam', img: 'toast' },
      post: { n: 'Chicken Rice Bowl', d: '150 g chicken, 2 cups rice, vegetables', img: 'chickenRice' },
      snack: { n: 'Trail Mix & Buttermilk', d: 'Trail mix + 1 glass buttermilk', img: 'nuts' },
      dinner: { n: 'Egg Curry & Rotis', d: '3-egg curry, rotis, mixed vegetables', img: 'curryRice' },
    },
  },
  vegan: {
    gain: {
      breakfast: { n: 'Tofu Scramble & Rotis', d: '200 g tofu scramble, 3 rotis, soy milk', img: 'tofu' },
      pre: { n: 'Peanut-Butter Toast', d: '1 banana + peanut butter toast', img: 'toast' },
      post: { n: 'Pea-Protein Shake & Poha', d: 'Pea-protein shake + poha with peanuts', img: 'shake' },
      snack: { n: 'Roasted Chana & Almonds', d: '40 g roasted chana + 15 almonds', img: 'nuts' },
      dinner: { n: 'Soya Chunk Curry & Rice', d: '60 g (dry) soya chunks curry, rice, dal', img: 'curryRice' },
    },
    loss: {
      breakfast: { n: 'Besan Veggie Chilla', d: '2 besan chillas with veggies + green chutney', img: 'thali' },
      pre: { n: 'Apple & Black Coffee', d: '1 apple, 1 cup black coffee', img: 'fruit' },
      post: { n: 'Pea-Protein Shake', d: 'Pea-protein shake + cucumber salad', img: 'shake' },
      snack: { n: 'Sprouts Chaat', d: 'Mixed sprouts, onion, tomato, lemon', img: 'sprouts' },
      dinner: { n: 'Tofu Stir-Fry & Quinoa', d: '150 g tofu stir-fry, ½ cup quinoa, greens', img: 'tofu' },
    },
    endurance: {
      breakfast: { n: 'Soy-Milk Oats', d: 'Oats with soy milk, banana, flax & dates', img: 'oats' },
      pre: { n: 'Upma & Coconut Water', d: '1.5 cups upma + 1 coconut water', img: 'thali' },
      post: { n: 'Banana Soy Smoothie', d: 'Soy milk smoothie with banana + sweet potato', img: 'shake' },
      snack: { n: 'Peanut Chikki & Fruit', d: '1 peanut chikki + seasonal fruit', img: 'fruit' },
      dinner: { n: 'Chickpea Curry & Rice', d: 'Chickpea curry, brown rice, sautéed spinach', img: 'curryRice' },
    },
  },
};

const MACROS = {
  // kcal per kg bodyweight, protein g/kg, carb share, fat share of remaining kcal
  gain: { kcal: 38, protein: 2.0, carbShare: 0.65 },
  loss: { kcal: 26, protein: 2.2, carbShare: 0.5 },
  endurance: { kcal: 40, protein: 1.6, carbShare: 0.72 },
};

const LEVEL_SCALE = { beginner: 0.95, intermediate: 1.0, advanced: 1.08 };

const SPLITS = {
  beginner: [
    { day: 'Mon', focus: 'Full Body A', exercises: [['Goblet Squat', 3, '10'], ['Dumbbell Bench Press', 3, '10'], ['Seated Cable Row', 3, '12'], ['Plank', 3, '30 s']] },
    { day: 'Wed', focus: 'Full Body B', exercises: [['Romanian Deadlift (DB)', 3, '10'], ['Lat Pulldown', 3, '12'], ['Seated DB Shoulder Press', 3, '10'], ['Dead Bug', 3, '10/side']] },
    { day: 'Fri', focus: 'Full Body C', exercises: [['Leg Press', 3, '12'], ['Incline Push-up', 3, '8–12'], ['Chest-supported Row', 3, '12'], ['Glute Bridge', 3, '15']] },
  ],
  intermediate: [
    { day: 'Mon', focus: 'Upper (Strength)', exercises: [['Barbell Bench Press', 4, '6–8'], ['Barbell Row', 4, '6–8'], ['Overhead Press', 3, '8'], ['Pull-ups', 3, 'AMRAP']] },
    { day: 'Tue', focus: 'Lower (Strength)', exercises: [['Back Squat', 4, '5–6'], ['Romanian Deadlift', 3, '8'], ['Walking Lunge', 3, '10/leg'], ['Hanging Knee Raise', 3, '12']] },
    { day: 'Thu', focus: 'Upper (Volume)', exercises: [['Incline DB Press', 4, '10–12'], ['Lat Pulldown', 4, '10–12'], ['Cable Lateral Raise', 3, '15'], ['Cable Curl + Pushdown', 3, '12']] },
    { day: 'Fri', focus: 'Lower (Volume)', exercises: [['Front Squat', 3, '8'], ['Hip Thrust', 4, '10'], ['Leg Curl', 3, '12'], ['Standing Calf Raise', 4, '15']] },
  ],
  advanced: [
    { day: 'Mon', focus: 'Push A', exercises: [['Bench Press', 5, '3–5'], ['Weighted Dip', 3, '6–8'], ['DB Shoulder Press', 3, '8–10'], ['Cable Fly', 3, '12–15']] },
    { day: 'Tue', focus: 'Pull A', exercises: [['Deadlift', 4, '3–5'], ['Weighted Pull-up', 4, '5–6'], ['Pendlay Row', 3, '8'], ['Face Pull', 3, '15']] },
    { day: 'Wed', focus: 'Legs A', exercises: [['Back Squat', 5, '3–5'], ['Bulgarian Split Squat', 3, '8/leg'], ['Nordic Curl', 3, '5'], ['Ab Wheel', 3, '10']] },
    { day: 'Thu', focus: 'Push B', exercises: [['Incline Bench', 4, '6–8'], ['Arnold Press', 3, '10'], ['Machine Chest Press', 3, '12'], ['Lateral Raise', 4, '15']] },
    { day: 'Fri', focus: 'Pull B', exercises: [['Rack Pull', 3, '5'], ['Chest-supported Row', 4, '10'], ['Single-arm Pulldown', 3, '12'], ['Hammer Curl', 3, '12']] },
    { day: 'Sat', focus: 'Legs B', exercises: [['Front Squat', 4, '6'], ['Hip Thrust', 4, '8'], ['Leg Extension + Curl', 3, '15'], ['Weighted Plank', 3, '45 s']] },
  ],
};

const GOAL_MODS = {
  gain: {
    rest: { beginner: '90 s', intermediate: '2 min', advanced: '2–3 min' },
    finisher: null,
    overload: [
      'Double progression: hit the top of the rep range on all sets, then add 2.5 kg (upper) or 5 kg (lower).',
      'Keep 1–3 reps in reserve on most sets; take only the last set of isolation work to failure.',
      'Deload every 6–8 weeks.',
    ],
  },
  loss: {
    rest: { beginner: '60 s', intermediate: '75–90 s', advanced: '90 s–2 min' },
    finisher: { beginner: '10 min incline walk', intermediate: '12 min bike intervals (30s hard / 60s easy)', advanced: '15 min sled push / rower intervals' },
    overload: [
      'Maintain your loads — holding strength in a deficit is a win.',
      'Add steps first (+1,000/day per week) before adding cardio sessions.',
      'If weight stalls 2+ weeks, drop 150 kcal or add one 20 min Zone 2 session.',
    ],
  },
  endurance: {
    rest: { beginner: '60 s', intermediate: '60–75 s', advanced: '60–90 s' },
    finisher: { beginner: '20 min Zone 2 (conversational pace)', intermediate: '30 min Zone 2 + 4 × 30 s strides', advanced: '40 min tempo or 6 × 3 min threshold intervals' },
    overload: [
      'Increase weekly cardio volume by no more than 10% per week.',
      'Keep 80% of cardio easy (Zone 2) and 20% hard.',
      'Lifting volume is reduced by one set per exercise; add load slowly so legs stay fresh for runs.',
    ],
  },
};

export const generatePlan = ({ level, goal, diet, weightKg = 70 }) => {
  const m = MACROS[goal];
  const scale = LEVEL_SCALE[level];
  const kcal = Math.round((m.kcal * weightKg * scale) / 10) * 10;
  const protein = Math.round(m.protein * weightKg);
  const proteinKcal = protein * 4;
  const carbs = Math.round(((kcal - proteinKcal) * m.carbShare) / 4);
  const fat = Math.round(((kcal - proteinKcal) * (1 - m.carbShare)) / 9);
  const water = (weightKg * 0.035 + (goal === 'endurance' ? 1 : 0.5)).toFixed(1);

  const meals = MEALS[diet][goal];
  const mods = GOAL_MODS[goal];
  const split = SPLITS[level].map((d) => ({
    ...d,
    rest: mods.rest[level],
    // Endurance athletes drop one set per lift to leave energy for cardio work.
    exercises: goal === 'endurance' ? d.exercises.map(([n, s, r]) => [n, Math.max(2, s - 1), r]) : d.exercises,
    finisher: mods.finisher ? mods.finisher[level] : null,
  }));

  return {
    macros: { kcal, protein, carbs, fat, water },
    meals: [
      { slot: 'Breakfast', time: '7:30 AM', ...meals.breakfast },
      { slot: 'Pre-Workout', time: '60–90 min before', ...meals.pre },
      { slot: 'Post-Workout', time: 'Within 2 h after', ...meals.post },
      { slot: 'Evening Snack', time: '5:00 PM', ...meals.snack },
      { slot: 'Dinner', time: '8:30 PM', ...meals.dinner },
      {
        slot: 'Hydration',
        time: 'All day',
        n: `${water} L Water Daily`,
        d: `${goal !== 'loss' ? 'Add electrolytes on training days. ' : ''}Drink 500 ml in the 2 h before training.`,
        img: 'water',
      },
    ],
    split,
    overload: mods.overload,
  };
};

// ---------------------------------------------------------------------------
// Form option lists
// ---------------------------------------------------------------------------
export const COMPLAINT_CATEGORIES = ['Equipment Repair', 'Hygiene & Locker Rooms', 'Trainer Feedback', 'Billing', 'Crowd / AC'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
