# ResumeFit AI

AI-powered resume analysis tool. Upload a resume, paste a job description, and get a detailed match report powered by Google Gemini.

## Tech Stack

- **Frontend** — React 19, Vite, Tailwind CSS 4, React Router 7, Axios
- **Backend** — Node.js, Express 5, MongoDB Atlas, Mongoose, JWT, bcryptjs
- **AI** — Google Gemini API (`@google/genai`)
- **File parsing** — pdf-parse (PDF), Mammoth (DOCX)

---

## Project Structure

```
resumefit-ai/
├── client/          # React + Vite frontend
└── server/          # Node.js + Express backend
```

---

## Environment Variables

### `server/.env`

```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/resumefit
JWT_SECRET=<long-random-secret>
JWT_EXPIRES_IN=1d
GEMINI_API_KEY=<your-gemini-api-key>
CLIENT_ORIGIN=http://localhost:5173
```

### `client/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Setup & Start

### 1. Install dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Start the backend

```bash
cd server
npm run dev        # nodemon (auto-restart on changes)
# or
npm start          # plain node
```

Server runs on `http://localhost:5000`.

### 3. Start the frontend

```bash
cd client
npm run dev
```

Frontend runs on `http://localhost:5173`.

---

## Features

- **Registration & Login** — JWT-based authentication with bcrypt password hashing
- **Session restore** — Token stored in `localStorage`; session restored on page reload
- **Protected routes** — Unauthenticated users are redirected to `/login`
- **Resume upload** — PDF and DOCX, max 5 MB
- **AI analysis** — Gemini compares resume against job description
- **Match score** — Calculated server-side from requirement statuses
- **Analysis history** — Each user sees only their own reports
- **Report detail** — Full requirement breakdown with evidence
- **PDF download** — Download any saved report as a formatted PDF
- **Logout** — Clears token and redirects to login

---

## API Endpoints

### Auth (no token required)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user (token required) |

### Analyses (JWT required)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/analyses/analyze` | Upload resume + job description |
| GET | `/api/analyses/history` | List user's reports (newest first) |
| GET | `/api/analyses/history/:id` | Get one report (owner only) |

### Other

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Server health check |
| GET | `/api/gemini/test` | Test Gemini connection |

---

## Manual Testing (VS Code REST Client)

Use `server/test-auth.http`:

1. Run **Register** or **Login**
2. Copy the `token` value from the response (no quotes)
3. Set `@token = <paste here>` in the file
4. Run **Get current user** — should return your profile

---

## Security Notes

- JWT secret and Gemini API key live only in `server/.env` — never in frontend code
- `userId` on every analysis is set from the verified JWT, never from client input
- History and detail endpoints query by both `_id` and `userId` — one user cannot access another's reports
- Ownerless legacy records (created before auth was added) are not exposed to any user
- Passwords are hashed with bcrypt (cost factor 12) and never returned in responses
- `localStorage` JWT storage is suitable for development; for production, migrate to `HttpOnly` cookies

---

## PDF Download

On any saved report detail page, click **Download PDF Report**. The PDF is generated entirely in the browser using jsPDF — no extra server request is made and Gemini is not called again.

---

## Deploy the backend to Render

The root `render.yaml` configures the Express API as a Render web service. In Render, create a **Blueprint** from this repository and provide these environment variables when prompted:

- `MONGODB_URI` — your MongoDB Atlas connection string
- `JWT_SECRET` — a long, random secret
- `GEMINI_API_KEY` — your Google Gemini API key
- `CLIENT_ORIGIN` — the exact URL of your deployed frontend, such as `https://your-site.netlify.app`

Keep these values in Render's environment settings; do not commit them or put backend secrets in the frontend. Render provides `PORT` automatically. Ensure your MongoDB Atlas network access rules allow connections from the Render service.

After deployment, verify `https://<your-render-service>.onrender.com/api/health` returns a healthy response. Set the frontend's `VITE_API_URL` to `https://<your-render-service>.onrender.com/api` and redeploy the frontend.

---

## Build for Production

```bash
cd client && npm run build   # outputs to client/dist/
```

Serve `client/dist/` with any static host (Vercel, Netlify, S3+CloudFront). Point `VITE_API_URL` to your deployed backend URL.
For Netlify, `client/public/_redirects` provides the SPA fallback so direct routes and page refreshes serve `index.html`.
