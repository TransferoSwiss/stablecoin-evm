# Use the official Node.js 18.20.2 slim image as a parent image
FROM node:18.20.2-slim

# Set the working directory
WORKDIR /usr/src/app

# Copy package.json and yarn.lock files
COPY package.json ./
COPY yarn.lock ./

# Install dependencies
RUN yarn install

# Copy the rest of your application's code
COPY . .

# Expose port 8545 for the Hardhat network node (if needed)
EXPOSE 8545

# Set the default command and entry point
ENTRYPOINT ["yarn", "hardhat"]
