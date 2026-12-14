# SonarQube

## Run a local analysis

1. Start the server (first start takes a few minutes), then open http://localhost:9000.

   ```bash
   docker compose --env-file backend/.env --profile quality up -d sonarqube
   ```

2. Log in with `admin` / `admin` and set a new password.
3. Create a local project with the key `Notes-App` (the key is case-sensitive and must match
   `sonar.projectKey` in `sonar-project.properties`).
4. Create a token under _My Account > Security_. Do not commit it.
5. From the repository root:

   ```bash
   (cd backend && npm run test:coverage)
   (cd frontend && npm run test:coverage)
   export SONAR_TOKEN=your-token          # PowerShell: $env:SONAR_TOKEN="your-token"
   npx @sonar/scan
   ```

   The server address (`sonar.host.url`) is already set in `sonar-project.properties`. In
   PowerShell do not pass `-Dsonar.host.url=...` without quotes: PowerShell splits it at the dot
   and the scanner fails with "too many arguments".

   If the scan stops with `401`, the token is wrong or was revoked. Check it with:

   ```bash
   curl.exe -u "$($env:SONAR_TOKEN):" http://localhost:9000/api/authentication/validate
   ```

   It must answer `{"valid":true}`. If the scan stops with `ECONNREFUSED`, the server is not
   running: start it again with the command in step 1 and wait about two minutes.

Optional: add `"sonar": "sonar"` to the scripts in the root `package.json` and install the
scanner with `npm install -D @sonar/scan`.

## Quality profile (in the web UI)

Copy _Sonar way_ for JavaScript, name it `Notes App`, activate these rules and set it as default:
cognitive complexity (limit 15), no `console.log`, unused variables, hard-coded credentials.

`ErrorBoundary.tsx` uses `console.error` on purpose. Review that finding rather than hiding it.

## Quality gate (in the web UI)

On new code: coverage at least 80%, duplicated lines at most 3%, no new bugs or
vulnerabilities, all security hotspots reviewed.

## Result

Add a screenshot of the project dashboard here after the first successful analysis.
