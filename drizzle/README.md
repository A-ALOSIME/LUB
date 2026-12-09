# Historical migration fixtures

The SQL files in this directory reproduce the pre-simplification database for regression tests. They are not the current application installer. Metadata snapshots and the obsolete migration/generation commands have been retired.

Use `npm run db:setup` for the current 18-table database contract in `database/`. Existing production databases do not need to replay these historical migrations.
