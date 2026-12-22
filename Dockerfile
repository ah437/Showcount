FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY core core
COPY web web
COPY server server
ENV DB_FILE=/data/showcount.db PORT=8080
RUN mkdir /data && chown node /data
USER node
VOLUME /data
EXPOSE 8080
CMD ["node","server/server.js"]
