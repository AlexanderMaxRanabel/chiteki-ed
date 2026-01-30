# Chiteki V2 - Deployment Guide

A comprehensive guide for deploying Chiteki V2 locally and to production.

---

## 📍 Quick Links

| Environment | Frontend | Backend |
|-------------|----------|---------|
| Local (dev) | http://localhost:5173 | http://localhost:3000 |
| Docker | http://localhost | http://localhost:3000 |

---

## 🖥️ Local Development

### Prerequisites
- Node.js v18+
- npm

### Step 1: Install Dependencies

```bash
# From project root - installs all dependencies
npm install
npm run install:all
```

### Step 2: Configure Environment

```bash
# Create backend .env file
cp backend/.env.example backend/.env
```

Edit `backend/.env`:
```env
PORT=3000
GEMINI_API_KEY=your_gemini_api_key_here
```

> **Note**: For local development, DATABASE_URL, REDIS_URL, and JWT_SECRET are optional. The app uses in-memory fallbacks.

### Step 3: Run

```bash
# Start both frontend and backend
npm run dev
```

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000

### Individual Commands

```bash
npm run dev:frontend   # Frontend only (Vite dev server)
npm run dev:backend    # Backend only (Node with watch)
```

---

## 🐳 Docker (Full Stack)

```bash
# Set API key and run
export GEMINI_API_KEY=your_key_here
docker-compose up --build
```

This starts:
- Frontend (nginx) on port 80
- Backend (Express) on port 3000
- PostgreSQL on port 5432
- Redis on port 6379

---

## 🔺 Vercel (Frontend)

### 1. Connect Repository
- Go to [vercel.com](https://vercel.com) → New Project
- Import your GitHub repository

### 2. Configure Build Settings

| Setting | Value |
|---------|-------|
| Root Directory | `frontend` |
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |

### 3. Environment Variables

Add this environment variable in Vercel dashboard:

| Variable | Value |
|----------|-------|
| `VITE_API_URL` | Your Railway backend URL (e.g., `https://chiteki-api.up.railway.app`) |

### 4. Update Frontend for Production

Create `frontend/.env.production`:
```env
VITE_API_URL=https://your-railway-backend.up.railway.app
```

Update API calls to use the environment variable, or rely on Vercel's rewrites.

### 5. Configure Rewrites (Alternative)

Add `frontend/vercel.json`:
```json
{
  "rewrites": [
    { "source": "/api/:path*", "destination": "https://your-railway-backend.up.railway.app/api/:path*" },
    { "source": "/uploads/:path*", "destination": "https://your-railway-backend.up.railway.app/uploads/:path*" }
  ]
}
```

### 6. Deploy
Click **Deploy** - Vercel handles the rest!

---

## 🚂 Railway (Backend)

### 1. Create Project
- Go to [railway.app](https://railway.app) → New Project
- Select your GitHub repository

### 2. Configure Service

| Setting | Value |
|---------|-------|
| Root Directory | `backend` |
| Build Command | `npm ci` |
| Start Command | `npm start` |

### 3. Add Database (PostgreSQL)

**Option A: Railway PostgreSQL**
1. Click **+ New** → **Database** → **PostgreSQL**
2. Railway auto-injects `DATABASE_URL`

**Option B: Neon (Serverless)**
1. Create database at [neon.tech](https://neon.tech)
2. Copy connection string and add to Railway variables:
```
DATABASE_URL=postgresql://user:pass@ep-xxx.region.aws.neon.tech/chiteki?sslmode=require
```

**Option C: Supabase**
1. Create project at [supabase.com](https://supabase.com)
2. Go to Settings → Database → Connection string
3. Add to Railway variables:
```
DATABASE_URL=postgresql://postgres:pass@db.xxx.supabase.co:5432/postgres
```

> **Note**: SSL is auto-enabled for Neon, Supabase, and Railway connections.

### 4. Add Redis

1. Click **+ New** → **Database** → **Redis**
2. Railway auto-injects `REDIS_URL`

### 5. Environment Variables

Add in Railway dashboard → Variables:

| Variable | Value |
|----------|-------|
| `GEMINI_API_KEY` | Your Gemini API key |
| `JWT_SECRET` | A secure random string (32+ chars) |
| `PORT` | `3000` (or Railway's default) |

> **Tip**: Generate a secure JWT_SECRET with: `openssl rand -hex 32`

### 6. Initialize Database

After deploying, run the schema migration. You can use Railway's shell:

```bash
# In Railway shell
psql $DATABASE_URL -f db/schema.sql
```

Or connect locally:
```bash
psql $DATABASE_URL < backend/db/schema.sql
```

### 7. Deploy
Railway auto-deploys on push to main branch.

---

## ☁️ File Storage (R2 / S3)

Chiteki supports local disk storage (default) or cloud object storage.

### Option A: Cloudflare R2 (Recommended)

1. Create a Bucket (e.g., `chiteki-uploads`) in Cloudflare R2.
2. Generate **R2 API Tokens** (Admin Read/Write).
3. Add environment variables to Backend:

```env
STORAGE_PROVIDER=r2
STORAGE_REGION=auto
STORAGE_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com
STORAGE_BUCKET=chiteki-uploads
STORAGE_ACCESS_KEY=<YOUR_ACCESS_KEY_ID>
STORAGE_SECRET_KEY=<YOUR_SECRET_ACCESS_KEY>
STORAGE_PUBLIC_URL=https://pub-xxx.r2.dev
```

> **Note**: `STORAGE_PUBLIC_URL` is the public domain of your bucket (enable "Public Access" or connect a custom domain).

### Option B: AWS S3

```env
STORAGE_PROVIDER=s3
STORAGE_REGION=us-east-1
STORAGE_BUCKET=my-bucket
STORAGE_ACCESS_KEY=...
STORAGE_SECRET_KEY=...
# Optional: leave empty to use standard S3 URLs
STORAGE_PUBLIC_URL=
```

---

## 🔧 Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GEMINI_API_KEY` | ✅ Yes | - | Google Gemini API key |
| `PORT` | No | `3000` | Backend server port |
| `DATABASE_URL` | Prod only | In-memory | PostgreSQL connection string (SSL auto-enabled for Neon/Supabase) |
| `REDIS_URL` | Prod only | In-memory | Redis connection string |
| `JWT_SECRET` | Prod only | `dev-secret...` | Secret for JWT token signing |
| `AI_PROVIDER` | No | `gemini` | AI provider: `gemini`, `anthropic`, `openai` |

---

## 🧪 Testing

### Run Tests
```bash
cd backend
npm test
```

### Health Check
```bash
curl http://localhost:3000/health
# Returns: {"status":"healthy","timestamp":"..."}
```

---

## 📁 Project Structure

```
chiteki-v2/
├── frontend/          # React + Vite app
│   ├── src/
│   ├── Dockerfile
│   └── nginx.conf
├── backend/           # Express API
│   ├── routes/
│   ├── services/
│   ├── db/
│   └── Dockerfile
├── docker-compose.yml
└── package.json       # Root scripts
```

---

## 🔒 Production Checklist

- [ ] Set strong `JWT_SECRET` (32+ random characters)
- [ ] Configure PostgreSQL with proper credentials
- [ ] Enable Redis for session/rate-limit persistence
- [ ] Set up HTTPS (handled by Vercel/Railway)
- [ ] Configure CORS for your frontend domain
- [ ] Set up monitoring/logging
