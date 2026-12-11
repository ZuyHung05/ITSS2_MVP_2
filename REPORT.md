# Setup report

- The three requested Markdown requirements were found in `tailieu/` and copied to `docs/requirements/` under the requested names.
- Roles are per Workspace. Creating a Workspace automatically inserts a `LEAD` membership in the same database statement. TL transfer is blocked until an explicit workflow is implemented.
- The schema includes invitations, modules, weekly checkpoints, task plans and revisions, submissions/reviews, private help requests, support offers and handoffs, and a one-award-per-task ledger. APIs and authorization checks still need implementation.
- Workspace-scoped authorization and cross-table membership checks must be implemented in the backend service layer before real users can access the data. The Angular/NG-ZORRO frontend currently uses sample UI data; it has no login or business APIs.
- Seed rows cover two Workspaces, a TL and five Members, invitation states, task/checkpoint states, support offers/handoffs, and accepted points. They are deterministic fixtures, not login credentials. The point allocations are sample fixture values; the production formula awaits Product Owner approval.
- Local and Supabase use the same Flyway migrations. Only `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` change between environments.
- Java 17 (`17.0.12`) is the supported local JDK; the backend Maven configuration now targets Java 17. The latest environment check found no Docker or Maven command in PATH, and frontend dependencies are not installed. The Maven wrapper could not create its distribution cache outside the workspace. `git init` was denied by the filesystem permissions for `.git`.
- Offline tests require a one-time online install/cache of the PostgreSQL image, Maven wrapper distribution and dependencies, npm packages, Playwright browser, and MCP package. No lockfile could be generated while npm registry access was unavailable.
- On 2026-12-11 the frontend was rebuilt as an Angular 22/NG-ZORRO scaffold following the UI guide and HTML reference density. `npm install` failed with `ENOTFOUND registry.npmjs.org`; `npm run build` therefore failed because `ng` is unavailable. Build validation remains open until packages can be installed.
