# 1. Aşama: Build (Node 22)
FROM node:22-alpine AS builder

WORKDIR /app

# Paket dosyalarını kopyala ve bağımlılıkları yükle
COPY package*.json ./
RUN npm ci

# Proje dosyalarını kopyala ve production derlemesini yap
COPY . .

# Build-time ortam değişkenleri (gerekirse Coolify'dan aktarılabilir)
ARG VITE_APP_ENCRYPTION_KEY
ENV VITE_APP_ENCRYPTION_KEY=$VITE_APP_ENCRYPTION_KEY

RUN npm run build

# 2. Aşama: Production Yayın (Nginx)
FROM nginx:alpine

# Nginx SPA yapılandırmasını kopyala
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Build çıktılarını Nginx web kök dizinine kopyala
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
