# LUB quality constraints

These constraints apply to the current application. Additional performance or coverage budgets require measurements before adoption.

- No secrets or sensitive identifiers in source, logs, audit payloads, or client responses.
- No TypeScript or lint suppressions, unfinished stubs, skipped tests, or removed assertions to obtain a passing check.
- Requirements and this bar must not be weakened to pass checks.
- Authentication is verified server-side; protected operations enforce ownership. Organization operations enforce capabilities and scope.
- Every increment must pass `npm run check` and `npm run build`.
- Dependency audit: no unresolved high/critical advisories (`npm audit --audit-level=high`). Install dependencies with scripts disabled; inspect any script before enabling it.
- Arabic RTL, keyboard operation, visible focus, and no horizontal overflow at 320/768/1024/1440 pixels. Check in a real browser.
- Missing service credentials must never enable a fake session or persist fake student records.
- External service integration is unverified until tested against that service. Report that boundary explicitly.

Authorized member details may include university/national identifiers, email and phone only after verified server identity and the organization/committee scope checks. Those values must never appear in public interfaces, source, application logs or audit payloads.

Keep current authorization, privacy, validation and workflow assertions intact. Historical progress reports remain available in Git history.
