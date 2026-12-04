FROM node:20-alpine
WORKDIR /app
RUN apk upgrade --no-cache && rm -rf /usr/local/bin/yarn /usr/local/bin/yarnpkg /opt/yarn*
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY src ./src
USER node
EXPOSE 5000
CMD ["node", "src/index.js"]