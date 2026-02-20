/**
 * GidyProfile.jsx
 * ─────────────────────────────────────────────────────────────────────────────
 * A high-fidelity replica of the Gidy.ai Profile Page built entirely in React.
 *
 * Features:
 *  ✦ Fully editable profile (name, bio, headline, location, social links, skills)
 *  ✦ localStorage-backed data persistence (simulates a backend API)
 *  ✦ Dark / Light mode toggle with persistent preference
 *  ✦ Skill Endorsement system with animated counters          ← INNOVATION #1
 *  ✦ AI-Generated Bio from skill tags (simulated streaming)   ← INNOVATION #2
 *  ✦ Interactive Work Timeline with expand / collapse
 *  ✦ Smooth animations & micro-interactions throughout
 *
 * Usage:  Drop into any Vite/CRA React project as the default export.
 * Fonts:  Add to index.html →
 *   <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap" rel="stylesheet"/>
 */

import { useState, useEffect, useRef, useCallback } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// MOCK DATA  (simulates API response)
// ─────────────────────────────────────────────────────────────────────────────
const DEFAULT_PROFILE = {
  name: "Arjun Mehta",
  handle: "@arjunmehta",
  headline: "Full-Stack Engineer · Open-Source Enthusiast · Builder of Things",
  location: "Bengaluru, India",
  avatar: "",           // empty → shows initials
  bannerGradient: "linear-gradient(135deg,#0f2027 0%,#203a43 50%,#2c5364 100%)",
  bio: "I craft scalable web products from pixel to pipeline. Passionate about DX, performance, and community-driven development. Currently building at the intersection of AI and developer tooling.",
  stats: { followers: 1240, following: 380, projects: 47 },
  socials: [
    { id: 1, icon: "🐙", label: "GitHub",   url: "https://github.com",   handle: "arjunmehta" },
    { id: 2, icon: "💼", label: "LinkedIn",  url: "https://linkedin.com", handle: "arjun-mehta" },
    { id: 3, icon: "🐦", label: "Twitter",   url: "https://twitter.com",  handle: "@arjunbuilds" },
    { id: 4, icon: "🌐", label: "Website",   url: "https://arjun.dev",    handle: "arjun.dev" },
  ],
  skills: [
    { id: 1, name: "React",        category: "Frontend",  endorsements: 42, endorsed: false },
    { id: 2, name: "TypeScript",   category: "Language",  endorsements: 38, endorsed: false },
    { id: 3, name: "Node.js",      category: "Backend",   endorsements: 31, endorsed: false },
    { id: 4, name: "GraphQL",      category: "API",       endorsements: 27, endorsed: false },
    { id: 5, name: "PostgreSQL",   category: "Database",  endorsements: 24, endorsed: false },
    { id: 6, name: "Docker",       category: "DevOps",    endorsements: 19, endorsed: false },
    { id: 7, name: "Next.js",      category: "Frontend",  endorsements: 33, endorsed: false },
    { id: 8, name: "Tailwind CSS", category: "Frontend",  endorsements: 28, endorsed: false },
    { id: 9, name: "AWS",          category: "Cloud",     endorsements: 15, endorsed: false },
    { id: 10,name: "Python",       category: "Language",  endorsements: 21, endorsed: false },
  ],
  timeline: [
    {
      id: 1, role: "Senior Software Engineer", company: "Gidy.ai",
      period: "Jan 2024 – Present", type: "Full-time",
      desc: "Leading the frontend platform team. Architecting a micro-frontend system serving 200k+ monthly users. Introduced design tokens and component library adopted across 4 product squads.",
      current: true,
    },
    {
      id: 2, role: "Software Engineer II", company: "Razorpay",
      period: "Jun 2021 – Dec 2023", type: "Full-time",
      desc: "Built the merchant dashboard's analytics module from scratch — reduced page load time by 62%. Mentored 3 junior engineers and drove migration from CRA to Vite.",
      current: false,
    },
    {
      id: 3, role: "Frontend Developer", company: "Toplyne (YC W21)",
      period: "Jan 2020 – May 2021", type: "Full-time",
      desc: "First frontend hire. Shipped the product's MVP in 8 weeks. Established the React + TypeScript codebase, CI/CD pipeline, and Storybook component library.",
      current: false,
    },
    {
      id: 4, role: "Open-Source Contributor", company: "Self-directed",
      period: "2018 – Present", type: "Ongoing",
      desc: "Maintainer of 3 npm packages totalling 80k weekly downloads. Core contributor to react-query docs & devtools.",
      current: false,
    },
  ],
  info: {
    available: true,
    experience: "6 Years",
    education: "B.Tech CSE, IIT Bombay",
    languages: "English, Hindi, Kannada",
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// SIMULATED AI BIO GENERATOR
// ─────────────────────────────────────────────────────────────────────────────
const generateAIBio = (skills, name) => {
  const topSkills = skills.slice(0, 5).map((s) => s.name).join(", ");
  const bios = [
    `${name} is a versatile engineer who commands the full stack with expertise in ${topSkills}. Known for writing production-grade code that's as readable as it is robust, they bring both depth and breadth to every project they touch.`,
    `With a flair for ${topSkills}, ${name} architects solutions that scale effortlessly from prototype to production. Their open-source contributions speak for themselves — community-driven by nature, meticulous by habit.`,
    `${name} blends strong fundamentals in ${topSkills} with a product-first mindset. Whether optimising a critical render path or designing an elegant API, they bring clarity and craft to every layer of the stack.`,
  ];
  return bios[Math.floor(Math.random() * bios.length)];
};

// ─────────────────────────────────────────────────────────────────────────────
// STYLES  (CSS-in-JS via <style> tag injected once)
// ─────────────────────────────────────────────────────────────────────────────
const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

.gidy-root{
  --bg:#f0ede8;--surface:#ffffff;--surface2:#f5f2ee;--border:#e4dfd8;
  --text:#18150f;--text2:#6b6158;--text3:#a09488;
  --accent:#1a6ef5;--accent-h:#1557c8;--accent-light:#e8f0fe;
  --green:#16a34a;--green-light:#dcfce7;
  --red:#dc2626;--red-light:#fee2e2;
  --tag:#edeae4;--shadow:0 1px 8px rgba(0,0,0,.07);
  --shadow-lg:0 8px 40px rgba(0,0,0,.14);--radius:14px;
  --dur:.22s;--ease:cubic-bezier(.4,0,.2,1);
  font-family:'DM Sans',sans-serif;background:var(--bg);
  color:var(--text);min-height:100vh;transition:background var(--dur) var(--ease);
}
.gidy-root.dark{
  --bg:#0e0d0b;--surface:#171512;--surface2:#1f1d1a;--border:#2c2926;
  --text:#f0ece6;--text2:#9e9690;--text3:#5e5a55;
  --accent:#4f91ff;--accent-h:#3b7fee;--accent-light:#0f1f3d;
  --green:#22c55e;--green-light:#052e16;
  --tag:#1f1d1a;--shadow:0 1px 8px rgba(0,0,0,.3);--shadow-lg:0 8px 40px rgba(0,0,0,.5);
}

/* ── TOPBAR ── */
.g-topbar{
  position:sticky;top:0;z-index:200;
  background:var(--surface);border-bottom:1px solid var(--border);
  padding:0 24px;height:54px;display:flex;align-items:center;
  justify-content:space-between;transition:background var(--dur) var(--ease);
  backdrop-filter:blur(12px);
}
.g-logo{font-family:'Syne',sans-serif;font-size:1.25rem;font-weight:800;
  letter-spacing:-.5px;color:var(--text);}
.g-logo em{color:var(--accent);font-style:normal;}
.g-topbar-r{display:flex;gap:8px;align-items:center;}

/* ── BUTTONS ── */
.btn{display:inline-flex;align-items:center;gap:6px;padding:7px 16px;
  border-radius:9px;font-size:.85rem;font-family:'DM Sans',sans-serif;
  font-weight:500;cursor:pointer;border:none;transition:all var(--dur) var(--ease);
  text-decoration:none;white-space:nowrap;}
.btn-primary{background:var(--accent);color:#fff;}
.btn-primary:hover{background:var(--accent-h);transform:translateY(-1px);
  box-shadow:0 4px 16px rgba(26,110,245,.35);}
.btn-ghost{background:transparent;color:var(--text2);border:1px solid var(--border);}
.btn-ghost:hover{background:var(--surface2);color:var(--text);}
.btn-sm{padding:5px 12px;font-size:.78rem;border-radius:8px;}
.btn-icon{background:var(--surface2);color:var(--text2);border:1px solid var(--border);
  width:34px;height:34px;border-radius:9px;display:flex;align-items:center;
  justify-content:center;cursor:pointer;font-size:.95rem;
  transition:all var(--dur) var(--ease);}
.btn-icon:hover{background:var(--border);color:var(--text);}

/* ── PAGE ── */
.g-page{margin:0 auto;padding:24px 18px 80px;}

/* ── HERO ── */
.g-hero{background:var(--surface);border:1px solid var(--border);
  border-radius:var(--radius);overflow:hidden;box-shadow:var(--shadow);
  margin-bottom:20px;transition:background var(--dur) var(--ease);}
.g-banner{height:148px;position:relative;overflow:hidden;}
.g-banner-img{width:100%;height:100%;object-fit:cover;}
.g-banner-overlay{position:absolute;inset:0;background:rgba(0,0,0,.18);}
.g-banner-edit{position:absolute;top:10px;right:10px;background:rgba(0,0,0,.45);
  border:none;border-radius:8px;color:#fff;font-size:.72rem;padding:5px 10px;
  cursor:pointer;backdrop-filter:blur(6px);display:flex;align-items:center;gap:5px;
  transition:background var(--dur);}
.g-banner-edit:hover{background:rgba(0,0,0,.65);}

.g-hero-body{padding:0 28px 28px;position:relative;}
.g-avatar-wrap{position:relative;display:inline-block;margin-top:-52px;margin-bottom:10px;}
.g-avatar{width:100px;height:100px;border-radius:50%;border:4px solid var(--surface);
  background:linear-gradient(135deg,#1a6ef5 0%,#06b6d4 100%);
  display:flex;align-items:center;justify-content:center;
  font-family:'Syne',sans-serif;font-size:2.1rem;font-weight:800;color:#fff;
  overflow:hidden;transition:border-color var(--dur) var(--ease);}
.g-avatar img{width:100%;height:100%;object-fit:cover;}
.g-avatar-edit{position:absolute;bottom:3px;right:3px;background:var(--accent);
  border:2px solid var(--surface);color:#fff;border-radius:50%;
  width:26px;height:26px;display:flex;align-items:center;justify-content:center;
  cursor:pointer;font-size:.7rem;transition:all var(--dur) var(--ease);}
.g-avatar-edit:hover{background:var(--accent-h);transform:scale(1.12);}

.g-hero-top{display:flex;justify-content:space-between;align-items:flex-start;
  flex-wrap:wrap;gap:12px;}
.g-hero-left{}
.g-name{font-family:'Syne',sans-serif;font-size:1.7rem;font-weight:800;line-height:1.1;}
.g-handle{color:var(--text3);font-size:.875rem;margin-top:3px;}
.g-headline{color:var(--text2);font-size:.95rem;margin:8px 0 5px;font-weight:400;}
.g-location{display:flex;align-items:center;gap:5px;color:var(--text3);font-size:.82rem;}
.g-avail{display:inline-flex;align-items:center;gap:5px;
  background:var(--green-light);color:var(--green);
  font-size:.72rem;font-weight:600;padding:3px 9px;border-radius:20px;margin-left:8px;}
.g-avail-dot{width:6px;height:6px;border-radius:50%;background:var(--green);
  animation:pulse 1.8s infinite;}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}

.g-stats{display:flex;gap:24px;margin:16px 0 6px;}
.g-stat{text-align:center;}
.g-stat-n{font-family:'Syne',sans-serif;font-size:1.25rem;font-weight:700;}
.g-stat-l{font-size:.72rem;color:var(--text3);margin-top:1px;}

.g-bio{color:var(--text2);font-size:.92rem;line-height:1.7;margin:12px 0 16px;
  max-width:680px;}

.g-socials{display:flex;gap:8px;flex-wrap:wrap;}
.g-social{display:inline-flex;align-items:center;gap:6px;padding:5px 13px;
  border-radius:20px;background:var(--tag);color:var(--text2);font-size:.8rem;
  text-decoration:none;transition:all var(--dur) var(--ease);}
.g-social:hover{background:var(--accent-light);color:var(--accent);}

.g-hero-actions{display:flex;gap:8px;flex-wrap:wrap;}

/* ── GRID ── */
.g-grid{display:grid;grid-template-columns:1fr 300px;gap:20px;}
@media(max-width:740px){.g-grid{grid-template-columns:1fr;}}

/* ── CARD ── */
.g-card{background:var(--surface);border:1px solid var(--border);
  border-radius:var(--radius);padding:22px;box-shadow:var(--shadow);
  margin-bottom:20px;transition:background var(--dur) var(--ease);}
.g-card-hd{display:flex;justify-content:space-between;align-items:center;
  margin-bottom:16px;}
.g-card-title{font-family:'Syne',sans-serif;font-size:1rem;font-weight:700;}
.g-card-subtitle{font-size:.78rem;color:var(--text3);margin-top:2px;}

/* ── SKILLS ── */
.g-skills{display:flex;flex-wrap:wrap;gap:10px;}
.g-skill{background:var(--tag);border-radius:10px;padding:8px 13px;
  display:flex;align-items:center;gap:9px;border:1.5px solid transparent;
  transition:all var(--dur) var(--ease);cursor:default;}
.g-skill:hover{border-color:var(--border);background:var(--surface2);}
.g-skill-name{font-size:.84rem;font-weight:500;}
.g-skill-cat{font-size:.68rem;color:var(--text3);}
.g-endorse-wrap{display:flex;align-items:center;gap:5px;margin-left:4px;}
.g-endorse-btn{background:transparent;border:1.5px solid var(--border);
  color:var(--text3);border-radius:7px;padding:2px 8px;font-size:.72rem;
  font-weight:600;cursor:pointer;transition:all var(--dur) var(--ease);
  display:flex;align-items:center;gap:4px;font-family:'DM Sans',sans-serif;}
.g-endorse-btn:hover:not(.endorsed){border-color:var(--green);color:var(--green);
  background:var(--green-light);}
.g-endorse-btn.endorsed{background:var(--green);border-color:var(--green);color:#fff;}
.g-endorse-count{font-size:.72rem;color:var(--text3);min-width:18px;text-align:center;}

/* Endorse pop animation */
@keyframes pop{0%{transform:scale(1)}50%{transform:scale(1.35)}100%{transform:scale(1)}}
.endorse-pop{animation:pop .3s var(--ease);}

/* ── TIMELINE ── */
.g-timeline{position:relative;padding-left:22px;}
.g-timeline::before{content:'';position:absolute;left:6px;top:8px;bottom:8px;
  width:2px;background:var(--border);border-radius:2px;}
.g-tl-item{position:relative;margin-bottom:22px;cursor:pointer;}
.g-tl-item:last-child{margin-bottom:0;}
.g-tl-dot{position:absolute;left:-22px;top:5px;width:14px;height:14px;
  border-radius:50%;background:var(--accent);border:2.5px solid var(--surface);
  box-shadow:0 0 0 2px var(--accent);transition:transform var(--dur) var(--ease);}
.g-tl-item:hover .g-tl-dot{transform:scale(1.3);}
.g-tl-dot.current{background:var(--green);box-shadow:0 0 0 2px var(--green);}
.g-tl-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;}
.g-tl-role{font-weight:600;font-size:.92rem;}
.g-tl-company{color:var(--accent);font-size:.84rem;font-weight:500;margin-top:1px;}
.g-tl-period{color:var(--text3);font-size:.75rem;white-space:nowrap;}
.g-tl-badge{display:inline-block;font-size:.67rem;padding:2px 7px;
  border-radius:10px;margin-top:4px;font-weight:600;}
.g-tl-badge.ft{background:var(--accent-light);color:var(--accent);}
.g-tl-badge.cur{background:var(--green-light);color:var(--green);}
.g-tl-desc{color:var(--text2);font-size:.84rem;line-height:1.6;margin-top:8px;
  overflow:hidden;transition:max-height .3s var(--ease);max-height:0;}
.g-tl-desc.open{max-height:200px;}
.g-tl-toggle{font-size:.72rem;color:var(--accent);margin-top:5px;user-select:none;}

/* ── SIDEBAR ── */
.g-info-item{display:flex;align-items:center;gap:10px;
  padding:9px 0;border-bottom:1px solid var(--border);font-size:.84rem;}
.g-info-item:last-child{border-bottom:none;}
.g-info-icon{font-size:.95rem;width:22px;text-align:center;flex-shrink:0;}
.g-info-val{font-weight:500;}
.g-info-lbl{color:var(--text3);font-size:.72rem;}

/* ── EDIT MODAL ── */
.g-overlay{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:500;
  display:flex;align-items:center;justify-content:center;padding:18px;
  backdrop-filter:blur(6px);animation:fadeIn .2s ease;}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
.g-modal{background:var(--surface);border-radius:18px;width:100%;max-width:660px;
  max-height:92vh;overflow-y:auto;box-shadow:var(--shadow-lg);padding:32px;
  animation:slideUp .25s var(--ease);
  scrollbar-width:thin;scrollbar-color:var(--border) transparent;}
@keyframes slideUp{from{transform:translateY(18px);opacity:0}to{transform:translateY(0);opacity:1}}
.g-modal h2{font-family:'Syne',sans-serif;font-weight:800;font-size:1.35rem;margin-bottom:6px;}
.g-modal-sub{color:var(--text3);font-size:.82rem;margin-bottom:24px;}
.g-tabs{display:flex;gap:4px;background:var(--surface2);border-radius:10px;padding:4px;margin-bottom:24px;}
.g-tab{flex:1;padding:7px;border:none;border-radius:8px;background:transparent;
  font-family:'DM Sans',sans-serif;font-size:.8rem;font-weight:500;
  color:var(--text2);cursor:pointer;transition:all var(--dur) var(--ease);}
.g-tab.active{background:var(--surface);color:var(--text);box-shadow:var(--shadow);}

.g-fg{margin-bottom:16px;}
.g-label{font-size:.73rem;font-weight:600;color:var(--text3);
  text-transform:uppercase;letter-spacing:.6px;margin-bottom:5px;display:block;}
.g-input,.g-textarea{width:100%;padding:9px 13px;border-radius:9px;
  border:1.5px solid var(--border);background:var(--surface2);
  color:var(--text);font-family:'DM Sans',sans-serif;font-size:.88rem;
  transition:border-color var(--dur) var(--ease);outline:none;}
.g-input:focus,.g-textarea:focus{border-color:var(--accent);}
.g-textarea{resize:vertical;min-height:82px;line-height:1.6;}
.g-2col{display:grid;grid-template-columns:1fr 1fr;gap:14px;}
@media(max-width:500px){.g-2col{grid-template-columns:1fr;}}

.g-modal-footer{display:flex;justify-content:flex-end;gap:10px;
  margin-top:24px;padding-top:20px;border-top:1px solid var(--border);}

/* ── SKILLS EDIT ── */
.g-skill-list-edit{display:flex;flex-direction:column;gap:8px;}
.g-skill-edit-row{display:flex;align-items:center;gap:8px;
  background:var(--surface2);border-radius:9px;padding:8px 12px;}
.g-skill-edit-name{flex:1;font-size:.85rem;font-weight:500;}
.g-skill-edit-cat{font-size:.72rem;color:var(--text3);}
.g-skill-rm{background:none;border:none;color:var(--text3);cursor:pointer;
  font-size:1rem;line-height:1;padding:2px 4px;border-radius:5px;
  transition:color var(--dur);}
.g-skill-rm:hover{color:var(--red);}
.g-add-skill{display:flex;gap:8px;margin-top:10px;}
.g-add-skill .g-input{flex:1;}

/* ── AI BIO ── */
.g-ai-section{margin-top:14px;}
.g-ai-badge{display:inline-flex;align-items:center;gap:5px;
  background:linear-gradient(135deg,#6d28d9,#be185d);color:#fff;
  border-radius:8px;font-size:.7rem;font-weight:700;padding:3px 9px;
  letter-spacing:.3px;}
.g-ai-desc{color:var(--text3);font-size:.78rem;margin:6px 0 10px;line-height:1.5;}
.g-ai-result{background:linear-gradient(135deg,var(--accent-light) 0%,#f3e8ff20 100%);
  border:1.5px solid var(--accent);border-radius:11px;padding:14px;
  font-size:.875rem;line-height:1.7;color:var(--text);margin-top:10px;position:relative;}
.g-ai-dots{display:flex;gap:5px;align-items:center;padding:8px 0;}
.g-ai-dot{width:7px;height:7px;border-radius:50%;background:var(--accent);
  animation:aiDot .8s infinite;}
.g-ai-dot:nth-child(2){animation-delay:.15s;}
.g-ai-dot:nth-child(3){animation-delay:.3s;}
@keyframes aiDot{0%,80%,100%{transform:scale(.65);opacity:.35}40%{transform:scale(1);opacity:1}}
.g-ai-actions{display:flex;gap:8px;margin-top:10px;}
.btn-ai{background:linear-gradient(135deg,#6d28d9,#be185d);color:#fff;
  border:none;border-radius:8px;padding:6px 14px;font-size:.78rem;
  font-weight:600;cursor:pointer;font-family:'DM Sans',sans-serif;
  transition:opacity var(--dur);}
.btn-ai:hover{opacity:.88;}
.btn-ai:disabled{opacity:.5;cursor:not-allowed;}

/* ── TOAST ── */
.g-toast{position:fixed;bottom:24px;right:24px;z-index:999;
  background:var(--text);color:var(--surface);border-radius:10px;
  padding:12px 20px;font-size:.85rem;font-weight:500;
  box-shadow:var(--shadow-lg);display:flex;align-items:center;gap:8px;
  animation:toastIn .3s var(--ease);}
@keyframes toastIn{from{transform:translateY(20px);opacity:0}to{transform:translateY(0);opacity:1}}

/* ── SECTION DIVIDER ── */
.g-section-sep{height:1px;background:var(--border);margin:4px 0 20px;}

/* ── RESPONSIVE ── */
@media(max-width:600px){
  .g-hero-body{padding:0 16px 20px;}
  .g-page{padding:16px 12px 60px;}
  .g-stats{gap:14px;}
  .g-modal{padding:22px;}
}
`;

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────
const initials = (name) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const fmtNum = (n) =>
  n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : String(n);

// ─────────────────────────────────────────────────────────────────────────────
// SUB-COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

/** Single skill pill with endorsement button */
function SkillPill({ skill, onEndorse, editMode }) {
  const [pop, setPop] = useState(false);

  const handleEndorse = () => {
    if (editMode) return;
    setPop(true);
    onEndorse(skill.id);
    setTimeout(() => setPop(false), 350);
  };

  return (
    <div className="g-skill" style={{ borderColor: skill.endorsed ? "var(--green)" : undefined }}>
      <div>
        <div className="g-skill-name">{skill.name}</div>
        <div className="g-skill-cat">{skill.category}</div>
      </div>
      <div className="g-endorse-wrap">
        <button
          className={`g-endorse-btn ${skill.endorsed ? "endorsed" : ""} ${pop ? "endorse-pop" : ""}`}
          onClick={handleEndorse}
          title={skill.endorsed ? "Endorsed!" : "Endorse this skill"}
          disabled={editMode}
        >
          {skill.endorsed ? "✓" : "+"} Endorse
        </button>
        <span className="g-endorse-count">{skill.endorsements}</span>
      </div>
    </div>
  );
}

/** Timeline item with expand/collapse */
function TimelineItem({ item }) {
  const [open, setOpen] = useState(item.current);

  return (
    <div className="g-tl-item" onClick={() => setOpen((p) => !p)}>
      <div className={`g-tl-dot ${item.current ? "current" : ""}`} />
      <div className="g-tl-head">
        <div>
          <div className="g-tl-role">{item.role}</div>
          <div className="g-tl-company">{item.company}</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
            {item.current && <span className="g-tl-badge cur">● Current</span>}
            <span className="g-tl-badge ft">{item.type}</span>
          </div>
        </div>
        <div className="g-tl-period">{item.period}</div>
      </div>
      <div className={`g-tl-desc ${open ? "open" : ""}`}>{item.desc}</div>
      <div className="g-tl-toggle">{open ? "▲ Less" : "▼ Details"}</div>
    </div>
  );
}

/** AI Bio Generator panel (inside edit modal) */
function AIBioPanel({ skills, name, onApply }) {
  const [status, setStatus] = useState("idle"); // idle | loading | done
  const [bio, setBio] = useState("");

  const generate = () => {
    setStatus("loading");
    setBio("");
    // Simulate streaming delay
    setTimeout(() => {
      const result = generateAIBio(skills, name);
      setStatus("done");
      // Typewriter effect
      let i = 0;
      const tick = () => {
        setBio(result.slice(0, i + 1));
        i++;
        if (i < result.length) setTimeout(tick, 18);
      };
      tick();
    }, 1200);
  };

  return (
    <div className="g-ai-section">
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <span className="g-ai-badge">✦ AI</span>
        <span style={{ fontWeight: 600, fontSize: ".88rem" }}>Generate Bio</span>
      </div>
      <p className="g-ai-desc">
        Let AI craft a professional bio based on your top skills and name. One click — edit freely afterward.
      </p>
      <button className="btn-ai" onClick={generate} disabled={status === "loading"}>
        {status === "loading" ? "Generating…" : status === "done" ? "Regenerate ↺" : "✦ Generate Bio"}
      </button>

      {status === "loading" && (
        <div className="g-ai-dots">
          <div className="g-ai-dot" /><div className="g-ai-dot" /><div className="g-ai-dot" />
        </div>
      )}

      {status === "done" && bio && (
        <div className="g-ai-result">
          {bio}
          <div className="g-ai-actions">
            <button className="btn-ai" onClick={() => onApply(bio)}>Use this bio ✓</button>
            <button
              className="btn btn-ghost btn-sm"
              onClick={generate}
            >
              Regenerate
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Toast notification */
function Toast({ msg, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2600);
    return () => clearTimeout(t);
  }, [onDone]);
  return <div className="g-toast">✓ {msg}</div>;
}

// ─────────────────────────────────────────────────────────────────────────────
// EDIT MODAL
// ─────────────────────────────────────────────────────────────────────────────
function EditModal({ profile, onSave, onClose }) {
  const [tab, setTab] = useState("basic");
  const [form, setForm] = useState(JSON.parse(JSON.stringify(profile)));
  const [newSkill, setNewSkill] = useState({ name: "", category: "" });

  const set = (path, val) => {
    setForm((prev) => {
      const next = { ...prev };
      const keys = path.split(".");
      let cur = next;
      for (let i = 0; i < keys.length - 1; i++) {
        cur[keys[i]] = { ...cur[keys[i]] };
        cur = cur[keys[i]];
      }
      cur[keys[keys.length - 1]] = val;
      return next;
    });
  };

  const setSocial = (id, field, val) => {
    setForm((prev) => ({
      ...prev,
      socials: prev.socials.map((s) => (s.id === id ? { ...s, [field]: val } : s)),
    }));
  };

  const removeSkill = (id) =>
    setForm((prev) => ({ ...prev, skills: prev.skills.filter((s) => s.id !== id) }));

  const addSkill = () => {
    if (!newSkill.name.trim()) return;
    setForm((prev) => ({
      ...prev,
      skills: [
        ...prev.skills,
        { id: Date.now(), name: newSkill.name.trim(), category: newSkill.category.trim() || "Other", endorsements: 0, endorsed: false },
      ],
    }));
    setNewSkill({ name: "", category: "" });
  };

  const TABS = ["basic", "socials", "skills", "experience"];

  return (
    <div className="g-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="g-modal">
        <h2>Edit Profile</h2>
        <p className="g-modal-sub">Changes are saved locally and persist across sessions.</p>

        {/* TABS */}
        <div className="g-tabs">
          {TABS.map((t) => (
            <button key={t} className={`g-tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* ── BASIC ── */}
        {tab === "basic" && (
          <>
            <div className="g-2col">
              <div className="g-fg">
                <label className="g-label">Full Name</label>
                <input className="g-input" value={form.name} onChange={(e) => set("name", e.target.value)} />
              </div>
              <div className="g-fg">
                <label className="g-label">Handle</label>
                <input className="g-input" value={form.handle} onChange={(e) => set("handle", e.target.value)} />
              </div>
            </div>
            <div className="g-fg">
              <label className="g-label">Headline</label>
              <input className="g-input" value={form.headline} onChange={(e) => set("headline", e.target.value)} />
            </div>
            <div className="g-fg">
              <label className="g-label">Location</label>
              <input className="g-input" value={form.location} onChange={(e) => set("location", e.target.value)} />
            </div>
            <div className="g-fg">
              <label className="g-label">Bio</label>
              <textarea className="g-textarea" value={form.bio} onChange={(e) => set("bio", e.target.value)} />
            </div>
            <div className="g-2col">
              <div className="g-fg">
                <label className="g-label">Experience</label>
                <input className="g-input" value={form.info.experience} onChange={(e) => set("info.experience", e.target.value)} />
              </div>
              <div className="g-fg">
                <label className="g-label">Education</label>
                <input className="g-input" value={form.info.education} onChange={(e) => set("info.education", e.target.value)} />
              </div>
            </div>
            <div className="g-fg">
              <label className="g-label">Languages</label>
              <input className="g-input" value={form.info.languages} onChange={(e) => set("info.languages", e.target.value)} />
            </div>

            {/* AI BIO */}
            <div className="g-section-sep" />
            <AIBioPanel
              skills={form.skills}
              name={form.name}
              onApply={(bio) => set("bio", bio)}
            />
          </>
        )}

        {/* ── SOCIALS ── */}
        {tab === "socials" && (
          <>
            {form.socials.map((s) => (
              <div key={s.id} className="g-2col" style={{ marginBottom: 12 }}>
                <div className="g-fg" style={{ marginBottom: 0 }}>
                  <label className="g-label">{s.label} URL</label>
                  <input className="g-input" value={s.url} onChange={(e) => setSocial(s.id, "url", e.target.value)} />
                </div>
                <div className="g-fg" style={{ marginBottom: 0 }}>
                  <label className="g-label">{s.label} Handle</label>
                  <input className="g-input" value={s.handle} onChange={(e) => setSocial(s.id, "handle", e.target.value)} />
                </div>
              </div>
            ))}
          </>
        )}

        {/* ── SKILLS ── */}
        {tab === "skills" && (
          <>
            <div className="g-skill-list-edit">
              {form.skills.map((sk) => (
                <div key={sk.id} className="g-skill-edit-row">
                  <span className="g-skill-edit-name">{sk.name}</span>
                  <span className="g-skill-edit-cat">{sk.category}</span>
                  <button className="g-skill-rm" onClick={() => removeSkill(sk.id)}>✕</button>
                </div>
              ))}
            </div>
            <div className="g-add-skill" style={{ marginTop: 14 }}>
              <input
                className="g-input"
                placeholder="Skill name (e.g. Figma)"
                value={newSkill.name}
                onChange={(e) => setNewSkill((p) => ({ ...p, name: e.target.value }))}
                onKeyDown={(e) => e.key === "Enter" && addSkill()}
              />
              <input
                className="g-input"
                placeholder="Category"
                value={newSkill.category}
                style={{ maxWidth: 130 }}
                onChange={(e) => setNewSkill((p) => ({ ...p, category: e.target.value }))}
                onKeyDown={(e) => e.key === "Enter" && addSkill()}
              />
              <button className="btn btn-primary btn-sm" onClick={addSkill}>Add</button>
            </div>
          </>
        )}

        {/* ── EXPERIENCE ── */}
        {tab === "experience" && (
          <>
            {form.timeline.map((item, idx) => (
              <div key={item.id} style={{ marginBottom: 18 }}>
                <div className="g-2col">
                  <div className="g-fg">
                    <label className="g-label">Role</label>
                    <input
                      className="g-input"
                      value={item.role}
                      onChange={(e) => {
                        const tl = [...form.timeline];
                        tl[idx] = { ...tl[idx], role: e.target.value };
                        set("timeline", tl);
                      }}
                    />
                  </div>
                  <div className="g-fg">
                    <label className="g-label">Company</label>
                    <input
                      className="g-input"
                      value={item.company}
                      onChange={(e) => {
                        const tl = [...form.timeline];
                        tl[idx] = { ...tl[idx], company: e.target.value };
                        set("timeline", tl);
                      }}
                    />
                  </div>
                </div>
                <div className="g-fg">
                  <label className="g-label">Period</label>
                  <input
                    className="g-input"
                    value={item.period}
                    onChange={(e) => {
                      const tl = [...form.timeline];
                      tl[idx] = { ...tl[idx], period: e.target.value };
                      set("timeline", tl);
                    }}
                  />
                </div>
                <div className="g-fg">
                  <label className="g-label">Description</label>
                  <textarea
                    className="g-textarea"
                    value={item.desc}
                    onChange={(e) => {
                      const tl = [...form.timeline];
                      tl[idx] = { ...tl[idx], desc: e.target.value };
                      set("timeline", tl);
                    }}
                  />
                </div>
                {idx < form.timeline.length - 1 && <div className="g-section-sep" />}
              </div>
            ))}
          </>
        )}

        <div className="g-modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave(form)}>Save Changes</button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function GidyProfile() {
  // Inject styles once
  useEffect(() => {
    if (document.getElementById("gidy-styles")) return;
    const el = document.createElement("style");
    el.id = "gidy-styles";
    el.textContent = STYLES;
    document.head.appendChild(el);
    return () => el.remove();
  }, []);

  // ── State ──
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem("gidy-dark") === "true"; } catch { return false; }
  });

  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem("gidy-profile");
      return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
    } catch { return DEFAULT_PROFILE; }
  });

  const [showEdit, setShowEdit] = useState(false);
  const [toast, setToast] = useState(null);

  // Persist dark mode
  useEffect(() => {
    try { localStorage.setItem("gidy-dark", dark); } catch {}
  }, [dark]);

  // ── Handlers ──
  const handleSave = useCallback((updated) => {
    setProfile(updated);
    try { localStorage.setItem("gidy-profile", JSON.stringify(updated)); } catch {}
    setShowEdit(false);
    setToast("Profile updated successfully");
  }, []);

  const handleEndorse = useCallback((skillId) => {
    setProfile((prev) => {
      const next = {
        ...prev,
        skills: prev.skills.map((s) =>
          s.id === skillId
            ? { ...s, endorsed: !s.endorsed, endorsements: s.endorsed ? s.endorsements - 1 : s.endorsements + 1 }
            : s
        ),
      };
      try { localStorage.setItem("gidy-profile", JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const { name, handle, headline, location, bio, stats, socials, skills, timeline, info, bannerGradient } = profile;

  return (
    <div className={`gidy-root ${dark ? "dark" : ""}`}>
      {/* ── TOPBAR ── */}
      <header className="g-topbar">
        <div className="g-logo">Gidy<em>.ai</em></div>
        <div className="g-topbar-r">
          <button className="btn-icon" onClick={() => setDark((p) => !p)} title="Toggle theme">
            {dark ? "☀️" : "🌙"}
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowEdit(true)}>
            ✏️ Edit Profile
          </button>
        </div>
      </header>

      <main className="g-page">
        {/* ── HERO CARD ── */}
        <div className="g-hero">
          {/* Banner */}
          <div className="g-banner" style={{ background: bannerGradient }}>
            <div className="g-banner-overlay" />
            <button className="g-banner-edit">📷 Change cover</button>
          </div>

          <div className="g-hero-body">
            {/* Avatar */}
            <div className="g-avatar-wrap">
              <div className="g-avatar">
                {initials(name)}
              </div>
              <button className="g-avatar-edit" onClick={() => setShowEdit(true)}>📷</button>
            </div>

            {/* Top row */}
            <div className="g-hero-top">
              <div className="g-hero-left">
                <h1 className="g-name">{name}</h1>
                <div className="g-handle">
                  {handle}
                  {info.available && (
                    <span className="g-avail">
                      <span className="g-avail-dot" /> Open to work
                    </span>
                  )}
                </div>
                <p className="g-headline">{headline}</p>
                <div className="g-location">📍 {location}</div>
              </div>
              <div className="g-hero-actions">
                <button className="btn btn-primary">Connect</button>
                <button className="btn btn-ghost">Message</button>
                <button className="btn-icon" onClick={() => setShowEdit(true)}>✏️</button>
              </div>
            </div>

            {/* Stats */}
            <div className="g-stats">
              {[["followers", "Followers"], ["following", "Following"], ["projects", "Projects"]].map(([k, l]) => (
                <div key={k} className="g-stat">
                  <div className="g-stat-n">{fmtNum(stats[k])}</div>
                  <div className="g-stat-l">{l}</div>
                </div>
              ))}
            </div>

            {/* Bio */}
            <p className="g-bio">{bio}</p>

            {/* Socials */}
            <div className="g-socials">
              {socials.map((s) => (
                <a key={s.id} href={s.url} target="_blank" rel="noreferrer" className="g-social">
                  <span>{s.icon}</span>
                  <span>{s.handle}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* ── TWO-COLUMN GRID ── */}
        <div className="g-grid">
          {/* LEFT COLUMN */}
          <div>
            {/* Skills & Endorsements */}
            <div className="g-card">
              <div className="g-card-hd">
                <div>
                  <div className="g-card-title">Skills & Endorsements</div>
                  <div className="g-card-subtitle">Click "+ Endorse" on skills you can vouch for</div>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => setShowEdit(true)}>Manage</button>
              </div>
              <div className="g-skills">
                {skills.map((sk) => (
                  <SkillPill key={sk.id} skill={sk} onEndorse={handleEndorse} editMode={false} />
                ))}
              </div>
            </div>

            {/* Work Timeline */}
            <div className="g-card">
              <div className="g-card-hd">
                <div>
                  <div className="g-card-title">Work Experience</div>
                  <div className="g-card-subtitle">Click any item to expand details</div>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => setShowEdit(true)}>Edit</button>
              </div>
              <div className="g-timeline">
                {timeline.map((item) => (
                  <TimelineItem key={item.id} item={item} />
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN / SIDEBAR */}
          <div>
            {/* About */}
            <div className="g-card">
              <div className="g-card-hd">
                <div className="g-card-title">About</div>
              </div>
              {[
                { icon: "🎓", label: "Education", val: info.education },
                { icon: "💼", label: "Experience", val: info.experience },
                { icon: "🌍", label: "Languages",  val: info.languages },
                { icon: "📍", label: "Location",   val: location },
                { icon: "✅", label: "Status",     val: info.available ? "Available for work" : "Not available" },
              ].map((row) => (
                <div key={row.label} className="g-info-item">
                  <span className="g-info-icon">{row.icon}</span>
                  <div>
                    <div className="g-info-lbl">{row.label}</div>
                    <div className="g-info-val">{row.val}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Top Endorsed Skills summary */}
            <div className="g-card">
              <div className="g-card-hd">
                <div className="g-card-title">Top Endorsed</div>
              </div>
              {[...skills]
                .sort((a, b) => b.endorsements - a.endorsements)
                .slice(0, 5)
                .map((sk, i) => (
                  <div key={sk.id} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                    <span style={{ fontSize: ".72rem", color: "var(--text3)", width: 14 }}>{i + 1}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: ".84rem", fontWeight: 500, marginBottom: 3 }}>{sk.name}</div>
                      <div style={{
                        height: 4, borderRadius: 4, background: "var(--border)", overflow: "hidden"
                      }}>
                        <div style={{
                          height: "100%", borderRadius: 4, background: "var(--accent)",
                          width: `${Math.round((sk.endorsements / skills[0].endorsements) * 100)}%`,
                          transition: "width .5s var(--ease)"
                        }} />
                      </div>
                    </div>
                    <span style={{ fontSize: ".75rem", color: "var(--text3)" }}>{sk.endorsements}</span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </main>

      {/* ── EDIT MODAL ── */}
      {showEdit && (
        <EditModal profile={profile} onSave={handleSave} onClose={() => setShowEdit(false)} />
      )}

      {/* ── TOAST ── */}
      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
    </div>
  );
}