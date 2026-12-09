# PoseMate

PoseMate is a mobile-first posing guide for people who want better dating-profile photos without memorizing complicated posing advice. Pick a setting and open a visual pose guide in two taps.

## Stack

- Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4
- Firebase Firestore, Storage, Authentication, and Admin SDK
- Radix Dialog and Sonner (lean shadcn-style primitives)

## Local setup

1. Run `npm install`.
2. Copy `.env.example` to `.env.local` and fill every value.
3. In Firebase Console, enable Firestore, Storage, and Email/Password Authentication.
4. Create a Firebase service account and put its project ID, client email, and private key in the server-only environment variables.
5. Run `npm run seed` to create the ten starter settings.
6. Run `npm run dev` and open `http://localhost:3000`.

Never prefix Admin SDK credentials or `ADMIN_API_KEY` with `NEXT_PUBLIC_`; they must remain server-only.

## Create the first admin

Create an Email/Password user in Firebase Authentication. Then either:

- add that email to the comma-separated `ADMIN_EMAILS` environment variable; or
- create `admins/{uid}` in Firestore (the document body may be empty).

The server validates the Firebase ID token and issues a five-day, HTTP-only session cookie. Protected admin pages verify that session again on the server. The Firestore and Storage rules use `admins/{uid}` for browser-side admin writes, so create that document even when using the email allowlist if the admin UI will upload, edit, or delete content.

## Admin agent API

`POST /api/admin/poses` accepts JSON with a hosted image URL or multipart form data with an image. Authenticate with `X-Admin-API-Key: $ADMIN_API_KEY`. A signed-in admin session cookie is also accepted.

JSON request:

```bash
curl -X POST https://your-domain.com/api/admin/poses \
  -H "Content-Type: application/json" \
  -H "X-Admin-API-Key: $ADMIN_API_KEY" \
  -d '{
    "title": "Leaning on a tree",
    "description": "Rest one shoulder lightly and keep your weight on the back foot.",
    "imageUrl": "https://example.com/pose.jpg",
    "settingIds": ["park"],
    "tags": ["casual", "full-body"]
  }'
```

Multipart request:

```bash
curl -X POST https://your-domain.com/api/admin/poses \
  -H "X-Admin-API-Key: $ADMIN_API_KEY" \
  -F 'image=@./pose.jpg' \
  -F 'title=Leaning on a tree' \
  -F 'description=Rest one shoulder lightly and keep your weight on the back foot.' \
  -F 'settingIds=["park"]' \
  -F 'tags=["casual","full-body"]'
```

Images are limited to 10 MB. Successful responses contain the new Firestore document ID and final image URL.

## Security rules

Install the Firebase CLI, authenticate, select the project, and deploy:

```bash
firebase use your-project-id
firebase deploy --only firestore:rules,storage
```

Public visitors can read settings and poses and create a tightly validated setting request. Only authenticated UIDs present in `admins/{uid}` can write settings, poses, or pose images.

## Vercel deployment

Import the repository into Vercel, add all variables from `.env.example` to the project settings, and deploy. Use the production Firebase web app values for `NEXT_PUBLIC_*`. Keep `ADMIN_API_KEY` long and random, and preserve newlines in `FIREBASE_ADMIN_PRIVATE_KEY` as escaped `\n` sequences. The default `npm run build` command is sufficient.

## Commands

- `npm run dev` — local development
- `npm run build` — production build and type check
- `npm run lint` — ESLint
- `npm run seed` — idempotently seed starter settings
