# 🦺 SafeGuard AI — Engineering Safety Checklist Generator

Describe your engineering project's design and get an AI-generated **hazard analysis**, **interactive safety checklist** mapped to real standards (ISO, OSHA, IEEE, IEC, NFPA, ANSI), a list of **applicable standards**, and **emergency response procedures** — powered by Claude.

---

## 🚀 Features

- **8 Project Domains** — Electrical Systems, Mechanical/Machinery, Civil/Construction, Chemical/Process Plant, Robotics & Automation, Electronics/PCB, Renewable Energy, General
- **Hazard Analysis** — 6-10 identified hazards across categories (Electrical, Mechanical, Chemical, Fire/Explosion, Ergonomic, Environmental, Software/Functional Safety) with severity ratings (Critical/High/Medium/Low) and recommended mitigations
- **Interactive Safety Checklist** — Categorized, checkable items with standard references and rationale; live progress bar tracks completion
- **Applicable Standards** — 5-8 real standard codes with titles and relevance explanations
- **Emergency Procedures** — Concrete response steps for fire, electrical, mechanical, and chemical scenarios as relevant
- **Optional Standards Focus** — Tell the AI to emphasize specific standards (e.g. "focus on ISO 12100 and IEC 61508")
- **Example Project** — Pre-loaded warehouse robot description to test instantly
- **Export Full Report** — Download as Markdown with checkbox states preserved (`- [x]` / `- [ ]`)

---

## 🛠️ Tech Stack

- React 18 + Vite
- Claude claude-sonnet-4-20250514 API (structured JSON output)
- Lucide React icons
- CSS Modules — industrial safety visual theme (hazard stripes, safety yellow/orange)

---

## ⚙️ Setup

```bash
git clone https://github.com/YOUR_USERNAME/safeguard-ai.git
cd safeguard-ai
npm install
npm run dev
```

Open `http://localhost:5173`

---

## 🌐 Deploy

**Vercel (recommended):**
1. Push to GitHub
2. Import at vercel.com → Deploy (no env vars needed)

**Netlify:**
```bash
npm run build
# Drop /dist folder at netlify.com/drop
```

---

## 📖 How to Use

1. Enter your Claude API key (stored in browser localStorage)
2. Select your **Project Domain**
3. Describe your project: components, power sources, moving parts, materials/chemicals, operating environment, who operates it, and any known risk areas
4. Optionally specify a **standards focus**
5. Click **Generate Safety Checklist**
6. Browse the 4 result tabs:
   - **Hazard Analysis** — severity-coded hazard cards with mitigations
   - **Safety Checklist** — check off items as you verify them; progress bar updates live
   - **Applicable Standards** — relevant ISO/OSHA/IEEE/IEC codes with explanations
   - **Emergency Procedures** — numbered response plan
7. **Export** the full report as Markdown (checkbox states included)

---

## How It Works

The project description and domain are sent to Claude with a system prompt requesting structured JSON: a hazard list (category, severity, description, affected component, mitigation), a categorized checklist (each item tagged with a standard reference and rationale), a list of applicable standards, and emergency procedures. The checklist is rendered as interactive checkboxes with client-side state, so students can use it as a working review tool — and the exported Markdown preserves which items were verified.

> **Note:** This tool is for educational use to help students think through safety considerations systematically. It is not a substitute for a formal safety review, risk assessment by a qualified safety engineer, or regulatory compliance certification.

---

## 📁 Project Structure

```
safeguard-ai/
├── index.html
├── vite.config.js
├── package.json
├── README.md
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── App.module.css
    └── index.css
```

---

## 🎓 Academic Context

Part of a 10-project AI engineering tools series demonstrating practical generative AI applications across engineering disciplines.

**Built with:** Claude API · React · Vite

## 📄 License
MIT — Free for educational use.
