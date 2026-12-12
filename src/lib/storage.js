// ============================================================================
// APEX // localStorage persistence (zero backend)
// Collections: trials, advisories, equipment, complaints, reservations
// ============================================================================

const KEY = 'apex-lab-db-v1';
const listeners = new Set();

const daysAgo = (n, h = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(h, 15, 0, 0);
  return d.toISOString();
};

export const COLLECTIONS = {
  trials: { label: 'Trial Signups & Memberships', prefix: 'TRL' },
  advisories: { label: 'Coach Advisory Questions', prefix: 'ADV' },
  equipment: { label: 'Equipment Requests', prefix: 'EQP' },
  complaints: { label: 'Member Complaints', prefix: 'APX' },
};

const SEED = () => ({
  trials: [
    { id: 'TRL-4821', createdAt: daysAgo(1, 9), status: 'New', name: 'Ananya Iyer', phone: '9845012345', email: 'ananya.i@example.com', plan: 'Quarterly Transformation', billing: 'monthly', preferredTime: 'Morning (6–9 AM)', goal: 'Fat loss after pregnancy' },
    { id: 'TRL-3307', createdAt: daysAgo(3, 18), status: 'Contacted', name: 'Karthik Reddy', phone: '9900112233', email: 'karthik.r@example.com', plan: 'Annual Pro + PT', billing: 'annual', preferredTime: 'Evening (6–9 PM)', goal: 'Powerlifting meet prep' },
  ],
  advisories: [
    { id: 'ADV-1190', createdAt: daysAgo(2, 21), status: 'New', name: 'Meera J.', email: 'meera.j@example.com', topic: 'Injury Prevention', question: 'I get lower back pain after deadlifts. Should I stop or change my form?' },
    { id: 'ADV-1174', createdAt: daysAgo(5, 8), status: 'Answered', name: 'Rahul P.', email: 'rahul.p@example.com', topic: 'Nutrition', question: 'Vegetarian, 68 kg. How do I hit 130 g protein without whey?' },
  ],
  equipment: [
    { id: 'EQP-0412', createdAt: daysAgo(4, 19), status: 'Under Review', name: 'Siddharth', item: 'Reverse Hyperextension Machine', reason: 'Lower back rehab and posterior chain work', votes: 14 },
    { id: 'EQP-0398', createdAt: daysAgo(9, 7), status: 'Approved', name: 'Fatima K.', item: 'Assault Bike (2 units)', reason: 'HIIT classes have only one bike and a queue forms', votes: 31 },
  ],
  complaints: [
    { id: 'APX-7731', createdAt: daysAgo(0, 7), status: 'Open', category: 'Hygiene & Locker Rooms', priority: 'High', anonymous: false, name: 'Neha S.', contact: 'neha.s@example.com', message: 'Women’s shower #3 drain is blocked since yesterday morning.' },
    { id: 'APX-7702', createdAt: daysAgo(2, 20), status: 'In Progress', category: 'Equipment Repair', priority: 'Medium', anonymous: true, name: 'Anonymous', contact: '', message: 'Cable crossover left pulley makes a grinding noise at the top of the stack.' },
    { id: 'APX-7655', createdAt: daysAgo(6, 19), status: 'Resolved', category: 'Crowd / AC', priority: 'Low', anonymous: false, name: 'Imran A.', contact: '9811122233', message: 'AC near the squat racks is too weak during the 7 PM peak.' },
  ],
  reservations: [],
});

const safeParse = (raw) => {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const read = () => {
  let db = null;
  try {
    db = safeParse(window.localStorage.getItem(KEY));
  } catch {
    db = null;
  }
  if (!db) {
    db = SEED();
    write(db);
  }
  return db;
};

let memoryFallback = null;

function write(db) {
  memoryFallback = db;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    // Private mode / storage full: keep data in memory for this session.
  }
  listeners.forEach((fn) => fn(db));
}

export const getDB = () => {
  try {
    return read();
  } catch {
    return memoryFallback || SEED();
  }
};

export const makeTicketId = (prefix) => {
  const db = getDB();
  const used = new Set(Object.values(db).flat().map((r) => r.id));
  let id;
  do {
    id = `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
  } while (used.has(id));
  return id;
};

export const list = (collection) => [...(getDB()[collection] || [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export const create = (collection, data) => {
  const db = getDB();
  const prefix = COLLECTIONS[collection]?.prefix || 'REC';
  const record = { id: makeTicketId(prefix), createdAt: new Date().toISOString(), status: 'New', ...data };
  if (collection === 'complaints') record.status = 'Open';
  db[collection] = [record, ...(db[collection] || [])];
  write(db);
  return record;
};

export const update = (collection, id, patch) => {
  const db = getDB();
  db[collection] = (db[collection] || []).map((r) => (r.id === id ? { ...r, ...patch } : r));
  write(db);
};

export const remove = (collection, id) => {
  const db = getDB();
  db[collection] = (db[collection] || []).filter((r) => r.id !== id);
  write(db);
};

// Class reservations are stored as a simple list of class ids for this browser.
export const getReservations = () => getDB().reservations || [];
export const toggleReservation = (classId) => {
  const db = getDB();
  const set = new Set(db.reservations || []);
  if (set.has(classId)) set.delete(classId);
  else set.add(classId);
  db.reservations = [...set];
  write(db);
  return set.has(classId);
};

export const resetDemo = () => write(SEED());

export const subscribe = (fn) => {
  listeners.add(fn);
  const onStorage = (e) => e.key === KEY && fn(getDB());
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', onStorage);
  };
};

// ---------------------------------------------------------------------------
// Forwarding helpers for confirmation cards
// ---------------------------------------------------------------------------
export const recordToText = (title, record) => {
  const skip = new Set(['createdAt', 'status', 'anonymous']);
  const lines = Object.entries(record)
    .filter(([k, v]) => !skip.has(k) && v !== '' && v !== undefined && v !== null)
    .map(([k, v]) => `${k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())}: ${v}`);
  return `APEX // ${title}\n${lines.join('\n')}\nSubmitted: ${new Date(record.createdAt).toLocaleString()}`;
};

export const whatsappLink = (phone, text) => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
export const mailtoLink = (email, subject, body) =>
  `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
