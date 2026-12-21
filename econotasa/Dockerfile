FROM node:24-slim

WORKDIR /app

COPY package.json server.js schema.sql ./
COPY public ./public

ENV NODE_ENV=production
ENV PORT=10000

EXPOSE 10000

CMD ["npm", "start"]
