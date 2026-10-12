# Urban Nilam Studio

Sanity Studio v3 for the Urban Nilam Content Lake.

## First-time setup (once the right account is available)

1. `cd sanity-studio && npm install`
2. `npx sanity login` (use the account under org `o3ptayn4q`)
3. In the Sanity dashboard, create a project **Urban Nilam** under organization `o3ptayn4q`, dataset **production**.
4. Set env vars (either repo-root `.env.local` or shell):
   ```
   SANITY_STUDIO_PROJECT_ID=<the new id>
   SANITY_STUDIO_DATASET=production
   ```
5. `npm run dev` to run locally at http://localhost:3333
6. `npm run deploy` to deploy at `<name>.sanity.studio`

## Schema source of truth

`schemas/` mirrors `../design_handoff_urban_nilam/sanity-fields.md` 1:1:
- 10 document types in `schemas/documents/`
- Shared objects + blockContent in `schemas/objects/`
- `schemas/index.ts` aggregates everything into `schemaTypes`

## Singletons

Six document types are singletons (one document each in Studio):
`siteSettings`, `homePage`, `aboutPage`, `contactPage`, `projectsPage`, `footer`.

Enforced in two places:
- `structure.ts` surfaces them as single document nodes.
- Document actions filter out `duplicate` and `delete` on these types.

## Data migration from the Next.js seed

Once the project exists:

```bash
# From repo root
node scripts/export-seed-to-ndjson.mjs > seed.ndjson
cd sanity-studio
npx sanity dataset import ../seed.ndjson production
```

The `scripts/export-seed-to-ndjson.mjs` migrator reads `src/data/*` and emits
Sanity-shaped documents matching the schemas here. **To be written in session 2
once the project exists** — schema stability wins first.

## TypeGen

Run `npm run typegen` after any schema change — writes types to
`../src/sanity.types.ts` so the Next app imports typed queries.
