# 1. Build bosqichi
FROM node:20-alpine AS builder

WORKDIR /app

# Faqat package fayllarini nusxalaymiz (keshdan foydalanish uchun)
COPY package*.json ./
COPY prisma ./prisma/

# Barcha bog'liqliklarni (dependencies) o'rnatamiz
RUN npm install

# Loyiha fayllarini nusxalaymiz
COPY . .

# Prisma client-ni generatsiya qilamiz va loyihani build qilamiz
RUN npx prisma generate
RUN npm run build

# 2. Production bosqichi
FROM node:20-alpine

WORKDIR /app

# Faqat kerakli fayllarni builder bosqichidan nusxalaymiz
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/src ./src
COPY --from=builder /app/tsconfig.json ./

# Xavfsizlik uchun root bo'lmagan foydalanuvchida ishga tushiramiz
USER node

# Portni e'lon qilamiz
EXPOSE 4003

# Ilovani ishga tushiramiz (baza bilan ulanishni va schemalarni yangilash uchun)
CMD ["sh", "-c", "npx prisma db push && npm run start:prod"]
