# Ledgerly

A personal expense tracker built with Next.js (App Router), TypeScript, MongoDB, NextAuth, Zod, Recharts.

**Live demo:** https://ledgerly-kappa-bice.vercel.app/

**Demo login:** `demo@ledgerly.app` / `Demo@1234`

## Features

- Register, log in and log out (email and password)
- Each user sees only their own transactions
- Add, view, edit and delete transactions (title, amount, type, category, date, note)
- Confirmation before deleting, form validation, success and error messages
- Loading, empty and error states
- Filter by type, category and month
- Dashboard: total income, total expense, balance, transaction count, recent transactions
- Charts: expenses by category (pie) and income vs expense (bar)
- AI spending summary with an optional month selector (monthly summary)
- CSV export of the filtered transactions
- Dark mode (remembered in the browser)
- Responsive and mobile friendly

## Tech stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS · MongoDB Atlas with Mongoose · NextAuth v4 (credentials) · bcryptjs · Zod · Recharts · Google Gemini (`@google/genai`)[Is not implemented on the live project.]

## Authentication approach

- Email and password accounts. Passwords are hashed with bcrypt and stored only as hashes.
- NextAuth credentials provider with a JWT session in an HTTP-only cookie (7 days).
- The home page checks the session on the server and redirects logged-out visitors to `/login`.
- **Data isolation:** every API route reads the user id from the signed session, never from the request. Every database query filters by both the record `_id` and the `userId`. Another user's transaction therefore returns `404`, and a request without a session gets `401`.
- All input is validated on the server with the same Zod schemas the forms use.

## AI implementation

- The **Analyze my spending** button sends only per-category expense totals (no titles or notes) to `POST /api/analyze`. The endpoint requires a logged-in user.
- With `GEMINI_API_KEY` and `GEMINI_MODEL` set, the server asks Gemini for a structured JSON answer (highest category, spending pattern, two suggestions) and validates it with Zod.
- If the key is missing, the model fails, or the answer is invalid, the app uses a rule-based summary with the same structure. The card shows whether the result came from Gemini or from rules.
- Choosing a month before clicking the button gives a monthly summary.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/register` | Create an account |
| GET / POST | `/api/transactions` | List (filters: `type`, `category`, `month=YYYY-MM`) / create |
| GET / PATCH / DELETE | `/api/transactions/:id` | Read / update / delete one transaction |
| POST | `/api/analyze` | AI or rule-based spending summary |
| GET / POST | `/api/auth/*` | NextAuth |

## Project structure

```text
app/            pages (dashboard, login, register) and API routes
components/     UI components (ledger, charts, table, form, auth form)
lib/            database, auth, validation, API client, insights
models/         Mongoose models (User, Transaction)
scripts/        seed script for the demo account
```

## Setup

Use Node.js 20.9 or newer.

```sh
npm install
cp .env.example .env.local   # then fill in the values
npm run seed                 # creates the demo account and sample data
npm run dev
```

Open http://localhost:3000.

## Environment variables

| Name | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string, including the database name |
| `NEXTAUTH_SECRET` | Random secret. Generate with `openssl rand -base64 32` |
| `NEXTAUTH_URL` | `http://localhost:3000` locally, your site URL in production |
| `GEMINI_API_KEY` | Optional. Enables live AI summaries |
| `GEMINI_MODEL` | Optional. A Gemini model id available to your key |

## Deployment (Vercel)

1. Create a free MongoDB Atlas cluster. Under Network Access, allow `0.0.0.0/0` so Vercel can connect.
2. Push the repository to GitHub and import it in Vercel (Next.js preset).
3. Add the environment variables above. Set `NEXTAUTH_URL` to the Vercel URL.
4. Deploy, then run `npm run seed` once locally with the production `MONGODB_URI` to create the demo account.

## Verification

```sh
npm run lint
npx tsc --noEmit
npm run build
```
