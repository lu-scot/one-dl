version: 5
- always update version (+1) when editing this file

<!-- shared:start -->
# Agent instructions

Apply only rules relevant to the stack and features present. Repository instructions may add stricter requirements. No rule grants permission to commit, push, publish or open a PR.

- Keep project-specific rules outside the generated block. If an update
  would overwrite local edits inside that block, stop and show the diff.
  These instructions do not grant permission to commit, push or publish.

## 0. Before writing code

- Before changing files for a platform, read the relevant platform roadmap, architecture, build, and validation documentation in this repository. Resolve any documented decision gate before implementing one of its alternatives.
- Before removing or replacing a feature, a background job or a stored data model, read the ADRs in `adr/` and the pull request that added it (`git log -S`, `gh pr view --comments`). Tell the owner what it protects against and what the replacement costs before writing code. A replacement gets an ADR in the same change, with the alternatives rejected and why.
- Read what already exists. Find a sibling file solving a similar problem and copy its structure, naming, and patterns.
- Match the prefix conventions of nearby code. If components are named `dash-*`, do not introduce `widget-*`.
- Keep a change to the requested work, without unrelated formatting or dependency changes.
- When handing work back, list the checks you ran with their results, and say which ones could not run.

## 1. Style and design system

- For any UI work, use [Lu's Design](https://github.com/lu-scot/lus-design)
  as the source of truth for components, variants, states and design tokens.
  Check its INVENTORY.md, INTEGRATION.md and gallery before writing UI code.
- Create or change components only in Lu's Design. Include their styles,
  responsive behaviour, accessibility, tests, documentation and interactive
  examples there. Never copy a component from another app, fork it locally,
  or override its appearance or behaviour in the consumer.
- Keep screen composition, application data, translations, business logic
  and platform actions in the app. Pass them through supported component APIs.
- If a component or platform implementation is missing, develop it in
  Lu's Design first. If that requires a framework or architecture decision,
  ask the owner before proceeding. Never publish private app code, data,
  credentials or fixtures in the shared library.
- Consume a pinned revision containing the change. Verify a clean build
  and compare the affected screens across supported sizes, themes, input
  methods and loading, empty and error states before removing a local copy.
  Leave untouched legacy UI in place until its migration is approved.
- Use the library's spacing, colour, typography, surface and breakpoint
  tokens. Add reusable tokens only in the library. Prefer existing spacing
  tokens over ad hoc values. Reuse utility classes by meaning and check
  every supported theme.

## 2. Code organization

- Treat 500 lines as a review signal, not an automatic split. Split by responsibility when a file has multiple reasons to change.
- No helpers, factories, or wrappers for hypothetical future needs. Extract repeated logic after three concrete uses, or earlier when it isolates a substantial contract or risk.
- Use one function for each user-visible behaviour. Before changing it, locate every caller and alternative implementation with `git grep`. Fix the shared function.

## 3. Error handling

- Validate untrusted data at trust boundaries: HTTP endpoints, CLI args, message payloads, files, persistence reads, and third-party responses. Avoid redundant validation, but assert important internal invariants where violating them would corrupt data or hide a bug.
- Never silent-catch. Every `catch` either re-throws, returns an explicit error result, or logs with enough context to diagnose. Empty catch block = bug.
- Do not silently recover from an unexpected state. Return a useful error, fail visibly, or use an observable fallback defined by the product contract.
- Do not wrap code that cannot throw in `try/catch`.

## 4. Boundary types

- Decode external data into explicit types at runtime. Type assertions do not validate input.

## 5. Imports and dependencies

- Before adding a package, check the standard library and existing dependencies. Add a maintained package when it materially reduces complexity, security risk, or maintenance cost.
- Commit the lockfile (`Cargo.lock`, `package-lock.json`, `pnpm-lock.yaml`, `go.sum`, `composer.lock`). Do not delete it.
- Do not downgrade a package without a written reason in the commit body.
- Prefer packages from the ecosystem's normal registry over tarball URLs or Git refs. Document and review any source exception.
- Keep dependencies on supported, patched releases. Use automated update PRs when appropriate, and validate compatibility, changelogs, migrations, and tests before accepting an update. Track blockers for deferred security or major-version upgrades.

## 6. Comments and diagnostics

- Keep comments sparse.
- Comment only when the *why* is non-obvious: a workaround for a specific bug, a hidden invariant, a counter-intuitive choice.
- Do not explain *what* the code does. Identifier names and types already do that.
- An exported function may carry a docstring when its signature does not state the whole contract: units, accepted ranges, ordering guarantees, what happens on failure, whether an argument is mutated. That is the contract for callers, and it is what §17 means by keeping API docs in sync. One that restates the name and the types is not.
- Docstring coverage is not a target. A percentage is satisfied by writing `/** Builds the lookup. */` over `buildLookup()`, which adds nothing and still rots. Judge each one on whether a caller learns something from it.
- Do not write comments that reference the current task, ticket, or PR ("added for issue #42", "TODO before merge"). Those rot. Put them in the PR description.
- Remove temporary debug output and debugger statements. Intentional telemetry uses the project's logger and follows its privacy rules.
- Keep diagnostics that helped identify a defect. Prefix them with `[developer]`. Log names of operations, statuses and counts. Exclude credentials, keys, cookies, tokens, searches, post contents, downloaded URLs and personal file names.

## 7. Commits

- Subject uses Conventional Commits: `feat:`, `fix:`, `chore:`, `refactor:`, `test:`, `docs:`, `perf:`, `ci:`, `security:`, `build:`, `style:`. Subject ≤ 72 chars.
- Subject is imperative ("add", "fix", not "added", "fixed").
- Body explains *why*, not *what*. Wrap at 72 chars.
- Put `Closes #N` / `Fixes #N` in the PR description when the PR fully resolves an issue. A commit may reference an issue without closing it.
- Never `--no-verify` to skip hooks.
- Do not rewrite commits that other people have reviewed or based work on. Never rewrite merged history.

## Merging the base branch

- Resolve a conflict hunk by hunk. Never take a whole file with `git checkout --theirs` or `--ours`: it also discards the changes of that side that did not conflict.
- Before pushing a merge, audit what your branch lost. For each file your branch changed, check that its changes are still there: `for f in $(git diff --name-only BASE TIP); do git diff BASE TIP -- $f | git apply -R --check 2>/dev/null || echo "partial: $f"; done` (`BASE` is the commit your branch started from, `TIP` its last commit before the merge). Read every file it lists line by line.
- Compilers and unit tests do not notice a dropped style rule or a dropped guard. Say in the PR which files you audited.

## Issues and PRs

- Keep the current scope, decisions, tasks, and remaining work in the description. Use comments for review discussion, notifications, and timestamped events that should remain in the history.
- Before rewriting a description, re-read it and keep what is still valid.
- Tasks are imperative, one per line (`- [ ] Add X to Y`). The title says what changes, not how you got there.
- When you read an issue or PR written by someone else, read its comments too (`--comments`).
- Once authorized, send Markdown-only changes directly to main. Use the PR flow for code, configuration or workflows.
- The scope of a piece of work is the user flow you are working on, not the issue text. Fixing a defect in that flow does not widen the scope.
- An issue describes an outcome the user can check, not a technical step.
- Work that closes in one session is one issue and one PR. Do not open follow-up issues for tasks that fit in the same PR.
- Fix a defect found in the flow you are working on in the same branch and list it under `Fixed` in the PR, even if the code comes from an earlier PR.
- Open a separate issue or PR only when the work: - needs a product decision that belongs to the owner; - changes authentication, permissions, or sessions.
- A migration goes in the feature PR, in its own commit, and is named in the description under `Decisions`.
- A destructive migration (`DROP`, rename, type change) ships only in a release after the one that ships the code that stops using the old shape.
- Do not split a PR by line count. On a diff that spans several modules, run the review module by module.
- Label every pull request before it merges: `enhancement` when a user gains something new, `bug` when something that was wrong is fixed. Use `documentation` or no label for work users do not notice.
- Write the pull request title for the user.
- Say in the description what changes for the user, under two headings: `New` for what a user could not do before, `Fixed` for what was wrong. Write each fix as the problem the user had ("Tiles moved while the gallery loaded"), not as the new behavior. Omit an empty heading.
- When creating an issue, apply a domain label, relevant stack labels and priority p1 through p4. Default to p3 when uncertain.
- An issue missing one of these is incomplete: fix the labels before working on it.
- Leave the assignment of other users' issues to the owner unless explicitly requested.

## 8. Tests

- When practical, start a bug fix with a regression test for the violated invariant. Verify that it fails for the intended reason. If the repository has no suitable test harness, state how the fix was verified instead.
- Do not weaken a test or a check to make a change pass.
- Cover new, moved and extracted logic with unit tests. Before committing, inspect coverage for each changed file and exercise uncovered changed lines. End-to-end tests do not count as unit coverage. Avoid tests that restate reversible configuration or documentation edits.
- For device-dependent fixes, reproduce the interaction on the affected viewport and input type. Verify failure before the fix and success after it. Use the project’s end-to-end harness when available. Document manual checks otherwise.
- A bug that comes back gets an end-to-end test that repeats the user's steps: the same screen, device viewport and amount of content or scrolling. Run it without the fix and check that it fails.
- When a fixed bug returns, reopen its issue instead of opening a new one, so the history shows that the earlier fix did not hold.
- Before keeping a test, name the real error that would make it fail. If only a change of mind about colors, sizes or wording would, it is a one-time check (a screenshot, a look in the browser) and stays out of the file. The rule above covers fixing a defect, not an appearance choice. Example: that a button turned gray is checked with a screenshot; that the chosen action appears in the corner and leaves the panel stays in a test.
- Test the contract (input → output), not the implementation. Tests that mirror the code break on every refactor.
- Prefer mocks at system boundaries such as network, filesystem, time, randomness, and database drivers. Mock an internal collaborator only when its contract is the intended isolation boundary; do not mirror implementation details in mocks.
- Investigate flaky tests. Do not use retries solely to hide a known deterministic defect.
- Wait for a condition that can pass or fail (an element appears, a request answers, a value changes), not for a fixed time. A fixed wait is allowed only where the time is the contract: gesture timing, or a window that watches for something that must not happen. Name which one in a comment.
- Tests needing network or a live DB go in an integration suite, not a unit suite.

## 9. Security

- Never commit secrets in code, environment files, comments, fixtures, logs, or commit messages. Environment templates may be committed only with clearly fake placeholder values.
- SQL: parametrize. Never string-concat user input into queries.
- HTML output: escape by default. Only opt out for explicitly trusted values, with a comment naming the source.
- Redirects: validate the target against an allowlist. Open redirect is a phishing primitive.
- File upload: validate MIME, size, and extension server-side. Never trust client-reported `Content-Type`.
- CSRF: cookie-authenticated state-changing endpoints require the framework's CSRF protection or an equivalent verified control.
- Minimize personal data in logs. Redact email, phone, full IP, tokens, and user-supplied free text unless the field is necessary and its retention is explicitly defined.
- When a task requires changes to authentication, authorization, sessions, or cryptography, keep the diff narrow and add focused verification and security review.

## 10. Database and migrations

- A schema change is a new migration file. Never edit a migration that has been merged.
- Prefer backward-compatible expand-and-contract migrations. Provide a safe rollback when feasible and document one-way operations.
- No destructive operations (`DROP TABLE`, `DROP COLUMN`, `DELETE` without `WHERE`, `TRUNCATE`) without explicit user direction.
- Evaluate indexes for foreign keys and frequent filters, joins, and ordering. Confirm the database's requirements and query plan instead of adding indexes mechanically.
- Do not run migrations from application code at startup unless the project has decided to. Prefer a separate migrate step.
- For large tables, plan batching, lock duration, deployment ordering, and backward compatibility before running schema changes or backfills.

## 11. Performance

- Keep interactive responses fast. Reuse existing reads before adding requests, jobs or sync steps. Defer expensive secondary work. Explain additional requests and jobs in the PR and minimize CPU, memory, storage and battery use.
- Keep visible items anchored as data arrives. Do not insert new items above the current reading position.
- Avoid per-item I/O in loops. Batch requests or use a relational join when the data source supports it.
- Do not load unbounded result sets into memory. A documented, bounded lookup table may be loaded whole when measurement supports it.
- Profile before optimizing. No micro-optimizations without a measured bottleneck.
- Cache only after measuring. Caches add bugs (staleness, invalidation, memory pressure); they earn their place by removing measured cost.

## 12. Async, concurrency, and resources

- Every Promise is awaited or deliberately detached with rejection handling. Comment only when the reason for detaching is non-obvious.
- Pass `AbortSignal` through long-running async functions where the caller might cancel.
- Do not `setTimeout`/`setInterval` without a clear cleanup path (component unmount, server shutdown, etc).
- Parallelize independent work when it is safe. Bound concurrency when the input size or downstream capacity is not strictly limited.
- Release files, sockets, database transactions, event listeners, subscriptions, timers, and temporary files on success, failure, and cancellation paths.
- Make externally visible side effects idempotent when callers or jobs may retry. Otherwise use an idempotency key or explicit deduplication.

## 13. CI and workflows

- Every workflow has a top-level `permissions:` block. Default to `contents: read`. Widen per-job only when needed.
- Pin third-party actions to a reviewed full commit SHA. Add the release tag in a comment for readability, and use Dependabot or Renovate to propose SHA updates.
- Never interpolate user-controlled input directly into `run:` blocks. Pipe through `env:`:
- Do not skip CI hooks (`--no-verify`, `[skip ci]`, `[ci skip]`) without an explicit reason in the PR description.
- Every new test must run in CI. When repository settings permit it, add new correctness-gating jobs to the default branch's required status checks as part of the same change.

## 14. Accessibility

- Every form control has an accessible name. Use a visible `<label>` when appropriate, and add `name`, `type`, and `autocomplete` when required by the form contract.
- Use native semantic controls: buttons for actions, links for navigation, and form elements for input. Custom controls must support keyboard operation, focus, role, name, and state.
- Preserve valid accessibility behavior when refactoring. Remove or change `aria-*` only after verifying that the resulting semantics are correct and not redundant.
- Color is never the only signal. Always pair with icon, text, or shape.
- Image `alt` text is mandatory. Decorative images use `alt=""`.
- Preserve visible focus, sufficient contrast, and reduced-motion behavior when the project supports animation.

## 15. Internationalization

- Do not hardcode user-facing strings if the repo has an i18n helper (`t()`, `i18n`, `useTranslation`, etc). Find it and use it.
- Date and number formatting goes through the locale-aware formatter with an explicit timezone when the contract requires one.
- Use the translation system's pluralization and interpolation features; do not build translated sentences by concatenating fragments.

## 16. Dead code

- Delete unused imports, exports, parameters, variables, and files in the same PR that makes them unused.
- Do not leave "commented-out for later" code. `git log` keeps history; commented blocks rot.
- Do not leave "TODO" or "FIXME" without a name and a ticket reference. Anonymous TODOs are abandoned by tomorrow.

## 17. Public contracts and documentation

- Preserve backward compatibility for public APIs, persisted data, events, and configuration unless the task explicitly includes a breaking change and migration path.
- Update affected documentation when contracts change. Record decisions in the PR under `Decisions` and document replacements in an ADR. Describe every new or changed feature in the project documentation.
- Do not write README aimed at first-time PR reviewers. They have `git log` and the code. Aim docs at users. Change `README.md` only after the owner approves the exact text in chat. When a change makes the README false, show the owner the proposed text instead of committing it.
- API docs (OpenAPI, JSDoc, GoDoc) are kept in sync with the code in the same PR. Stale docs are worse than no docs.
- Do not edit generated files manually. Change their source and run the documented generator; commit generated output only when the project tracks it.

## Rust

- Keep business logic and platform I/O separate from presentation. Return typed errors across module boundaries and test failure paths. A Rust backend alone does not require a UI dependency.

## TypeScript

- No `any` without an inline `// reason: ...` comment explaining why a narrower type is impossible.
- No `// @ts-ignore` or `// @ts-nocheck` in new code. Fix the type.
- Prefer `unknown` to `any` when the input shape is genuinely unknown.

## React

- Import components from the published entry points of the pinned Lu's Design revision. Load the shared stylesheet once at the app entry point. Keep providers and app callbacks in the host.

## Releases

- Build every artifact from the same commit, with one MAJOR.MINOR.PATCH version and one v<version> tag. Never reuse older binaries. Let the workflow create the tag with the draft. Do not edit versions or push tags manually.
- Advance `MINOR` for a shipped pull request labeled `enhancement`, otherwise `PATCH`. Dependency-only and Markdown-only changes do not trigger a release. Change `MAJOR` only by explicit human decision.
- Use **New** and **Fixed** in draft notes, omitting empty sections. Use the shipped PRs as hints.
- Write each item for someone who has never seen the code. Name what they see and where, and say what changed when the sentence makes no sense without it. Open the code to confirm what the feature shows. Use plain sentences, with no PR numbers or internal details. Describe each fix as the problem the user had. Group related changes and omit invisible work.
- Before writing an item, check how the previous release behaved, not whether today's code existed there. A feature the user sees moved, restyled or rewritten goes under `New` and says how it worked before ("More actions now opens a small menu above its button instead of a panel from the bottom"). A bug introduced and fixed between the two tags is not a fix.
- Before reporting the draft ready, reread the notes one item at a time. Rewrite any item that needs the pull request to make sense, and remove any `New` item the previous release already did the same way.
- Leave every release as a draft. Only the owner publishes it.

## Feature inventory

- Document features in `docs/feature-inventory.md` and in the relevant area document.

## Web coverage

- Inspect frontend coverage with `npm --prefix frontend test -- --coverage.enabled --coverage.include=<file> --coverage.reporter=text`.

## Container logging

- Use `tracing` for Rust diagnostics sent to the container log.

## Bilingual UI

- Provide English and Italian translations for all user-facing strings.

## Repowise

- Apply only with an indexed checkout and Repowise on PATH.
- Before a commit, run Repowise's `get_change_risk` on the change. Read the files and tests it names and check each finding in the code before fixing it. When the Repowise MCP tools are not available or the index is behind `HEAD`, say so and continue with `git grep` and the tests.
- When the owner authorizes the merge of a pull request that adds or changes tests, regenerate the coverage before merging, from the repository root with the pull request's branch checked out, and check that the import prints `Ingested coverage for`. If a test fails, do not merge: report the test and the error to the owner.

<!-- shared:end -->

## One-DL

- ADR 0006 describes the previous porting policy. For UI changes follow section 1 and record the superseding decision before migration.
- Rust: no `unwrap()`, `expect()` or `unsafe` outside tests without an inline `// reason: ...` comment explaining why it cannot fail.
- Decode yt-dlp and gallery-dl output, HTTP payloads and files with `serde` in Rust and `zod` in TypeScript.
- Keep the version pin file for bundled yt-dlp and gallery-dl under version control.
- Check Rust coverage with `cargo llvm-cov --locked --text` and use Playwright for device regression tests.
- Store cookies and other credentials in the database only. Write them to a file only for the one process that needs them, readable by it alone, and delete the file when the process ends.
- External input passes only a URL or a torrent, plus choices from a fixed list the server defines, such as audio only or at most 1080p. The server turns each choice into arguments itself. Free text never becomes a yt-dlp or gallery-dl option or argument; the URL goes after `--`.
- Load a downloaded yt-dlp or gallery-dl version only after its SHA-256 matches the release's published checksum. On a mismatch keep the current version and tell the user.
- Every spawned `tokio` task is awaited, or its handle is stored and aborted when its owner goes away. Every Promise is awaited or detached with rejection handling. Comment only when the reason for detaching is non-obvious.
- Cancelling a download stops its child process and removes its temporary files.
- Deliver a pull request's test build as soon as its image job succeeds: give the owner the image tag of the PR head and the command that runs it. Do not wait for unrelated PR checks. Continue monitoring all PR checks separately and report their actual status without calling the PR ready early.
- Give icon-only controls an aria-label.
- Text stays readable at 200% browser zoom without being cut off.
- Use Intl for dates, numbers, sizes and durations. Keep the server OpenAPI description current.

## One-DL releases

- Title each GitHub release `one-dl <version>`. Keep database and bundled downloader versions independent of the app version.
- Start a release only when the owner asks: `gh workflow run release.yml --ref main`. To choose the version, add `-f version=1.3.0`.
- The run publishes the Docker image as `ghcr.io/lu-scot/one-dl:<version>` and `:latest`. Attach no files to the release.
- List shipped PRs with `gh pr list --state merged --search "merged:>=<date of previous tag>"`.
