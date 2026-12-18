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