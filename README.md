# Task Manager

A small full-stack task manager I built with the MERN stack — MongoDB, Express, React, and Node. You sign up, log in, and manage your own tasks: title, description, status, priority, a due date, a location, and optionally a file attached to it. Each task shows live weather for wherever you set as its location, and you get an email when a task is created and again when you mark it done.

It's split into two apps that run independently — `backend/` is the API, `frontend/` is the React dashboard — so you run (and eventually deploy) them separately.

## What it actually does

- Email/password auth with hashed passwords and JWTs. Nothing fancy, just the standard bcrypt + jsonwebtoken combo.
- Full CRUD on tasks, but scoped per user — every query filters by `req.user._id` so nobody can see or touch someone else's tasks, even if they guess an ID.
- Filtering by status and priority, a text search across title/description, and a due-date range, all combined with page-based pagination on the same endpoint.
- File attachments go straight to Cloudinary through Multer — the server never touches the file on disk, which matters if you're deploying somewhere with an ephemeral filesystem like Render.
- A weather badge on each task card that calls OpenWeatherMap through the backend (so the API key never sits in frontend code) and shows the temperature and conditions for that task's location.
- Nodemailer sends a confirmation email on creation and a "you did it" email when a task flips to `DONE`. Both are fire-and-forget — if email fails, it just logs a warning instead of breaking the request. A task manager shouldn't stop working because someone's SMTP creds are wrong.

## Stack

Backend: Node/Express, Mongoose, JWT + bcryptjs, Multer + Cloudinary, Nodemailer, Axios (for the weather calls).
Frontend: React with Vite, React Router v6, Tailwind, lucide-react for icons, Axios with an interceptor that attaches the token automatically.

State management is just Context API + component state — no Redux or React Query. For an app this size that would've been overkill; the task list is really the only thing that needs shared state and a plain fetch-on-mount-and-on-filter-change pattern handles it fine.

## Running it locally

You need Node 18 or 20, and either a MongoDB Atlas cluster or a local Mongo instance.

```bash
# backend
cd backend
cp .env.example .env 
npm install
npm run dev         

# frontend
cd frontend
cp .env.example .env
npm install
npm run dev        
```

Register an account in the browser, then create a task and set its location to a real city to see the weather badge do something. Attach a file to it too, just to confirm Cloudinary is actually wired up before you assume it is.

## Getting the API keys

If you're missing any of these, they're all free-tier and quick to set up:

**MongoDB Atlas** — spin up a free M0 cluster, add a database user under Database Access, whitelist `0.0.0.0/0` under Network Access (or your host's IP once deployed), then grab the connection string from Connect → Drivers.

**Cloudinary** — sign up, and your Cloud Name / API Key / API Secret are just sitting on the dashboard the moment you log in. No configuration needed on their end.

**OpenWeatherMap** — sign up, confirm your email, and a default key is generated for you under My API Keys. Give it a little while after signing up — new keys sometimes take 10–60 minutes to actually activate, which is annoying if you're testing it right away and it looks broken when it's actually just not live yet.

**Email** — the code uses a plain SMTP transport, so it doesn't care which provider you use. I'd lean toward Resend over Gmail for this: create an API key, set `EMAIL_HOST=smtp.resend.com`, `EMAIL_USER=resend`, `EMAIL_PASS=<your key>`, and you're done. Gmail works too, but you have to turn on 2-Step Verification first and generate an App Password specifically — your normal Gmail password won't work here.

## API routes

| Method | Route | Auth? | What it does |
|---|---|---|---|
| POST | `/api/auth/register` | no | create an account |
| POST | `/api/auth/login` | no | log in, returns user + token |
| GET | `/api/auth/me` | yes | who am I |
| GET | `/api/tasks` | yes | list tasks — `page`, `limit`, `status`, `priority`, `search`, `startDate`, `endDate`, `sortBy`, `order` |
| GET | `/api/tasks/:id` | yes | one task |
| POST | `/api/tasks` | yes | create (multipart, file field is `file`) |
| PUT | `/api/tasks/:id` | yes | update |
| DELETE | `/api/tasks/:id` | yes | delete |
| GET | `/api/tasks/weather/:city` | yes | current weather for a location |

Protected routes expect `Authorization: Bearer <token>`.

## Deploying

**Backend → Render.** Point it at the repo, root directory `backend`, build command `npm install`, start command `npm start`. Copy every variable from `.env.example` into Render's environment settings with your real values.

**Frontend → Vercel or Netlify.** Root directory `frontend`, build command `npm run build`, output directory `dist`. Set `VITE_API_URL` to your Render URL plus `/api`. Once that's live, go back to Render and set `CLIENT_URL` to your deployed frontend URL, or CORS will block the requests.

MongoDB doesn't need a separate deploy step — it's already on Atlas from the setup above.

## Things worth knowing

- The weather badge fetches per card on every render of the dashboard, which means the same city gets requested repeatedly if you've got several tasks in the same location. Caching that in context (or just keying by city for the session) would cut down on API calls if you were running this for real.
- Email sending is deliberately non-blocking — creating a task doesn't wait on it. That's the right call for UX, but it also means a silently misconfigured SMTP setup won't show up anywhere except the server logs, so check those if emails aren't arriving.
- There's no refresh-token flow — the JWT just expires after 7 days and the user gets bounced to `/login`. Fine for a project like this, not what I'd ship for something with real users.
- No automated tests yet. If I kept working on this, that's the next thing I'd add before anything else.