# 1. Build bosqichi
FROM node:20-alpine AS builder

WORKDIR /app

# Package fayllarini nusxalash
COPY package*.json ./

# Kutubxonalarni o'rnatish
RUN npm install

# Barcha kodlarni nusxalash
COPY . .

# Loyihani build qilish (dist faylini yaratish)
RUN npm run build

# 2. Production bosqichi (Nginx)
FROM nginx:alpine

# Builder dan faqat kerakli dist fayllarni nginx html papkasiga nusxalash
COPY --from=builder /app/dist /usr/share/nginx/html

# React Router to'g'ri ishlashi uchun Nginx ni sozlash (SPA routing)
RUN echo 'server { listen 80; location / { root /usr/share/nginx/html; index index.html index.htm; try_files $uri $uri/ /index.html; } }' > /etc/nginx/conf.d/default.conf

# 80-portni ochish
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
