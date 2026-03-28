# Stage 1: Build
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY backend/package*.json ./

# Install dependencies
RUN npm ci --legacy-peer-deps

# Copy source code
COPY backend/src ./src
COPY backend/tests ./tests
COPY backend/tsconfig.json ./
COPY backend/jest.config.cjs ./

# Build TypeScript
RUN npm run build || true

# Stage 2: Production runtime
FROM node:18-alpine

WORKDIR /app

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Create non-root user for security (cannot be root in most container orchestration)
RUN addgroup -g 1001 -S appgroup && \
    adduser -S appuser -u 1001 -G appgroup

# Copy package files
COPY --chown=appuser:appgroup backend/package*.json ./

# Install production dependencies only
RUN npm ci --legacy-peer-deps --production && \
    npm cache clean --force

# Copy built application from builder (if applicable)
COPY --from=builder --chown=appuser:appgroup /app/src ./src

# Copy source directly (for ESM execution)
COPY --chown=appuser:appgroup backend/src ./src

# Set environment variables
ENV NODE_ENV=production
ENV PORT=8000

# Switch to non-root user
USER appuser

# Expose port
EXPOSE 8000

# Health check against health endpoint
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:8000/api/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})" || exit 1

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

# Start the application
CMD ["node", "src/server.ts"]
