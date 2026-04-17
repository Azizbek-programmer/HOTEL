# 1. Build bosqichi
FROM node:18-alpine AS builder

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
FROM node:18-alpine

WORKDIR /app

# Faqat kerakli fayllarni builder bosqichidan nusxalaymiz
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

# Xavfsizlik uchun root bo'lmagan foydalanuvchida ishga tushiramiz
USER node

# Portni e'lon qilamiz (Sizda loyiha 4002 da ishlayotgan bo'lsa shuni yozamiz)
EXPOSE 4002

# Ilovani ishga tushiramiz
CMD ["node", "dist/main"]
