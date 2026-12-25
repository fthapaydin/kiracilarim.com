# 1. Aşama: Build (Node 22)
FROM node:22-alpine AS builder

WORKDIR /app

# Paket dosyalarını kopyala ve bağımlılıkları yükle
COPY package*.json ./
RUN npm ci

# Proje dosyalarını kopyala ve production derlemesini yap
COPY . .

# Dokploy'dan (Build-time Arguments) gelecek değişkenleri kabul etmesi için ARG ekliyoruz
ARG VITE_APP_ENCRYPTION_KEY
ARG VITE_API_BASE_URL=https://api.kira.fatalsoft.com.tr/api
# ARG'den gelen değerleri ENV'ye aktarıyoruz (Vite'ın okuyabilmesi için)
ENV VITE_APP_ENCRYPTION_KEY=$VITE_APP_ENCRYPTION_KEY

# Google ile giriş: Google Cloud'daki "Web uygulaması" OAuth istemci kimliği (gizli değildir).
# Boş kalırsa giriş sayfasında Google düğmesi görünmez. Kurulum: docs/google-ile-giris-kurulum.md
ARG VITE_GOOGLE_CLIENT_ID
ENV VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

RUN --mount=type=secret,id=SR_TOKEN,env=SR_TOKEN,required=true npm run build && node scripts/prerender.mjs

# 2. Aşama: Production Yayın (Nginx)
FROM nginx:alpine

# Nginx SPA yapılandırmasını kopyala
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY security-headers.conf /etc/nginx/snippets/security-headers.conf
# Hatalı bir nginx ayarı yayına çıkmasın, derleme burada dursun.
RUN nginx -t

# Build çıktılarını Nginx web kök dizinine kopyala
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
