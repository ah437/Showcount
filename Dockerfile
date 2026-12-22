FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY shared shared
COPY server server
COPY db db
COPY --from=build /app/dist dist
USER node
EXPOSE 8080
CMD ["node", "server/main.ts"]
