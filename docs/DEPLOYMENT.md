# Docker Deployment Summary

## Problem
Frontend was showing nginx default page instead of the React SPA after Docker deployment.

## Root Cause
TanStack Start is designed for Cloudflare Workers (SSR) and doesn't produce static HTML. The original nginx setup couldn't serve the SPA because there was no `index.html` in the build output.

## Solution
Switched from nginx to Node.js dev server for the frontend.

### Changes Made

1. **frontend/Dockerfile** - Changed from nginx to Node.js
   ```dockerfile
   FROM node:20-alpine
   WORKDIR /app
   COPY package*.json package-lock.json ./
   RUN npm ci
   COPY . .
   EXPOSE 3000
   CMD ["npm", "run", "dev"]
   ```

2. **docker-compose.yml** - Updated port mapping
   - Frontend now maps port 3000:8080 (Vite dev server runs on 8080)

3. **frontend/vite.config.ts** - Added polyfills
   ```typescript
   import { nodePolyfills } from "vite-plugin-node-polyfills";

   export default defineConfig({
     tanstackStart: {
       ssr: false,
     },
     plugins: [nodePolyfills()],
   });
   ```

4. **backend/prisma/schema.prisma** - Added debian-openssl-3.0.x binary target for Prisma

5. **backend/Dockerfile** - Uses node:20-slim with libssl3 (Alpine had OpenSSL compatibility issues)

## Final Stack
| Service    | Port | URL                     |
|------------|------|-------------------------|
| PostgreSQL | 5432 | Internal only           |
| Backend    | 4000 | http://localhost:4000  |
| Frontend   | 3000 | http://localhost:3000   |

## Commands
```powershell
docker-compose build
docker-compose up
```

## Verification
- Backend health: `curl http://localhost:4000/health`
- Frontend: `curl http://localhost:3000` (should return WorkoutDNA HTML)