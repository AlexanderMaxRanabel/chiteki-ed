# Chiteki V2 - Universal Educational Framework (UEF)

Chiteki V2 is a next-generation educational application that unifies **Document Management**, **RAG-based AI Chat**, and **Interactive Tool Construction**.

It utilizes the **Unified Educational Framework (UEF)** to allow AI agents to generate both high-fidelity visuals (Flashcards) and safe, interactive runtime applications (Micro-Apps) on the fly.

## 🚀 Features

-   **Document Station**: Upload and manage lecture notes, PDFs, and text files.
-   **RAG Assistant**: Chat with your documents using Google's Gemini Pro and vector search.
-   **Edu-Construct**:
    -   **Flashcards**: AI generates standard PNG flashcards.
    -   **Micro-Apps**: AI generates generic interactive React widgets (Quizzes, Simulations, Counters) running in a secure client-side sandbox.

## 🛠️ Technology Stack

-   **Frontend**: React 18, Vite, TailwindCSS, React Router.
-   **Backend**: Node.js, Express.
-   **AI Core**: Google Gemini (`@google/generative-ai`), `pdf-parse`, `canvas`.
-   **Architecture**: Monorepo-style (Frontend/Backend in one).

## 📦 Installation & Setup

### Prerequisites
-   Node.js (v18+)
-   npm

### 1. Clone & Install
The project is set up as a monorepo. You can install all dependencies from the root:
```bash
npm install
npm run install:all
```

### 2. Configuration
Create a `.env` file in the `backend/` directory:
```env
PORT=3000
# Required for primary functionality
GEMINI_API_KEY=your_gemini_key_here

# [EXPERIMENTAL] Optional Providers
# To switch providers, set AI_PROVIDER=anthropic or AI_PROVIDER=openai
# Note: These are experimental and may require code adjustments.
# AI_PROVIDER=gemini 
# ANTHROPIC_API_KEY=sk-ant-...
# OPENAI_API_KEY=sk-...
```

### 3. Running the Application
Run both the frontend and backend concurrently:
```bash
npm run dev
```
-   **Frontend**: http://localhost:5173
-   **Backend**: http://localhost:3000

## 🧪 Experimental Support (Anthropic & ChatGPT)

The backend includes a `ProviderFactory` pattern to support other LLMs.
To use Claude (Anthropic) or GPT (OpenAI):

1.  Add your keys to `backend/.env`.
2.  Set `AI_PROVIDER=anthropic` (or `openai`).
3.  Restart the backend.

*Note: The current implementation provides a scaffold for these providers. You may need to install `@anthropic-ai/sdk` or `openai` packages manually if you wish to fully enable them.*

## 📂 Structure
```
/
├── frontend/          # Vite + React Application
│   ├── src/components/Runtime  # Micro-App Sandbox
│   └── src/pages      # Main Views (Documents, Chat, Construct)
└── backend/           # Express Server
    ├── services/
    │   ├── gemini.js  # Primary AI Implementation
    │   ├── rag.js     # Vector Search Logic
    │   └── render/    # Canvas/PNG Generation
    └── routes/api.js  # API Endpoints
```
