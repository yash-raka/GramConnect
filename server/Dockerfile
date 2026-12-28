# ==============================================================================
# FILE: server/Dockerfile
# PURPOSE: Containerizes the GramConnect Node.js + Express.js backend API.
# ==============================================================================

# Use lightweight Node.js 20 Alpine Linux base image
FROM node:20-alpine

# Set working directory inside the container
WORKDIR /app

# Copy package manifests first to leverage Docker layer caching for npm install
COPY package*.json ./

# Install only production dependencies
RUN npm install --omit=dev

# Copy the rest of the backend source code
COPY . .

# Create uploads directory for local disk fallback storage
RUN mkdir -p /app/uploads

# Expose Express API port
EXPOSE 5000

# Health check so Docker/ECS knows if the API is responsive
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:5000/api/health || exit 1

# Start the Node.js server
CMD ["node", "server.js"]
