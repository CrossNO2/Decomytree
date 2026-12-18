# A Tree for Me

A small anonymous wish tree built with React, Vite, and Tailwind CSS. Ornament metadata is public, while wish messages are protected by per-wish anonymous access tokens and a private owner token.

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env.local` instead of `cp`.

## Supabase setup

1. Create a Supabase project.
2. Apply the migrations in order, including `supabase/migrations/20241218000001_secure_wish_access.sql` and `supabase/migrations/20241218000002_fix_ornament_type_compatibility.sql`, using the Supabase SQL editor or CLI. Review the security migrations before applying them; this app does not run migrations automatically.
3. Copy the project URL and **public anon key** from Project Settings → API into `.env.local`:

   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key
   ```

4. Restart Vite after changing environment variables.

The security migration removes public access to `wishes` and stores SHA-256 hashes of per-wish access tokens and the owner token in protected tables. Anonymous inserts, metadata listing, own-wish reads, and owner reads are exposed only through locked `SECURITY DEFINER` RPCs with explicit grants. The public tree receives only ornament metadata through `wish_metadata`; realtime never publishes message or token fields. New per-wish tokens expire 90 days after creation; the owner token expires 365 days after migration or rotation. Expired tokens are rejected server-side by every message-reading RPC.

### Private owner URL

The owner token is generated once for the migration and must be shared out-of-band with Bduc. Do not put it in `.env`, Vercel variables, source code, or a query string. Use it only in the URL fragment, which is not sent in HTTP requests or referrers:

```text
https://your-domain.example/#owner=<raw-owner-token>
```

Anyone with this private URL can read all messages until its 365-day expiry, so treat it like a password. To rotate it, generate a new strong token offline, calculate its SHA-256 digest offline, and as a trusted database operator update `public.owner_access_tokens.owner_token_hash` and set `expires_at = now() + interval '365 days'`; never run that operation from the browser. To revoke it immediately, set `expires_at = now()` (or delete the single owner row), then issue a new hash when ready. Existing wishes created before the security migration remain available to the owner; their original senders cannot be retroactively issued a token. New senders receive a per-wish token from the insert RPC, retained only in the browser session and never broadcast; each expires after 90 days.

## Vercel

In the Vercel project, open **Settings → Environment Variables** and add only:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Redeploy after saving them. Never add `SUPABASE_SERVICE_ROLE_KEY` or the private owner token to Vercel client environment variables. The service-role key bypasses RLS and must remain server-side only.

## Commands

```bash
npm run typecheck
npm run build
```
