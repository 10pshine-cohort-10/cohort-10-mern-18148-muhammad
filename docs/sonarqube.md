# SonarQube

## Run a local analysis

1. Start the server (first start takes a few minutes), then open http://localhost:9000.

   ```bash
   docker compose --env-file backend/.env --profile quality up -d sonarqube
   ```

2. Log in with `admin` / `admin` and set a new password.
3. Create a local project with key `notes-app`.
4. Create a token under _My Account > Security_. Do not commit it.
5. From the repository root:

   ```bash
   (cd backend && npm run test:coverage)
   (cd frontend && npm run test:coverage)
   export SONAR_TOKEN=your-token          # PowerShell: $env:SONAR_TOKEN="your-token"
   npx @sonar/scan -Dsonar.host.url=http://localhost:9000
   ```

Optional: add `"sonar": "sonar -Dsonar.host.url=http://localhost:9000"` to the scripts in the
root `package.json` and install the scanner with `npm install -D @sonar/scan`.

## Quality profile (in the web UI)

Copy _Sonar way_ for JavaScript, name it `Notes App`, activate these rules and set it as default:
cognitive complexity (limit 15), no `console.log`, unused variables, hard-coded credentials.

`ErrorBoundary.tsx` uses `console.error` on purpose. Review that finding rather than hiding it.

## Quality gate (in the web UI)

On new code: coverage at least 80%, duplicated lines at most 3%, no new bugs or
vulnerabilities, all security hotspots reviewed.

## Result

Add a screenshot of the project dashboard here after the first successful analysis.
