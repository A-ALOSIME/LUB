# Current database contract

The application uses 18 PostgreSQL tables in the `lub` schema. Supabase manages the separate `auth` and `storage` schemas. Domain functions and row-level security enforce account identity, organization/committee scope, publication settings and immutable workflow history.

## Canonical source and installation

- `database/contract-files.ts` declares the dependency order of the 27 domain SQL files.
- `database/install.ts` assembles those files inside one transaction with a fresh-project guard. There is no duplicated SQL snapshot to keep synchronized.
- `npm run db:setup` initializes a NEW Supabase development project using `DATABASE_URL`. It refuses an existing `lub` schema and requires managed Auth/Storage tables.
- `npm run --silent db:sql` prints the same transaction for the Supabase SQL Editor without reading database credentials.
- `npm run db:seed` adds only the synthetic demonstration organization, committee and academic term; it does not create an Auth account.
- `npm run admin:bootstrap -- --email you@example.com` initializes the first administrator only after that account has verified email and completed onboarding. Existing administrators are managed through the authorized interface.

All installation SQL runs transactionally. Failure leaves no partially installed application schema. These commands are for a separate development project; this repository cleanup does not apply database changes to the live service.

## Tables

| Domain | Tables |
| --- | --- |
| Accounts | users, private_student_identifiers, access_assignments |
| Organizations | organizations, committees, organization_memberships, committee_memberships, organization_opening_requests, academic_terms |
| Membership | membership_campaigns, membership_cases |
| Content | organization_content, event_registrations, tasks, task_participants, skills, assets |
| Workflow history | history_events |

Profiles, publication settings, account links/skills/notifications, question snapshots, answers and typed hour entries are held in constrained JSONB fields on their owning records. Private identifiers remain encrypted and separate from public profile results.

## Application mappings and tests

`src/db/schema.ts` contains selected-column Drizzle mappings for the two tables used by typed application queries. It is not a second DDL schema. Other reads and writes use the domain SQL functions.

`tests/fixtures/legacy-schema.ts` and the SQL in `drizzle/` are frozen fixtures for historical regression tests. Current `schema18-*.test.ts` suites exercise the domain modules in `database/`; `database-installation.test.ts` additionally executes the complete fresh-project installer, validates the active mappings and checks rollback, permissions and seed idempotency.

Do not use the historical fixtures to provision a new application database. Database backups, credentials, exports of personal data and uploaded user files belong outside the repository.
