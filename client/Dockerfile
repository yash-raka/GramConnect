# ==============================================================================
# FILE: client/Dockerfile
# PURPOSE: Multi-stage Docker build for the GramConnect React.js frontend.
#          Stage 1 builds static Vite assets; Stage 2 serves them via Nginx.
# ==============================================================================

# --- Stage 1: Build React SPA with Node.js ---
FROM node:20-alpine AS builder
WORKDIR /app

# Allow passing backend API URL at build time (e.g., for AWS ALB / K8s Ingress)
ARG VITE_API_BASE_URL=http://localhost:5000
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# --- Stage 2: Serve static bundle with Nginx ---
FROM nginx:1.27-alpine

# Copy custom Nginx config for React SPA routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy compiled React build output from Stage 1
COPY --from=builder /app/build /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
