# Build stage: install, build the front end, and run the test suite.
# The image only builds if every test passes; the JSON report it writes is what the
# public "Live Test Runner" panel shows, so the server never runs tests per request.
FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build \
 && npx vitest run --reporter=json --outputFile=dist/test-report.json \
 && npm prune --omit=dev

# Runtime stage: Node 24 runs server.ts directly (built-in TypeScript type stripping).
FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production PORT=8080
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json server.ts ./
COPY sql ./sql
COPY ai ./ai
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s CMD node -e "fetch('http://127.0.0.1:8080/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.ts"]
