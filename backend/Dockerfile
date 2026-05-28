# backend/Dockerfile
FROM node:20-slim

# Create app directory
WORKDIR /usr/src/app

# Install build tools needed for native modules
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*

# Install app dependencies (including dev deps needed for native builds)
COPY package*.json ./
RUN npm ci && npm rebuild sqlite3

# Bundle app source
COPY . .

# Expose the port Cloud Run expects
EXPOSE 8080

# Start the server
CMD [ "node", "server.js" ]
