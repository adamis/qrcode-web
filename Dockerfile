# syntax=docker/dockerfile:1.7

FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps \
 && npm cache clean --force
COPY . .
RUN npm run build -- --configuration=production \
 && npm prune --omit=dev \
 && npm cache clean --force

FROM nginx:1.27-alpine
RUN apk add --no-cache nodejs \
 && rm -rf /usr/share/nginx/html/* /etc/nginx/conf.d/default.conf
WORKDIR /app
COPY --from=build /app/package.json /app/package.json
COPY --from=build /app/node_modules /app/node_modules
COPY --from=build /app/server /app/server
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/qrcode-web/browser /usr/share/nginx/html/qrcode
RUN sed -i 's/\r$//' /app/server/start.sh \
 && chmod +x /app/server/start.sh
EXPOSE 80
CMD ["/app/server/start.sh"]
