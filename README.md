# A Tree for Me

A small anonymous wish tree built with React, Vite, and Tailwind CSS. Wishes are stored in Supabase when configured and fall back to an in-memory/demo adapter when the Supabase variables are absent.

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env.local` instead of `cp`.

## Supabase setup

1. Create a Supabase project.
2. In the Supabase SQL editor, run the migration at `supabase/migrations/20241218000000_create_wishes.sql` (or apply it with the Supabase CLI).
3. Copy the project URL and **public anon key** from Project Settings → API into `.env.local`:

   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key
   ```

4. Restart Vite after changing environment variables.

The migration enables RLS and permits anonymous/authenticated clients to select and insert wishes only. Update and delete are intentionally not granted or permitted. Realtime is enabled for the `wishes` table so new ornaments appear without a refresh.

> Never put `SUPABASE_SERVICE_ROLE_KEY` or any other secret key in `.env`, Vite code, or a Vercel client environment variable. The service-role key bypasses RLS and must remain server-side only.

## Vercel

In the Vercel project, open **Settings → Environment Variables** and add these two variables for the environments that should use Supabase:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Redeploy after saving them. If either variable is missing, the app intentionally uses the local/demo fallback so previews remain runnable.

## Commands

```bash
npm run typecheck
npm run build
```
