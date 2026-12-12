// ============================================================================
// APEX // Media library (photos + videos)
// ----------------------------------------------------------------------------
// Defaults are free stock files hot-linked from Pexels (videos) and Unsplash
// (photos). To use your OWN gym footage, put files in /public/media/ and
// replace any URL below with a local path, e.g. '/media/bench-press.mp4'.
// Local files load faster and never break, so swap them in before launch.
// If any file fails to load, the site falls back gracefully (poster image,
// SVG drawing or gradient) — nothing shows as a broken box.
// ============================================================================

const unsplash = (id, w = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;
const pexelsPoster = (id) => `https://images.pexels.com/videos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1280`;

// ---------------------------------------------------------------------------
// Videos (muted, looping background / demo clips)
// ---------------------------------------------------------------------------
export const VIDEOS = {
  benchPress: {
    src: 'https://videos.pexels.com/video-files/5320001/5320001-uhd_2560_1440_25fps.mp4',
    poster: pexelsPoster(5320001),
    label: 'Bench press · Rack 02',
  },
  cable: {
    src: 'https://videos.pexels.com/video-files/35585658/15079690_1080_1920_30fps.mp4',
    poster: unsplash('photo-1790094180750-188588292d9b', 800),
    label: 'Cable work · Station C4',
  },
  dumbbells: {
    src: 'https://videos.pexels.com/video-files/35585667/15079739_1920_1080_30fps.mp4',
    poster: unsplash('photo-1576678927484-cc907957088c', 1280),
    label: 'Dumbbell press · Iron Grid',
  },
  recovery: {
    src: 'https://videos.pexels.com/video-files/6390162/6390162-uhd_1440_2560_25fps.mp4',
    poster: pexelsPoster(6390162),
    label: 'Recovery zone · Percussion',
  },
  machine: {
    src: 'https://videos.pexels.com/video-files/39347711/16748040_2560_1440_25fps.mp4',
    poster: unsplash('photo-1784798228092-659924b1a15b', 1600),
    label: 'Main floor',
  },
  classTrainer: {
    src: 'https://videos.pexels.com/video-files/6326788/6326788-hd_1080_1920_25fps.mp4',
    poster: pexelsPoster(6326788),
    label: 'Group class',
  },
  barbell: {
    src: 'https://videos.pexels.com/video-files/5837708/5837708-uhd_2560_1440_24fps.mp4',
    poster: pexelsPoster(5837708),
    label: 'Strength block',
  },
  deadlift: {
    src: 'https://videos.pexels.com/video-files/9778003/9778003-uhd_2560_1440_25fps.mp4',
    poster: pexelsPoster(9778003),
    label: 'Deadlift platform',
  },
  athlete: {
    src: 'https://videos.pexels.com/video-files/4686178/4686178-hd_1080_1920_30fps.mp4',
    poster: pexelsPoster(4686178),
    label: 'Member session',
  },
};

// Which clip plays in the 3D stage "live floor cam" card for each machine.
export const MACHINE_VIDEOS = {
  rack: VIDEOS.benchPress,
  cable: VIDEOS.cable,
  dumbbell: VIDEOS.dumbbells,
  cryo: VIDEOS.recovery,
  default: VIDEOS.machine,
};

// Section backgrounds (video + fallback image). Set video to null to use the image only.
export const SECTION_MEDIA = {
  equipment: { video: VIDEOS.machine, image: unsplash('photo-1623874514711-0f321325f318', 1920) },
  classes: { video: null, image: unsplash('photo-1549576490-b0b4831ef60a', 1920) },
  coaches: { video: VIDEOS.classTrainer, image: unsplash('photo-1554284126-aa88f22d8b74', 1920) },
  planner: { video: null, image: unsplash('photo-1789991894901-440c1f00edb3', 1920) },
  transformations: { video: VIDEOS.barbell, image: unsplash('photo-1534438327276-14e5300c3a48', 1920) },
  pricing: { video: VIDEOS.deadlift, image: unsplash('photo-1571902943202-507ec2618e8f', 1920) },
  support: { video: VIDEOS.dumbbells, image: unsplash('photo-1778828494354-9b717d36dc99', 1920) },
};

// ---------------------------------------------------------------------------
// Equipment photos (gallery cards)
// ---------------------------------------------------------------------------
export const EQUIPMENT_PHOTOS = {
  rack: unsplash('photo-1784798228092-659924b1a15b', 900),
  cable: unsplash('photo-1790094180750-188588292d9b', 900),
  dumbbell: unsplash('photo-1576678927484-cc907957088c', 900),
  cryo: unsplash('photo-1611876385431-698f12fa9f3a', 900),
  treadmill: unsplash('photo-1648995361141-30676a75fd27', 900),
  rower: unsplash('photo-1519505907962-0a6cb0167c73', 900),
};

// ---------------------------------------------------------------------------
// Food photos (diet chart)
// ---------------------------------------------------------------------------
export const FOOD_PHOTOS = {
  paneer: unsplash('photo-1781332146569-9c5093bc2ca5', 600),
  curryRice: unsplash('photo-1631452180519-c014fe946bc7', 600),
  dalRice: unsplash('photo-1788603092417-a01e665e0ab2', 600),
  thali: unsplash('photo-1789991894901-440c1f00edb3', 600),
  oats: unsplash('photo-1654923064926-be7e64267a31', 600),
  omelette: unsplash('photo-1510693206972-df098062cb71', 600),
  eggs: unsplash('photo-1760192716247-382af2aa9b35', 600),
  chickenRice: unsplash('photo-1772693471187-6e7d364f99ee', 600),
  fishCurry: unsplash('photo-1761314036779-84078bec535c', 600),
  tofu: unsplash('photo-1758293121435-396ed31ebcf4', 600),
  shake: unsplash('photo-1579954115545-a95591f28bfc', 600),
  toast: unsplash('photo-1610858631025-0f2d6b6e773b', 600),
  nuts: unsplash('photo-1671981200629-014c03829abb', 600),
  yogurt: unsplash('photo-1517422361159-d84fd5600d22', 600),
  salad: unsplash('photo-1622732777601-e744c3401d44', 600),
  sprouts: unsplash('photo-1577110563838-e408b455c91d', 600),
  fruit: unsplash('photo-1498507297833-5373e346b4e0', 600),
  water: unsplash('photo-1649888254873-d9870ee286ee', 600),
};

// ---------------------------------------------------------------------------
// Floating gallery strip in the contact footer
// ---------------------------------------------------------------------------
export const FOOTER_GALLERY = [
  { src: unsplash('photo-1534438327276-14e5300c3a48', 700), alt: 'Training floor with equipment' },
  { src: unsplash('photo-1576678927484-cc907957088c', 700), alt: 'Dumbbell rack' },
  { src: unsplash('photo-1549576490-b0b4831ef60a', 700), alt: 'Group workout' },
  { src: unsplash('photo-1784798228092-659924b1a15b', 700), alt: 'Power rack and barbells' },
  { src: unsplash('photo-1590487988256-9ed24133863e', 700), alt: 'Equipment in black and white' },
  { src: unsplash('photo-1554284126-aa88f22d8b74', 700), alt: 'Three people lifting barbells' },
  { src: unsplash('photo-1623874514711-0f321325f318', 700), alt: 'Industrial gym interior' },
  { src: unsplash('photo-1648995361141-30676a75fd27', 700), alt: 'Running on a treadmill' },
];

export const SOCIAL_LINKS = [
  { label: 'Instagram', href: 'https://instagram.com/' },
  { label: 'YouTube', href: 'https://youtube.com/' },
  { label: 'WhatsApp', href: 'https://wa.me/919876543210' },
  { label: 'Google Maps', href: 'https://maps.google.com/?q=MG+Road+Bengaluru' },
];
