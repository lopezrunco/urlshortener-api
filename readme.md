# URL Shortener API with a secure CI/CD pipeline

*Work in progress*

This repo uses a simple URL shortener API to try and test the process of a Secure CI/CD pipeline. The pipeline runs tests, builds, runs an audit and then scans the code for secrets and vulnerabilities.
The pipeline fails at critical or high severity findings.

![CI](https://github.com/lopezrunco/urlshortener-api/actions/workflows/ci.yml/badge.svg)

## Pipeline:

- Tests: Detects bugs in the codebase.
- Build: Compiles the code and detects compilation errors.
- npm audit: Scans the dependencies of the project looking for vulnerabilities.
- Gitleaks: Detects secrets (passwords, tokens, etc) on all the commit history.
- Semgrep: Scans for vulnerabilities on the codebase without executing the app.

## The problem:

The pipeline triggered an error when running `npm audit`, detecting a total of 42 vulnerabilities (9 high, 4 critical).

![Pipeline throwing error](./docs/screenshots/01-run-summary.png)

![Failure details](./docs/screenshots/02-audit-failure.png)

## The risk:

The audit reported this finding "SRV validation can redirect database traffic". Further online investigation revealed a series of critical vulnerabilities in 2026 in MongoDB drivers (https://github.com/advisories/GHSA-qmhq-mh7j-xr7c).

Exploiting this vulnerability, an attacker could redirect the traffic from the database to a malicious server (I didn't verify it myself).

This affects the app directly, as we use `mongodb+srv://` in the `get-db-connection-string.ts` util.

## The fix:

Running `npm audit fix` reduced the vulnerabilities to 2 critical and the rest was solved by updating Mongoose to v9.13.6.

This update triggered another error, due to a confusion between the global Document type (browser) and the Document type of Mongoose.

The error was solved by adding Document imports in `src/models/short-url.model.ts` and `src/models/analytics.model.ts`.

[Pull request #1](https://github.com/lopezrunco/urlshortener-api/pull/1)

After running the build again, the error was gone.

![Pipeline clean](./docs/screenshots/03-green-run.png)

## Known limitations:

- Not a single route requires authentication (like `/api/analytics`). The original project promised authentication and it does not exist. To be implemented.

- The exceptions are not being handled (the `async` functions do not have `try/catch`), so a database failure could stop the process (not tested). Some short IDs are prone to be duplicated (not tested).

- There are still 20 moderate vulnerabilities to be solved.

- The project passes Semgrep and Gitleaks scans but that only means the project did not match any known rule, and is not a proof that the code is secure. Tests and manual review are needed.

- The `main` branch is not protected, as no control was activated. So a red pipeline does not block a merge.