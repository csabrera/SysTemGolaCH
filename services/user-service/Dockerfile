FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
COPY shared/package.json ./shared/
COPY services/user-service/package.json ./services/user-service/

RUN npm install --workspace=services/user-service --workspace=shared

COPY shared/ ./shared/
COPY services/user-service/ ./services/user-service/

RUN npm run build --workspace=shared || true
RUN npm run build --workspace=services/user-service

EXPOSE 4002

CMD ["node", "services/user-service/dist/main.js"]
