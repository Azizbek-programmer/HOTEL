import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { MailModule } from './mail/mail.module';
import { AtGuard } from './auth/guards/at.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { HotelModule } from './hotel/hotel.module';
import { RoomModule } from './room/room.module';
import { BookingModule } from './booking/booking.module';
import { PaymentModule } from './payment/payment.module';
import { RoomImageModule } from './room-image/room-image.module';
import { ReviewModule } from './review/review.module';
import { HotelServicesModule } from './service/service.module';
import { NotificationModule } from './notification/notification.module';
import { MessageModule } from './message/message.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { FoodModule } from './food/food.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    UserModule,
    MailModule,
    HotelModule,
    RoomModule,
    RoomImageModule,
    BookingModule,
    PaymentModule,
    ReviewModule,
    HotelServicesModule,
    NotificationModule,
    MessageModule,
    AnalyticsModule,
    FoodModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: AtGuard,
    },
  ],
})
export class AppModule { }

