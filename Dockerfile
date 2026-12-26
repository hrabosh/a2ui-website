FROM node:24-alpine AS build
WORKDIR /site
COPY package.json package-lock.json ./
RUN npm ci --no-fund --no-audit
COPY . .
RUN PUBLIC_STUDIO=1 npm run build && PUBLIC_STUDIO=1 npm test

FROM nginx:alpine
COPY --from=build /site/dist/ /usr/share/nginx/html/
COPY nginx.conf /etc/nginx/nginx.conf
USER nginx
ENTRYPOINT ["nginx","-g","daemon off;"]
