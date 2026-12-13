# APEX // AI-Powered Fitness & Biomechanics Lab

A 3D, scroll-driven gym website built with **Vite + React 18, Three.js, @react-three/fiber, @react-three/drei, GSAP ScrollTrigger, Tailwind CSS and Lucide icons**.

It is a **100% static site with no backend**. All forms save to the browser's `localStorage`, and members can forward any submission to the owner by **WhatsApp or email** with one click.
 Live link of the website : "https://apex-gym-7wiz.onrender.com"
---

## Features

| Section | What it does |
| --- | --- |
| Hero + Facility Status | Live Open/Closed badge, today's hours, live crowd % and an hourly occupancy chart for every day, with the quietest slots highlighted |
| 3D Biomechanics Stage | Pinned canvas with four procedural PBR machines: power rack with knurled Olympic bar, AI cable crossover, dumbbell/kettlebell rack and cryo-pod. Scrolling tours the machines. Clicking a muscle group (or a machine) orbits the camera, highlights the machine, animates it and shows a floating `<Html>` callout |
| Themes | Cyber Volt Dark / Titanium Daylight / Infrared Recovery. Each switches the UI CSS variables and smoothly lerps the 3D lighting, fog and background |
| Equipment Gallery | Spec cards with SVG previews, target muscles and safety features, plus a **Request New Equipment** form |
| Class Timetable | Day and type filters, intensity meter, live spots left and a one-tap **Reserve Spot** button |
| Coaches Desk | Trainer cards, consultation booking, five science-backed guides (including a supplement medical-clearance note) and an **Ask the Head Coach** form |
| Diet & Workout Generator | Level × Goal × Diet → meal chart, macros, hydration, weekly split and overload rules. Includes a BMI / BMR / TDEE / protein calculator (Mifflin-St Jeor) |
| Transformations & Pricing | Measured case studies, a Monthly/Annual toggle and a **Book Free Trial / Join Now** modal |
| Complaint Desk | Categories, priority, an anonymous toggle, `APX-XXXX` ticket IDs and ticket lookup |
| Facility Admin View | Footer button, **PIN `1234`**. Shows all trials, questions, requests and complaints. Staff can change status, delete entries, WhatsApp a member or **Reset Demo Data** |

---

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build -> dist/
npm run preview    # serve the build
```

Requires Node 18+.

---

## Deploy on Render (Static Site) in 3 steps

1. **Push to GitHub**
   ```bash
   git init && git add . && git commit -m "APEX gym site"
   git branch -M main
   git remote add origin https://github.com/<you>/apex-gym.git
   git push -u origin main
   ```
2. **Create the site.** In the Render dashboard, choose **New → Static Site** and connect the repo.
3. **Settings**
   - Build Command: `npm install && npm run build`
   - Publish Directory: `dist`
   - Click **Create Static Site**.

`public/_redirects` (`/* /index.html 200`) is copied into `dist/`, so client-side routes never 404. You can also add the same rule in Render under **Redirects/Rewrites** (Source `/*`, Destination `/index.html`, Action **Rewrite**).

---

## Customise

- **Gym details, owner WhatsApp and email:** edit `GYM` in `src/data/gymData.js`. `ownerWhatsApp` is the country code plus number, digits only (for example `919876543210`).
- **Hours, crowd data, classes, trainers, pricing, meal and workout charts:** also in `src/data/gymData.js`.
- **Admin PIN:** `ADMIN_PIN` in `src/components/FormsAndAdmin.jsx`.
  > This is a demo lock only. The PIN ships in the client JavaScript, and all data stays in each visitor's own browser. For real multi-device admin access, add a backend later.
- **Seed data:** `SEED()` in `src/lib/storage.js`.
- **Colours and themes:** the CSS variables in `src/index.css` and the scene colours in `src/lib/theme.jsx`.

### Photos & videos (real media)

All photos and videos are listed in **`src/data/media.js`**:

| Where | Setting |
| --- | --- |
| 3D stage "Floor cam" clip per machine | `MACHINE_VIDEOS` |
| Section backgrounds (video + fallback photo) | `SECTION_MEDIA` |
| Equipment card photos | `EQUIPMENT_PHOTOS` |
| Diet chart food photos | `FOOD_PHOTOS` (each meal's `img` key in `gymData.js`) |
| Floating photo strip in the contact footer | `FOOTER_GALLERY` |

The defaults are free stock files linked from **Pexels** (videos) and **Unsplash** (photos). To use your own gym's footage, put the files in `public/media/` and change the URL, for example `src: '/media/bench-press.mp4'`. Local files load faster and can't disappear.

Videos load only when they're close to the screen and pause when they scroll away. Visitors with *Reduce motion* or *Data Saver* turned on see the still poster image. If a file fails to load, the site shows the poster, the SVG drawing or a gradient instead.

### Pixel-dissolve text

The hero headline and the giant footer wordmark use `src/components/PixelText.jsx`. Change the text with the `lines` prop, the effect size with `radius`, and the pixel size with `gap`.

### Swapping in real `.glb` models

1. Put the model in `public/models/`, for example `public/models/rack.glb`.
2. In `src/components/SceneCanvas.jsx`, set the `glb` field in `MACHINES`:
   ```js
   { id: 'rack', name: 'Biomechanical Power Rack', angle: 0, glb: '/models/rack.glb' },
   ```
   `<Machine>` loads it with drei's `useGLTF` and shows the procedural model while it loads. Use `glbScale` if the model's units aren't metres.

---

## Project structure

```
public/
  _redirects            SPA rewrite for Render
  favicon.svg
src/
  App.jsx               Layout and all sections
  main.jsx
  index.css             Tailwind + theme variables
  lib/
    storage.js          localStorage CRUD, seed data, ticket IDs, WhatsApp/email links
    theme.jsx           Theme context (UI + 3D scene colours)
  data/
    gymData.js          Hours, crowd, equipment, trainers, classes, pricing, plan generator
  components/
    SceneCanvas.jsx     Canvas, Lightformer lighting, camera rig, ScrollTrigger, callouts
    GymEquipment3D.jsx  Procedural PBR machines, telemetry screens, GLB swap
    DietWorkoutMatrix.jsx
    FormsAndAdmin.jsx   Membership modal, forms, confirmation cards, admin drawer
    FacilityStatus.jsx  Open/closed badge and crowd meter
    EquipmentPreview.jsx SVG equipment previews
```

## Notes

- If WebGL isn't available, the 3D stage shows a fallback message and every other feature still works.
- The canvas stops rendering when it is scrolled out of view, to save battery.
- The crowd meter uses typical hourly averages from `CROWD_DATA`. To show real counts, you would need a door sensor or check-in feed.
