# Doable

Doable is a personal planner for scheduling tasks by category, tracking completed time against a daily goal, and reviewing progress in the calendar.

## Tech stack

- Next.js App Router, React, and TypeScript
- Tailwind CSS, shadcn/ui with Base UI, and Lucide icons
- Supabase Auth and PostgreSQL

## Routing contract

| URL                 | Behavior                                                                                     |
| ------------------- | -------------------------------------------------------------------------------------------- |
| `/`                 | Daily view for today                                                                         |
| `/?date=YYYY-MM-DD` | Daily view for a valid date. Invalid or repeated `date` redirects to `/`.                    |
| `/?month=YYYY-MM`   | Calendar view for a valid month. Invalid or repeated `month` redirects to the current month. |
| `/login`            | Password login. An authenticated visitor is redirected to `/`.                               |

If both `date` and `month` are present, `date` takes precedence. A valid date redirects to a date-only URL, and an invalid date redirects to `/`.

A valid `date` before the account's signup date redirects to that first allowed day. A valid `month` before the signup month redirects to the signup month. Within that month, days before signup are unavailable. The signup date, today, and the current month use the saved planner timezone, with the browser timezone as a fallback once available and UTC otherwise.

The planner redirects unauthenticated visitors to `/login`. Successful login redirects to `/`, and logout redirects to `/login`. Unknown paths show the 404 page.

Next.js Proxy refreshes Supabase sessions as needed on requests to `/` and `/login` and sends updated cookies back to the browser.

## Scope of this iteration

- Login uses a preconfigured Supabase Auth account. The planner provides a setup prompt when a user has neither a saved plan for the selected day nor saved defaults.
- Tasks must fit within their scheduled day and cannot overlap.
- Completion totals use the scheduled duration of completed tasks.
- Removing a category from planner defaults archives it if a saved task uses it. Archived categories can be restored in Planner settings. Removing an unused category deletes it. Tasks on past days show the current category name, color, and icon. Saved days keep their original daily target.
- Breaks are gaps between tasks. The database stores tasks, and the schedule derives breaks from their timing.
- The planner saves directly to Supabase.

## Deferred tasks

- Add self-service registration and an onboarding walkthrough.
- Allow tasks without a category, show them as Uncategorized in the daily breakdown, and count them toward the daily target.
- Support tasks that cross midnight.
- Track actual time spent on tasks.
- Support offline editing and sync.
- Refine the task deletion confirmation view.

## Getting started

You need Node.js 22 or later, npm, and access to the separate `supabase-labs` repository. For a local database, install the [Supabase CLI](https://supabase.com/docs/guides/local-development) and run Docker.

### 1. Set up Supabase from `supabase-labs`

The migrations live in `supabase/migrations` in the `supabase-labs` repository. With `supabase-labs` checked out beside the Doable frontend checkout, run these from the frontend directory.

```bash
cd ../supabase-labs
supabase start
supabase status
```

Use the local API URL, publishable key (or legacy anon key), and Studio URL from the CLI output. In Studio, create an email/password user under **Authentication → Users**.

For hosted Supabase, apply the migrations from `supabase-labs` to your intended project before running the frontend. Add `doable` to the project's exposed Data API schemas and create an email/password Auth user in that project. [Supabase custom schemas](https://supabase.com/docs/guides/api/using-custom-schemas)

### 2. Configure and run the frontend

From the frontend directory, run:

```bash
npm ci
cp .env.local.sample .env.local
```

Set these values in `.env.local` using the same Supabase environment for the URL, key, and Auth account.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
DOABLE_LOGIN_EMAIL=your_supabase_auth_account_email
DOABLE_LOGIN_NAME=your_display_name
```

The login form asks for that account's password. The configured email stays on the server. The optional display name appears in the login greeting. Use a publishable or anon key for the public variable and keep secret and service-role keys out of it.

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and log in. Restart the development server after changing `.env.local`.

## UI setup

This project uses shadcn preset `b5ZJkN35XM`. The UI configuration is stored in `components.json`.

## Scripts

| Command                | Description                                |
| ---------------------- | ------------------------------------------ |
| `npm run dev`          | Start the development server               |
| `npm run build`        | Create a production build                  |
| `npm start`            | Start the production server after building |
| `npm run lint`         | Run ESLint                                 |
| `npm run format`       | Format the project with Prettier           |
| `npm run format:check` | Check formatting                           |
