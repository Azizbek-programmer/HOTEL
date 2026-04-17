import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { Logger, ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  // Global API prefix
  app.setGlobalPrefix('api/v1');

  // Global Validation Pipe — DTO validatsiyasi ishlashi uchun
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // DTO'da yo'q field'larni olib tashlaydi
      forbidNonWhitelisted: true, // noma'lum field yuborilsa xato qaytaradi
      transform: true, // avtomatik type conversion
    }),
  );

  // CORS
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  // Swagger
  const port = process.env.PORT ?? 4003;
  const config = new DocumentBuilder()
    .setTitle('Hotel Booking API')
    .setDescription('Hotel management and booking system REST API')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('health', 'Health check endpoint')
    .addTag('auth', 'Authentication endpoints')
    .addTag('users', 'User management (Admin)')
    .addTag('hotels', 'Hotel management')
    .addTag('rooms', 'Room management')
    .addTag('room-images', 'Room image management')
    .addTag('bookings', 'Booking management')
    .addTag('payments', 'Payment management')
    .addTag('reviews', 'Review management')
    .addTag('services', 'Hotel services management')
    .addTag('notifications', 'Notification management')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  await app.listen(port);
  logger.log(`🚀 Server running on: http://localhost:${port}`);
  logger.log(`📘 Swagger Docs: http://localhost:${port}/docs`);
}
bootstrap();
