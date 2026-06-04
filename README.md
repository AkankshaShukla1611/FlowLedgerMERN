# Flowledger

A full-stack MERN fintech dashboard for tracking income and expenses.

## Tech Stack

- **Client:** React 18 + Vite (deploy to Vercel)
- **Server:** Node.js + Express (deploy to Render)
- **Database:** MongoDB Atlas (Mongoose)

## Project Structure

```
FlowledgerGit/
├── client/          # React Vite frontend
├── server/          # Express API backend
└── render.yaml      # Optional Render blueprint for API
```

## Local Development

### Server

```bash
cd server
npm install
cp .env.example .env
# Edit .env — MONGODB_URI, JWT_SECRET, CLIENT_URL
npm run dev
```

API: `http://localhost:5000` · Health: `GET /api/health`

### Client

```bash
cd client
npm install
npm run dev
```

App: `http://localhost:5173` (Vite proxies `/api` → `http://localhost:5000`)

## Environment Variables

### Server (`server/.env`)

| Variable | Description |
|----------|-------------|
| `PORT` | API port (Render sets automatically) |
| `NODE_ENV` | `production` on Render |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `CLIENT_URL` | Allowed frontend origin(s), comma-separated |
| `JWT_SECRET` | Strong random secret for JWT signing |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |

### Client (`client/.env` for production builds)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Full API base URL including `/api`, e.g. `https://your-api.onrender.com/api` |

Leave `VITE_API_URL` empty locally — the Vite dev proxy handles `/api`.

## Deploy to Render (API)

1. Create a **Web Service** from this repo; set **Root Directory** to `server`.
2. **Build command:** `npm install`
3. **Start command:** `npm start`
4. Add environment variables from `server/.env.example`.
5. Set `CLIENT_URL` to your Vercel URL(s), e.g. `https://flowledger.vercel.app`
6. Confirm health check: `https://<your-api>.onrender.com/api/health`

Or use the included `render.yaml` blueprint.

## Deploy to Vercel (Frontend)

1. Import the repo; set **Root Directory** to `client`.
2. **Build command:** `npm run build`
3. **Output directory:** `dist`
4. Add environment variable:
   - `VITE_API_URL` = `https://<your-render-api>.onrender.com/api`
5. `vercel.json` rewrites all routes to `index.html` for SPA routing.

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| GET | `/api/transactions` | List (search, filter, paginate) |
| POST | `/api/transactions` | Create |
| GET | `/api/transactions/:id` | Get one |
| PUT | `/api/transactions/:id` | Update |
| DELETE | `/api/transactions/:id` | Delete |
| GET | `/api/transactions/summary` | Balance summary |
| GET | `/api/transactions/summary/monthly` | Monthly summary |
| GET | `/api/transactions/recent` | Recent activity |
| GET | `/api/transactions/categories` | Categories |

## Production Checklist

- [ ] MongoDB Atlas IP allowlist includes Render outbound IPs (or `0.0.0.0/0` for Atlas)
- [ ] `JWT_SECRET` is unique and strong in production
- [ ] `CLIENT_URL` matches exact Vercel deployment URL(s)
- [ ] `VITE_API_URL` set on Vercel before build
- [ ] `/api/health` returns `database: connected`
- [ ] Login, dashboard, transactions, and Ctrl+K command palette work on production URLs

## License

MIT
