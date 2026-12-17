# DeployTrack

A MERN app for DevOps teams to log deployments and link incidents to the release that caused them.

**Problem:** when production breaks, teams lose time working out "what changed?". DeployTrack keeps releases and incidents in one place so the answer is one click away.

## Features
- Deployments: create, edit, delete; filter by environment/status; search by service
- Incidents: create, edit, delete; filter by severity/status; search by title; link to a deployment
- Dashboard counts (active incidents, critical, failed deploys, rollbacks) via a MongoDB aggregation
- Server-side validation (express-validator + Mongoose schemas), client-side required-field checks
- Centralized error handling: 400 (validation/bad id), 404, 500, and friendly UI error messages
- Deleting a deployment unlinks its incidents (no dangling references)

## Technologies
MongoDB + Mongoose, Express.js, React 18 (Vite), Node.js, Jest + Supertest + mongodb-memory-server

## Architecture
```
client/src
  components/ Form.jsx (generic form), Section.jsx (list + filters + form)
  services/api.js  (all fetch calls + error normalisation)
  App.jsx          (summary dashboard + tabs)
server/src
  models/       Deployment, Incident (schemas + enums)
  routes/       URL map + validation rules
  controllers/  crud factory + resource-specific logic (stats, unlink-on-delete)
  middleware/   validate.js, errorHandler.js
  app.js        Express app (exported for tests)   server.js  (DB connect + listen)
```
Request flow: `route -> validation -> controller -> Mongoose model -> error middleware`.

## Setup
Requirements: Node 18+, MongoDB running locally (or an Atlas URI).
```bash
git clone <your-repo-url> && cd deploytrack
cd server && cp .env.example .env && npm install
cd ../client && npm install
```

## Run
```bash
# terminal 1
cd server && npm run dev      # http://localhost:5000
# terminal 2
cd client && npm run dev      # http://localhost:5173
```

## Tests
```bash
cd server && npm test
```
Covers create/list/filter/update/delete, validation errors, 404 and bad-id handling, incident-to-deployment linking, stats, and unlink-on-delete. The first run downloads an in-memory MongoDB binary.

**Manual UI checklist:** add a deployment; submit empty form (see error); filter by environment; add an incident linked to it; edit status to resolved (dashboard counts drop); delete the deployment (incident shows no link); stop the API (UI shows a connection error).

## API
| Method | Path | Notes |
|---|---|---|
| GET/POST | /api/deployments | query: `environment`, `status`, `q` |
| PUT/DELETE | /api/deployments/:id | |
| GET/POST | /api/incidents | query: `severity`, `status`, `q` |
| GET | /api/incidents/stats | dashboard counts |
| PUT/DELETE | /api/incidents/:id | |

## Screenshots
_Add 2-3 screenshots or a demo link here (dashboard, deployments list, incident form with validation error)._

## AI development experience (Code0)
_Fill this in honestly after you use Code0. For each task write: what you asked, how it helped, what you verified yourself, and the outcome. Suggested tasks (replace with what you actually did):_

1. **Express scaffolding / layering:** asked Code0 for route-controller-model structure. Verified by reading each file and hitting endpoints in Postman.
2. **Mongoose schemas and validation:** asked for enums and length limits. Verified bad input returns 400 with field errors.
3. **Debugging CORS/proxy:** used Code0 to diagnose a failing request. Verified through the Vite proxy config.
4. **Writing Jest/Supertest tests:** asked for edge cases. Verified tests fail when I deliberately break a controller.
5. **Refactor:** extracted a generic CRUD factory. Verified all tests still pass.

## Known limitations
- No authentication or user accounts
- No pagination (lists load everything)
- Search is a simple case-insensitive regex, not full-text
- Deployment/incident status is edited manually, not via CI integration
- Client has no automated tests (covered by the manual checklist)
## Screenshots
<img width="1139" height="605" alt="Screenshot from 2026-12-17 14-27-31" src="https://github.com/user-attachments/assets/8a314b23-c276-4c51-bce4-892804651f57" />
<img width="983" height="364" alt="Screenshot from 2026-12-17 14-28-58" src="https://github.com/user-attachments/assets/0126b0c6-abf2-4b68-bba4-0fc8f8689d2d" />


