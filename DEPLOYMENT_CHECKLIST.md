# Production launch checklist

- [ ] Create Supabase project; apply `database/schema.sql`.
- [ ] Add Supabase Auth and owner-scoped RLS policies.
- [ ] Create R2 bucket and least-privilege API token.
- [ ] Configure R2 CORS for exact web origin.
- [ ] Obtain OpenAI API key and set spend limits.
- [ ] Obtain Pexels API key; review current API terms.
- [ ] Obtain Storyblocks commercial API access and exact integration spec.
- [ ] Configure Redis.
- [ ] Implement authenticated project ownership checks in every API route.
- [ ] Implement file size/type/duration validation and malware scanning.
- [ ] Implement worker download from R2 and asset selection.
- [ ] Implement Remotion render, upload MP4 to R2, and signed preview URL.
- [ ] Add scene-level review and revision workflow.
- [ ] Add final export endpoint that only accepts `approved` projects.
- [ ] Add audit log, rate limits, cost tracking and retention policy.
- [ ] Test 5 pilot stories before batch processing.
