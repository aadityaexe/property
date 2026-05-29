# ─── Stage 1: Install dependencies

FROM node:20-alpine AS deps
# Install libc compatibility for Alpine
RUN apk add --no-cache libc6-compat
WORKDIR /app
# Copy ONLY the package files first (for efficient layer caching)
COPY package.json package-lock.json* ./
# Install only production-relevant dependencies
RUN npm ci
# ─── Stage 2: Build the Next.js application

FROM node:20-alpine AS builder
WORKDIR /app
ENV NEXT_STANDALONE="true"
# Copy installed node_modules from Stage 1
COPY --from=deps /app/node_modules ./node_modules
# Copy the rest of your source code
COPY . .
# IMPORTANT: Build-time env vars only — NO secrets here.
# NEXT_PUBLIC_ variables are safe to include (they are public by design).
# Example: ENV NEXT_PUBLIC_APP_NAME="Raj Real Estate Solutions"
# Build the Next.js production bundle
RUN npm run build
# ─── Stage 3: Minimal production runner

FROM node:20-alpine AS runner
WORKDIR /app
# Set to production mode
ENV NODE_ENV=production
# Create a non-root user for security — never run as root in production
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
# Copy only what is needed to run (not source code, not node_modules)
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Switch to non-root user
USER nextjs
# Expose the port Next.js listens on
EXPOSE 3000
# Required: tell Next.js standalone which port to bind
ENV PORT 3000
# Set the hostname so Next.js binds to all network interfaces
ENV HOSTNAME="0.0.0.0"
# Start the application
CMD ["node", "server.js"]