# Gidy.ai Profile Page — Frontend React Implementation

A high-fidelity, fully-functional replica of the Gidy.ai profile page built in **React** with zero external UI library dependencies.

---

## Quick Start

```bash
# 1. Create a Vite + React project (if you don't have one)
npm create vite@latest gidy-profile -- --template react
cd gidy-profile

# 2. Drop GidyProfile.jsx into src/
cp GidyProfile.jsx src/GidyProfile.jsx

# 3. In src/main.jsx, replace the default App import:
#    import GidyProfile from './GidyProfile'
#    ReactDOM.createRoot(document.getElementById('root')).render(<GidyProfile />)

# 4. Add Google Fonts to index.html <head>:
#    <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap" rel="stylesheet"/>

# 5. Run
npm install && npm run dev
```

---

## Features Implemented

### Core Requirements
| Requirement | Implementation |
|---|---|
| Frontend Framework | React 18 (hooks, functional components) |
| Profile Data Display | Name, handle, bio, headline, location, avatar, stats, socials |
| Data Persistence | `localStorage` (simulates a REST API / database) |
| Edit Mode | Full modal with 4 tabs: Basic, Socials, Skills, Experience |
| Responsive Design | CSS Grid, flexbox, mobile breakpoints at 740px & 600px |

### Pages / Sections
- **Hero Card** — banner, avatar, name, handle, open-to-work badge, stats, bio, social links
- **Skills & Endorsements** — all skills with endorse buttons
- **Work Experience** — interactive timeline with expand/collapse
- **Sidebar** — about info panel + top-endorsed skills leaderboard

---

## Innovation Features

### 1. 🤝 Skill Endorsement System
**What it does:** Every skill has an "+ Endorse" button. Clicking endorses/un-endorses the skill, updates the counter in real time, and persists across sessions. A leaderboard in the sidebar tracks the top 5 endorsed skills with live progress bars.

**Why I built this:**  
LinkedIn's endorsements are buried and passive. A visible, one-click system surfaced directly on the profile card creates immediate social proof — the kind that recruiters and collaborators notice at a glance. The animated counter and color feedback make the interaction feel rewarding rather than transactional.

### 2. ✦ AI-Powered Bio Generator
**What it does:** Inside the Edit modal → Basic tab, there is an "AI Generate Bio" panel. Clicking "Generate Bio" simulates an API call (1.2s delay), then streams the result character-by-character (typewriter effect) into the panel. The user can apply it directly to their bio field, regenerate for variety, or ignore it entirely.

**Why I built this:**  
Writing a compelling professional bio is the #1 friction point when filling out a profile. A one-click AI suggestion lowers that barrier dramatically, especially for first-time users. The deliberate streaming effect (vs. instant appearance) communicates that something intelligent is happening, building trust in the output before the user reads it.

---

## Architecture

```
GidyProfile.jsx
├── STYLES           — all CSS injected via <style> tag (zero external CSS files)
├── DEFAULT_PROFILE  — mock data (replaces backend API)
├── generateAIBio()  — simulated AI bio generator
│
├── SkillPill        — individual skill with endorse button + pop animation
├── TimelineItem     — work experience entry with expand/collapse
├── AIBioPanel       — AI bio generator with streaming typewriter effect
├── Toast            — success notification
├── EditModal        — full edit form (4 tabs)
│   ├── Basic tab    — name, headline, bio, location, education + AI bio
│   ├── Socials tab  — edit all social links and handles
│   ├── Skills tab   — add / remove skills
│   └── Experience   — edit all timeline entries
│
└── GidyProfile      — main component (root)
```

### Data Flow
```
localStorage ──► useState(profile) ──► UI
     ▲                                  │
     └───── handleSave(updated) ◄───── EditModal
```

### Simulated API Contract
```js
// GET /api/profile
{ name, handle, headline, location, bio, stats, socials, skills, timeline, info }

// PUT /api/profile  (body: full profile object)
// Returns updated profile

// POST /api/skills/:id/endorse
// Returns { endorsed: bool, endorsements: number }
```

---

## Technical Notes

- **Zero external UI dependencies** — all styles written in a single CSS template literal, injected once on mount.
- **Fonts:** Syne (display, geometric sans) + DM Sans (body) — both loaded from Google Fonts.
- **Theming:** CSS custom properties (`--bg`, `--accent`, etc.) toggled via a `.dark` class on the root element. Dark mode preference persisted in `localStorage`.
- **Animations:** CSS keyframe animations for the endorse pop, toast slide-in, modal slide-up, and AI dot bounce. No animation library required.
- **Accessibility:** Semantic HTML (`<header>`, `<main>`, `<h1>`), `title` attributes on icon buttons, keyboard-navigable inputs.

---

## Extending to a Full Stack

When you're ready to add a real backend, replace the `localStorage` calls with `fetch`:

```js
// Load profile
const res = await fetch('/api/profile');
const profile = await res.json();

// Save profile
await fetch('/api/profile', { method: 'PUT', body: JSON.stringify(updated) });

// Endorse skill
await fetch(`/api/skills/${id}/endorse`, { method: 'POST' });

// AI bio (real)
const res = await fetch('/api/ai/bio', { method: 'POST', body: JSON.stringify({ skills, name }) });
```

Suggested stack: **Node.js + Express + PostgreSQL** (or Supabase for a fast start).

---

## Design Decisions

| Decision | Rationale |
|---|---|
| Single-file component | Zero setup friction; easy to demo and review |
| CSS-in-JS via `<style>` | No build config required; portable |
| Syne + DM Sans | Syne's geometric boldness for headings; DM Sans's warmth for body — feels modern without being generic |
| Deep navy banner | Professional, premium — contrasts well in both light and dark mode |
| localStorage as "database" | Matches the assignment's frontend-only constraint while faithfully simulating the full data lifecycle |