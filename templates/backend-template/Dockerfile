FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./

RUN npm install

COPY . .

RUN npm run build

EXPOSE ${PORT:-6001}

CMD ["node", "dist/main.js"]
