# XploreWithAman AI Video Editor — starter project

Cloud-first starter for a 500-story presenter-led documentary workflow.

## What this starter does

- Creates projects for a script + presenter footage workflow.
- Uses OpenAI to turn the script into a structured scene plan.
- Creates signed Cloudflare R2 upload URLs for source files.
- Searches Pexels for supplementary stock footage.
- Includes a Storyblocks adapter boundary (production API access requires an approved commercial account; do not scrape its website).
- Queues work to a BullMQ worker.
- Renders a review MP4 with Remotion.
- Stores project status, scenes, assets and approval decisions in Supabase.
- Keeps final publishing behind a human approval gate.

This is a deployable **starter**, not a turnkey 500-video production service. You must create provider accounts, configure secrets, apply the SQL schema, deploy the web app and worker, and validate stock licensing before publishing.

## Architecture

- `web`: Next.js app/API (deploy on Vercel or any Node host)
- `worker`: BullMQ worker + FFmpeg/Remotion (deploy on Railway, Render, Fly.io or a container host)
- `Supabase`: Postgres + Auth
- `Cloudflare R2`: source media, downloaded licensed assets, renders
- `OpenAI`: script scene planning and optional transcription
- `Pexels`: secondary stock search
- `Storyblocks`: adapter placeholder for your contracted API credentials

**Important:** Do not expose provider keys in the browser. The browser uploads directly to R2 using short-lived signed URLs. Keep all API routes authenticated and add row-level security before inviting other users.

## Prerequisites

- Node.js 20+
- npm 10+
- Supabase project
- Cloudflare R2 bucket and API token
- OpenAI API key
- Pexels API key
- Redis instance (Upstash or managed Redis)
- Storyblocks commercial API credentials if you want Storyblocks sourcing
- FFmpeg available in the worker container

## 1. Configure environment

Copy `.env.example` to `.env.local` for the web app and to `worker/.env` for the worker. Use separate secrets in production.

## 2. Database

Run `database/schema.sql` in the Supabase SQL editor. Then enable Supabase Auth and configure your allowed sign-in method.

## 3. Install

From the repository root:

```bash
npm install
npm run dev
```

In another terminal:

```bash
cd worker
npm install
npm run dev
```

For Remotion dependencies, install in the worker:

```bash
cd remotion
npm install
```

The root workspace includes the web app. The worker and Remotion folders are separate deployable services.

## 4. Upload workflow

1. Sign in and create a project (wire your preferred auth UI to Supabase Auth).
2. Upload the script text in the project form/API.
3. Request a signed R2 upload URL for the raw presenter video.
4. PUT the file to that URL.
5. Call `/api/projects/:id/process`.
6. Worker plans scenes, searches stock footage, writes scene/asset records and renders a review MP4.
7. Review the video; approve or request revisions.
8. Only approved projects can be marked ready for final export.

## 5. Deploy

### Web
- Push repository to GitHub.
- Create a Vercel project from the repo.
- Set the web environment variables from `.env.example`.
- Set `WEB_BASE_URL` to your deployed URL.
- Deploy.

### Worker
- Deploy `worker/` as a separate Node service with a Docker-capable runtime.
- Set worker environment variables.
- Use a Redis URL reachable by both web and worker.
- Ensure FFmpeg is installed in the worker image.
- Start command: `npm run start`.

### Storage
- Create an R2 bucket.
- Create an R2 API token with object read/write permissions limited to that bucket.
- Configure CORS to allow PUT from your web app origin.
- Use a custom public domain or signed GET URLs for playback. Do not make raw footage public.

## 6. API endpoints

- `POST /api/projects` — create project with script
- `POST /api/projects/:id/assets/presign` — get signed R2 upload URL
- `POST /api/projects/:id/process` — enqueue production
- `GET /api/projects/:id` — read project and scenes
- `POST /api/projects/:id/approval` — approve or request revision

## 7. Scaling to 500 stories

Use one project per story and immutable render versions. Add worker concurrency gradually (start at 1–2 render jobs). Add retry/backoff, storage lifecycle rules, job-cost tracking, and a human review queue. Never run 500 renders concurrently. Keep source footage and licensed downloads until the project is approved and your retention policy permits deletion.

## 8. Rights, accuracy and editorial safeguards

- Pexels API terms and each asset's license govern use; verify commercial use and attribution requirements at the time of use.
- Storyblocks access, API use and distribution rights depend on your paid agreement.
- A stock clip is not evidence that a historical event happened. Tag modern illustrative footage as `reenactment` or `illustrative`.
- Store provider, asset ID, license/receipt reference, download timestamp and intended project on every asset.
- Do not publish automatically. Approval is mandatory.
- Do not generate or alter the presenter's face. Preserve the original recording and voice.

## 9. Current limitations

This starter uses a simple first-pass timeline and placeholder asset selection. A production editor should add:
- Speech-to-text word timestamps and forced alignment.
- Video scene detection and presenter shot selection.
- Clip preview/transcode and quality scoring.
- Music licensing integration and audio ducking.
- Scene-level revision UI and render versioning.
- Per-user RLS policies and audit logs.
- Storyblocks API adapter implementation using the exact endpoints in your contract.

## 10. Security checklist

- Use Supabase Auth; never trust a project ID from the client without checking ownership.
- Add RLS to all tables before production use.
- Keep R2, OpenAI, Pexels, Storyblocks and Redis secrets server-side.
- Limit signed upload URLs to short expiry and exact object keys.
- Validate file type, size and duration before processing.
- Add rate limits and webhook/job authentication.
