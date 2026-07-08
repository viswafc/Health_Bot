# 🏥 Health Assistant — AI Public Health Chatbot

An AI-driven public health chatbot for disease awareness, built with Next.js 15, TypeScript, and Tailwind CSS. The chatbot retrieves answers from a local medical knowledge base using vector similarity search, optionally enhanced by Google Gemini Flash for natural language generation.

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?style=flat-square)

---

## ✨ Features

- **RAG-Based Health Q&A** — Retrieval-Augmented Generation from verified medical documents (WHO, CDC, NIH)
- **Works Offline** — Falls back to local retrieval when no LLM API key is configured
- **AI Safety Filter** — Tri-level safety system blocking self-diagnosis, emergencies, and self-harm queries
- **JWT Authentication** — Bcrypt-hashed passwords with pre-seeded admin and demo users
- **Admin Dashboard** — Real-time stats, bar charts, and pie charts (Recharts)
- **Voice Input/Output** — Web Speech API for speech-to-text and text-to-speech
- **Multilingual Support** — 10 languages with LibreTranslate / Google Translate
- **Response Caching** — In-memory cache (10-min TTL, max 100 entries)
- **Rate Limiting** — Token bucket: 10 requests/minute per user
- **Cited Sources** — Every answer shows expandable source citations

---

## 🚀 Quick Start

### Prerequisites
- **Node.js 18+** (recommended: 20+)
- npm or yarn

### Setup

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Copy and configure environment variables
cp .env.local.example .env.local
# Edit .env.local to add your Gemini API key (optional)

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Pre-seeded Users

| Email | Password | Role |
|-------|----------|------|
| `admin@health.org` | `admin123` | Admin |
| `user@health.org` | `user123` | User |

---

## 🔧 Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GEMINI_API_KEY` | No | — | Google Gemini API key for LLM generation. Without it, the app returns retrieval-only answers. |
| `JWT_SECRET` | No | Dev default | Secret key for JWT signing. Change in production! |
| `LIBRETRANSLATE_URL` | No | `https://libretranslate.com` | LibreTranslate instance URL for translation. |
| `GOOGLE_TRANSLATE_API_KEY` | No | — | Google Cloud Translation API key (optional, takes priority over LibreTranslate). |

---

## 📚 Adding Custom Medical Documents

### 1. Edit the knowledge base

Add entries to `data/health_docs.json`:

```json
{
  "id": "your-topic-id",
  "text": "Your medical information text here...",
  "source": "Source Attribution (Year)"
}
```

### 2. Regenerate embeddings

```bash
# Install the transformer model (first run downloads ~23MB)
npm run generate-embeddings
```

This reads `data/health_docs.json` and outputs `data/embeddings.json` with 384-dimensional vectors.

> **Note:** The embedding script uses `@huggingface/transformers` with the `Xenova/all-MiniLM-L6-v2` model. First run will download the model; subsequent runs use the cache.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────┐
│                    Frontend                      │
│  ┌───────────┐ ┌──────────┐ ┌───────────────┐  │
│  │ Chat Page  │ │  Login   │ │ Admin Dashboard│  │
│  │ (React)    │ │  Page    │ │ (Recharts)     │  │
│  └─────┬──────┘ └────┬─────┘ └──────┬────────┘  │
│        │              │               │           │
├────────┼──────────────┼───────────────┼───────────┤
│        │     API Routes (Next.js)     │           │
│  ┌─────▼──────┐ ┌────▼─────┐ ┌──────▼────────┐  │
│  │  /api/chat  │ │/api/login│ │/api/admin/stats│  │
│  └─────┬──────┘ └────┬─────┘ └──────┬────────┘  │
│        │              │               │           │
│  ┌─────▼──────────────▼───────────────▼────────┐ │
│  │              Backend Libraries               │ │
│  │  Safety │ Cache │ Embeddings │ Gemini │ Auth  │ │
│  │  Rate Limiter │ Logger │ Translate │ DB      │ │
│  └──────────────────────────────────────────────┘ │
│        │                                          │
│  ┌─────▼────────────────────────┐                 │
│  │     Data Layer               │                 │
│  │  health_docs.json │ embeddings.json │ SQLite   │
│  └──────────────────────────────┘                 │
└───────────────────────────────────────────────────┘
```

### Chat Pipeline (8 Steps)

1. **Translation** — Translate non-English queries to English
2. **Safety Filter** — Block dangerous queries (regex + keyword)
3. **Cache Check** — Return cached response if available
4. **Vector Retrieval** — Cosine similarity search against embeddings
5. **LLM Generation** — Gemini Flash (or fallback to top chunk)
6. **Post-Processing** — Verify answer safety and context adherence
7. **Translate Back** — Translate response to user's language
8. **Cache & Log** — Store result and log statistics

---

## 🧪 Testing

```bash
# Run unit tests
npm test

# Build for production
npm run build
```

---

## 📁 Project Structure

```
├── data/
│   ├── health_docs.json      # Medical knowledge base (12 entries)
│   └── embeddings.json       # Pre-computed 384-dim vectors
├── scripts/
│   └── generate-embeddings.mjs
├── src/
│   ├── app/
│   │   ├── api/chat/route.ts  # 8-step chat pipeline
│   │   ├── api/login/route.ts
│   │   ├── api/admin/stats/route.ts
│   │   ├── admin/page.tsx     # Admin dashboard
│   │   ├── login/page.tsx
│   │   ├── page.tsx           # Main chat interface
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/            # 11 React components
│   ├── lib/                   # 10 backend modules
│   └── middleware.ts
├── __tests__/
│   └── safety.test.ts
└── public/
    └── health-icon.svg
```

---

## ⚠️ Disclaimer

This chatbot provides **general health information only** and is **not a substitute** for professional medical advice, diagnosis, or treatment. Always seek the advice of a qualified healthcare provider with any questions regarding a medical condition.

---

## 📄 License

This project is part of the "AI-Driven Public Health Chatbot for Disease Awareness" academic project.
