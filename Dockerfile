# syntax=docker/dockerfile:1.7

FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps \
 && npm cache clean --force
COPY . .
RUN npm run build -- --configuration=production \
 && rm -rf node_modules

FROM nginx:1.27-alpine
RUN rm -rf /usr/share/nginx/html/* /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/qrcode-web/browser /usr/share/nginx/html/qrcode
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
