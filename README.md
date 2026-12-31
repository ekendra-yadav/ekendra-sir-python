# Young Crafts Academy — Python Documentation

A React + Vite documentation website inspired by the clear navigation and hands-on examples found in coding reference sites. It is written for learners aged 12–13 and guided by Ekendra Sir.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in your browser.

## Documentation experience

- Browse searchable documentation collections for Python Basics, Turtle Graphics, Tkinter GUI, and AI & Smart Projects.
- Open any of the 141 topic pages directly from the left documentation navigation.
- Read beginner-friendly explanations, connect ideas to everyday examples, and use topic-specific code examples.
- Edit and run browser-compatible Python examples with the embedded Pyodide editor.
- Copy desktop-only Turtle and Tkinter examples into a local Python editor to run them.
- Follow the Windows Python installation walkthrough using the supplied screenshots with red click highlights.
- Ask Ekendra Sir for a contextual hint using the 3D tutor avatar.
- Track pages marked as read; progress is saved in the browser on the current device.

## Project structure

- `src/components/` — reusable interface, documentation sidebar, editor, installation guide, and tutor widget
- `src/data/curriculum.js` — documentation collections and topic navigation
- `src/data/lessonContent.js` — topic explanations, topic-specific examples, expected output, and installation guide content
- `src/pages/` — documentation article and search pages
- `src/styles/` — responsive layouts and light/dark themes
- `public/assets/brand/` — Young Crafts Academy brand assets
- `public/assets/icons/` — Python, Turtle, Tkinter, and AI collection icons
- `public/assets/mentor/` — 3D Ekendra Sir tutor avatar generated from the user's supplied reference photos
- `public/assets/favicon/` — browser favicon
- `public/assets/install-guide/screenshots/` — supplied and annotated Windows installation screenshots

## Code execution notes

- Python Basics and beginner AI examples run in the browser through Pyodide. An internet connection is needed the first time the Python runtime loads.
- Turtle Graphics and Tkinter examples are desktop Python programs. They can be edited and copied in the website, but must be run on a computer with Python installed because a browser editor cannot open native desktop windows.
- The Python installation topic is a step-by-step Windows guide, not a coding exercise.

## Login, Signup & Real Database (Supabase)

This website requires users to sign up or log in using **Supabase** (PostgreSQL + Auth). Completed lessons are synced per user to the database, and an **admin-only Users page** is protected on the database side with Supabase Row Level Security (RLS).

### Setup steps

1. Create a free project at [supabase.com](https://supabase.com).
2. In your Supabase Dashboard, open **SQL Editor → New query**, paste the contents of `supabase/schema.sql`, and click **Run**.
3. Copy `.env.example` to `.env` in this folder and fill in your values from **Supabase Dashboard → Settings → API**:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   ```
   *(If you deploy to Vercel/Netlify/etc., add these same two environment variables in your host settings.)*
4. Restart the dev server (`npm run dev`), open the website, and **sign up** with your own email address.
5. Make **only your account** the admin by running this in **Supabase → SQL Editor** (replace the email with yours):
   ```sql
   update public.profiles set role = 'admin' where email = 'your-email@example.com';
   ```
6. Refresh the website — you will see **Users (Admin)** in the sidebar. No student account can see that button or query other users' rows.

> **Optional (for younger students):** By default, Supabase asks new signups to verify their email address. If you want students to log in immediately after signing up, disable **Confirm email** under **Authentication → Sign In / Providers → Email** in your Supabase Dashboard.
