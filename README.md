# 🎨 SlideSmith — AI-Powered Presentation Builder

> Describe a topic, paste your data, pick a template, and download a polished PowerPoint in seconds.

---

## 📌 Overview

**SlideSmith** is a full-stack web application that lets users generate professional PowerPoint presentations using AI. Users sign up, describe what they need, provide supporting content, choose a visual theme, and instantly download a ready-to-use `.pptx` file.

---

## 🚀 Features

- 🤖 **AI Slide Generation** — Powered by OpenAI (GPT) to generate structured, coherent slide decks from a simple topic description
- 📥 **PPTX Download** — Export your presentation as a real `.pptx` file compatible with PowerPoint, Google Slides, and more
- 🎨 **6 Built-in Templates** — Canva-inspired palettes: Midnight Pulse, Ivory Editorial, Boardroom Blue, Sunrise Gradient, Studio Mono, Verdant Pitch
- 🔐 **Authentication** — Secure sign up / login via Clerk
- 📊 **Dashboard** — View, manage, and re-generate past presentations
- ♻️ **Regenerate** — Re-generate any existing deck with updated content

---

## 🛠️ Tech Stack

### Frontend (`artifacts/slidesmith`)
| Technology | Purpose |
|---|---|
| React + Vite | UI framework |
| TanStack Query | Server state & data fetching |
| wouter | Client-side routing |
| Tailwind CSS | Styling |
| Clerk (`@clerk/react`) | Authentication UI |

### Backend (`artifacts/api-server`)
| Technology | Purpose |
|---|---|
| Express 5 | REST API server |
| Drizzle ORM | Database ORM |
| PostgreSQL | Database |
| OpenAI API | AI slide content generation |
| pptxgenjs | PowerPoint file generation |
| Clerk (`@clerk/express`) | Backend auth middleware |

### Shared Libraries (`lib/`)
| Package | Purpose |
|---|---|
| `lib/db` | Drizzle schema & DB client |
| `lib/api-spec` | OpenAPI YAML contract |
| `@workspace/api-client-react` | Auto-generated React Query hooks |
| `@workspace/api-zod` | Auto-generated Zod validation schemas |

---

## 📁 Project Structure

```
├── artifacts/
│   ├── slidesmith/          # React frontend
│   │   └── src/
│   │       ├── App.tsx
│   │       └── pages/       # Home, Dashboard, Create, Presentations, Detail
│   └── api-server/          # Express backend
│       └── src/
│           ├── app.ts       # Express app entry
│           ├── routes/      # API route handlers
│           └── lib/
│               ├── ai.ts       # OpenAI deck generation
│               ├── pptx.ts     # PPTX rendering logic
│               └── templates.ts # Theme definitions
├── lib/
│   ├── db/                  # DB schema (presentations, slides)
│   └── api-spec/            # openapi.yaml
├── scripts/
├── sample-decks/
├── package.json
└── pnpm-workspace.yaml
```

---

## 🔌 API Endpoints

All endpoints are under `/api`:

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/templates` | Public | List available templates |
| `GET` | `/presentations` | 🔒 | List user's presentations |
| `POST` | `/presentations` | 🔒 | Generate a new deck via AI |
| `GET` | `/presentations/recent` | 🔒 | Last 6 decks |
| `GET` | `/presentations/:id` | 🔒 | Deck detail with slides |
| `DELETE` | `/presentations/:id` | 🔒 | Delete a deck |
| `POST` | `/presentations/:id/regenerate` | 🔒 | Regenerate a deck |
| `GET` | `/presentations/:id/download` | 🔒 | Download `.pptx` file |
| `GET` | `/me/stats` | 🔒 | User stats |

---

## 🎭 Slide Layouts

Each presentation can include the following slide types, rendered both in browser preview and in the exported PPTX:

`title` · `section` · `content` · `bullets` · `two-column` · `quote` · `conclusion`

---

## ⚙️ Getting Started

### Prerequisites
- Node.js 18+
- pnpm
- PostgreSQL database
- Clerk account
- OpenAI API key

### Installation

```bash
# Clone the repository
git clone https://github.com/kumarrohit1871/kumarrohit1871-Presentation-Builder-Pro.git
cd kumarrohit1871-Presentation-Builder-Pro

# Install dependencies
pnpm install
```

### Environment Variables

Create a `.env` file in the root with the following:

```env
# Clerk Auth
CLERK_SECRET_KEY=your_clerk_secret_key
CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key

# OpenAI
AI_INTEGRATIONS_OPENAI_BASE_URL=https://api.openai.com/v1
AI_INTEGRATIONS_OPENAI_API_KEY=your_openai_api_key

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/slidesmith

# Session
SESSION_SECRET=your_session_secret
```

### Run the App

```bash
# Start both frontend and backend
pnpm dev
```

---

## 🗄️ Database Schema

Tables managed via Drizzle ORM (`lib/db/src/schema/presentations.ts`):

- **`presentations`** — stores deck metadata (title, template, owner)
- **`slides`** — stores individual slide content per presentation

---

## 📄 License

This project is proprietary. All rights reserved. Unauthorized copying, distribution, or use of this code is strictly prohibited.

---

## 👤 Author

**Somati Rohit Kumar**  
GitHub: [@kumarrohit1871](https://github.com/kumarrohit1871)
