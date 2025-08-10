FROM node:16-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Set environment variable for legacy OpenSSL
ENV NODE_OPTIONS=--openssl-legacy-provider

# Expose port
EXPOSE 3000

# Start the application
CMD ["npm", "start"]
