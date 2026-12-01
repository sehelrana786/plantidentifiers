 <div align="center">

# 🌿 Sehel Tech Plant Identifier

### AI-Powered Botanical Pathology, Pet Safety Triage & Smart Garden Companion

A clinical-grade plant diagnostic platform with visual health triage, cat/dog/human toxicity screening, interactive Master Botanist consultations, and daily garden care reminders.

[![Live Demo](https://img.shields.io/badge/Live_Demo-plantidentifiers.lovable.app-2EA44F?style=for-the-badge&logo=vercel&logoColor=white)](https://plantidentifiers.lovable.app)
![React](https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TanStack Start](https://img.shields.io/badge/TanStack_Start-v1-000000?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Lovable Cloud](https://img.shields.io/badge/Backend-Lovable_Cloud-3ECF8E?style=flat-square&logo=supabase&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white)


[Live Site](https://plantidentifiers.lovable.app) · [Preview](https://id-preview--d4e803a4-b0b2-4ac2-a85c-732b9a5f3495.lovable.app) · [Report a Bug](https://github.com/sehelrana786/plantidentifiers/issues)

</div>

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Privacy & Security](#-privacy--security)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Roadmap](#-roadmap)
- [Author](#-author)

---

## 📖 Overview

**Sehel Tech Plant Identifier** bridges cutting-edge computer vision pathology with everyday home horticulture. Whether diagnosing yellowing Monstera leaves, assessing whether a newly adopted succulent is toxic to cats, or following step-by-step 24-hour quarantine instructions for contagious powdery mildew, this app equips plant parents with trusted botanical guidance.

**Who it's for:** Houseplant owners, urban gardeners, pet parents seeking non-toxic flora, and botanical collectors needing clinical treatment advice.

---

## ✨ Key Features

### 🔬 Clinical Pathology & Diagnostic Triage
- Visual inspection separating **biotic pathogens** (fungal, bacterial, pests) from **abiotic stress** (chlorosis, root rot, overwatering, scorch)
- Color-coded urgency triage (`Low`, `Moderate`, `High`) with quarantine callouts for contagious infections
- Immediate **24-hour action steps** to isolate and rescue infected foliage

### 🐾 Pet & Human Toxicity Guard
- Independent toxicity risk evaluations for **cats**, **dogs**, and **humans**
- Ingestion warning badges and clinical signs of toxicity to keep curious pets safe

### 📊 Visual Care Vitals & Environmental Gauges
- 1–5 segmented visual dials for **Light**, **Watering & Soil Moisture**, **Humidity**, and **Care Difficulty**
- Seasonal care alerts customized for summer growth and winter dormancy

### 💬 "Consult Botanist" AI Chat Bridge
- 1-click bridge from any scan result to chat with **Sehl, Master Botanist & Plant Care Specialist**
- Diagnostic findings, botanical names, and symptoms automatically load into session memory—no retyping required
- Streaming responses with structured Markdown, care depth metrics, and follow-up triage questions

### 🌿 My Garden & Local Care Reminders
- Personal plant catalog saving healthy and recovering specimens to your profile
- In-app care bell calculating morning and evening care checkups (once or twice daily) in your device's local time

### 🛡️ Visitor-Friendly Botanical Fallback
- No visitor is ever locked out or blocked with AI credit errors
- An honest, curated botanical reference guide allows manual plant selection for complete identification and care data even without AI credits

### 🎨 Triple-Theme Aesthetic
- Built with modern OKLCH tokens and Fraunces & Manrope typography
- Switch effortlessly between **Dark Forest** (default), **Warm Cream**, and **Electric Cyan**

---

## 🔐 Privacy & Security

| Data | Where it lives | Security & Rules |
|---|---|---|
| User account & Auth | Lovable Cloud Auth (PostgreSQL) | Email/Password & Google OAuth |
| Saved Scans & Garden Plants | Cloud Database | Protected with strict PostgreSQL Row Level Security (RLS) |
| Consultation Context | User's browser `sessionStorage` | Ephemeral; never leaked into public URLs or logs |
| Reminder Alerts | Browser local time & state | User-scoped with persistent daily completion keys |
| Diagnostic AI Stream | Secure server endpoint (`/api/chat`) | Token-authenticated; validated against strict Zod schemas |

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | React 19, TanStack Start v1 (SSR & Type-Safe Server Functions) |
| **Routing** | TanStack Router (file-based routing with search-param validation) |
| **Styling** | Tailwind CSS v4 with semantic OKLCH design tokens |
| **UI Primitives** | Radix UI, Lucide Icons, Sonner Toasts |
| **Backend & Database** | Lovable Cloud (PostgreSQL with RLS) |
| **AI Integration** | Vercel AI SDK (`ai`, `@ai-sdk/openai`, `@ai-sdk/react`) |
| **Validation** | Zod v4 schemas for full diagnostic runtime safety |
| **Build & Test** | Vite 7 / 8, Vitest, Playwright |

---

## 📂 Project Structure

```text
plantidentifiers/
├── src/
│   ├── components/            # UI components (ScanVitals, ConsultBotanist, ThemeSwitcher)
│   ├── hooks/                 # Authentication and device hooks
│   ├── integrations/          # Supabase / Lovable Cloud client & middleware
│   ├── lib/                   # Botanical schemas, care-reminders, error handling
│   │   ├── botanical-guide.ts # Zero-credit fallback plant database
│   │   ├── care-reminders.ts  # Daily local reminder engine
│   │   ├── scan-schema.ts     # Zod schemas for pathology, toxicity & vitals
│   │   └── scan.functions.ts  # Server function for plant image analysis
│   ├── routes/                # File-based routes
│   │   ├── __root.tsx         # Root layout with theme script, header & navigation
│   │   ├── index.tsx          # Public landing page with hero & feature grid
│   │   ├── auth.tsx           # Email & Google OAuth sign-in / sign-up
│   │   ├── api/chat.ts        # Botanist assistant streaming endpoint
│   │   └── _authenticated/    # Protected routes
│   │       ├── scan.tsx       # Live camera / photo upload & diagnostic card
│   │       ├── chat.tsx       # Interactive botanist chat with scan context
│   │       ├── garden.tsx     # Personal plant library
│   │       ├── notifications.tsx # In-app care reminder center
│   │       └── profile.tsx    # Diagnostic scan history & community stats
│   ├── router.tsx             # TanStack Router instance
│   └── styles.css             # Tailwind v4 theme definitions
├── public/                    # Favicon and static files
└── README.md



🚀 Getting Started


Prerequisites




Node.js 20+


npm, pnpm, or bun




Installation


# 1. Clone the repository
git clone https://github.com/sehelrana786/plantidentifiers.git
cd plantidentifiers

# 2. Install dependencies
npm install

# 3. Configure environment variables (.env)
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
VITE_SUPABASE_PROJECT_ID=your_project_id
LOVABLE_API_KEY=your_gateway_key

# 4. Start the development server
npm run dev




Visit http://localhost:8080 in your browser.



Run Tests


# Run unit and integration tests
npm run test



Build for Production


npm run build





🗺 Roadmap




 Clinical plant pathology with fungal/bacterial/abiotic classification


 Pet safety triage (cats, dogs, humans) with 24-hour quarantine guidance


 Visual care vitals dials (Light, Moisture, Humidity, Difficulty)


 "Consult Botanist" seamless scan-to-chat context bridge


 My Garden library with personal plant history


 In-app care alerts (once or twice daily) in device local time


 Credit-free fallback guide for uninterrupted visitor access


 Progressive Web App (PWA) manifest & offline care caching


 Google Play Store (TWA / APK) packaging


👤 Author
Mohammad Sehel — Founder & Lead Developer, Sehel Tech

GitHubEmail






<div align="center">


If you find this project helpful for your plants, please consider giving it a ⭐


</div>
```

