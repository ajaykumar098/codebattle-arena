# CodeBattle Arena

Full-stack coding battle platform: React + Vite frontend, Node.js + Express + Socket.io backend, external MongoDB, and Piston code execution.

## DevOps Architecture & Deployment

```mermaid
flowchart LR
    Dev([Developer]) -->|git push main| GH[GitHub]
    GH --> GHA[GitHub Actions]
    GHA --> TRIVY[Trivy Scan<br/>CRITICAL,HIGH]
    TRIVY -->|pass| DH[(Docker Hub<br/>codebattle-backend<br/>codebattle-frontend)]
    DH --> DC[Docker Compose]
    DC --> NGINX[Nginx :8080<br/>React SPA]
    DC --> API[Node/Express :5000<br/>+ Socket.io]
    API --> MONGO[(External MongoDB)]
    API --> PISTON[(External Piston API)]
    NGINX -->|VITE_API_BASE_URL| API
```

- **Frontend**: multi-stage build (`node:20-alpine` -> `vite build` -> `nginx:alpine`) serving the React SPA with `try_files` fallback for client-side routing.
- **Backend**: `node:20-alpine`, CommonJS entrypoint `src/index.js`, runs as the non-root `node` user on port `5000`.
- **CI/CD**: every push to `main` builds both images, tags them with the commit SHA and `latest`, scans the backend with Trivy, and pushes to Docker Hub.

### Environment Variables

Backend (`server/.env`):

| Variable      | Description                          |
| ------------- | ------------------------------------ |
| `MONGO_URI`   | MongoDB connection string (external) |
| `PISTON_URL`  | Piston code-execution API base URL   |
| `JWT_SECRET`  | Secret for signing JWTs              |
| `PORT`        | Server port (default `5000`)         |

Frontend (build-time, `client/.env` or Docker build arg):

| Variable             | Description                              |
| -------------------- | ---------------------------------------- |
| `VITE_API_BASE_URL`  | Backend API base URL (default `http://localhost:5000`) |

### Local Docker Startup

```bash
cp server/.env.example server/.env   # fill in MONGO_URI, PISTON_URL, JWT_SECRET
docker compose up --build -d
```

- Frontend: http://localhost:8080
- Backend health: http://localhost:5000/api/health
