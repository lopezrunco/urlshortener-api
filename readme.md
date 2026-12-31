I attached a screenshot showing the message and the region.# URL Shortener API with a secure CI/CD pipeline

*Work in progress*

This repo uses a simple URL shortener API to try and test the process of a Secure CI/CD pipeline. The pipeline runs tests, builds, runs an audit and then scans the code for secrets and vulnerabilities.
The pipeline fails at critical or high severity findings.

![CI](https://github.com/lopezrunco/urlshortener-api/actions/workflows/ci.yml/badge.svg)

## Pipeline:

- Tests: Detects bugs in the codebase.
- Build: Compiles the code and detects compilation errors.
- Smoke: Starts the app against a real MongoDB database and detects errors like breaking changes from dependency upgrades or startup failures (things that the test mocks do not see).
- npm audit: Scans the dependencies of the project looking for vulnerabilities.
- Gitleaks: Detects secrets (passwords, tokens, etc) on all the commit history.
- Semgrep: Scans for vulnerabilities on the codebase without executing the app.

## Getting started:

### Prerequisites

- node.js (version 20)
- npm
- MongoDB database

### Installation

1. Clone the repo: `git clone https://github.com/lopezrunco/urlshortener-api.git`
2. Change directory `cd urlshortener-api`
3. Install NPM packages: `npm ci`
4. Create .env file with environment variables.
   ```
    API_KEY=api-key
    PORT=3000
    DB_HOST=your-db-host
    DB_PORT=27017
    DB_NAME=your-db-name
    DB_USER=your-db-user-name
    DB_PASSWORD=your-db-password
   ```
    You can generate the `API_KEY` by running `openssl rand -hex 32`.
    The variable `TRUST_PROXY` is optional, leave it usndet for local development. Set it only when the API is behind a proxy or a load balancer, setting the number of proxies in front of the app (for example: 1). When activating it without a proxy in front, the clients can fake their IP with the `X-Forwarded-For` header and bypass the rate limit.
5. Run tests: `npm run test`
6. Start development server: `npm run dev`
7. Build the project: `npm run build`

### Run with Docker:

*The MongoDB database must already be up and running and reachable from the container (Inside the container, `localhost` is the container itself, so a MongoDB database running on your computer would not be reachable with `DB_HOST=localhost`).*

1. Build the image: 
```sh
docker build -t urlshortener-api .
```

2. Run the container: 
```sh
docker run --rm -p 3000:3000 --env-file .env urlshortener-api
```
An image with the baked credentials would be accessible to anyone once published. For that reason, the .env file is passed via `--env-file`. `3000` is the value of `PORT` in the `.env` file.

3. Check from the terminal that the app is running:
```sh
curl http://localhost:3000/check
```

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

- The route `/api/analytics` is protected by `x-api-key` authentication middleware. The rest of the routes remain public. The authentication is limited to a single shared key, with no users or expiration.

- The exceptions are being handled by `try/catch` blocks. Database errors return 500 and redirection still works even if the analytics record saving fails.

- The tests cover: a database failure on `/api/url/:shortId`, a redirection when saving the click fails and the ID retry logic (success and giving up). `createShortUrl` with a non-duplicate database error and `getAnalytics` failures are not tested yet. 

- When a generated ID is duplicated, it attempts to generate it again until a maximum of 3 attempts (tested). This is still a limitation: the IDs only have 6 hexadecimal characters (about 16.7 million combinations). As the number of IDs grows, collisions become more frequent. The best long-term approach is longer IDs.

- There are still 20 moderate vulnerabilities to be solved.

- The project passes Semgrep and Gitleaks scans but that only means the project did not match any known rule, and is not a proof that the code is secure. Tests and manual review are needed.

- A rate limiting middleware was added to the routes POST `/api/url` (10 requests per minute per IP) and GET `/:shortId` (50 requests per minute per IP). 

    - The routes GET `/api/url/:shortId` and GET `/api/analytics` have no rate limit (in this case, an attacker could try to guess the API key by brute force (not tested). This is only a practical risk if the key is weak. 
    - `express-rate-limit` keeps the counters in memory, so if the app reboots, the counters reset as well. If there are two instances running at the same time: each instance keeps its own counters, so the real limit is multiplied by the number of instances.

## Bugs missed in the pipeline:

After upgrading Mongoose to v9, the `index.ts` triggered an error during the connection to the database. This block was responsible:
```ts
const mongooseOptions: ConnectOptions = {
    useNewUrlParser: true,
    useUnifiedTopology: true
} as mongoose.ConnectOptions
```
In Mongoose v9, these options are rejected and throw an error. The solution was to delete the whole block.

Why the pipeline didn't catch it? Two things hid the bug:

1. The tests only mock the connection to the database. The bug only became visible when I ran the container. 

2. The compiler didn't catch this because the line `as mongoose.ConnectOptions` was ordering the TypeScript compiler to accept the object, so it did not check the options.  

**Fix:** I added a `smoke` job that starts the app against a real MongoDB database. If the app cannot connect, it stops the pipeline (`curl` fails with code 7 "Could not connect" because the app only calls `listen` after it successfully connects to the database).

**Proof:** I created a disposable branch (it was never merged), reintroducing the `mongooseOptions` block for testing purposes. In the pull request, the unit tests, Semgrep and Gitleaks stayed green but `smoke` failed:

![Checks: three green, smoke failing](./docs/screenshots/04-smoke-catches-bug.png)

![Smoke log with the MongoParseError](./docs/screenshots/05-smoke-failure-log.png)

`smoke` is now a required status check on the `main` branch.