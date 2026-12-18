# DISFILM safe maintenance rules

- Make only changes explicitly requested in the current task. Preserve existing frontend/backend architecture, UI behavior, API contracts, source provenance, caches, authentication, and search behavior.
- Before editing, inspect the relevant call sites, configuration, and tests. Prefer small targeted patches over refactors.
- Never commit, push, publish, deploy, or change hosting/environment settings unless the user explicitly approves that exact action.
- Do not write to live D1 or Turso. Do not run migrations, schema changes, imports, cleanup jobs, or data mutations. Use local fixtures and mocks only.
- Do not expose server-side API keys or secrets in frontend code, logs, test fixtures, or generated artifacts.
- Run focused tests first, then relevant regression tests. If a test needs live credentials or network access, do not run it without explicit approval.
- Review the final diff for unrelated changes and report every changed file, test result, and any pre-existing failure.
