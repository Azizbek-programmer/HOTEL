import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { RoomStatus, RoomServiceStatus } from '@prisma/client';

export class UpdateRoomStatusDto {
  @ApiPropertyOptional({ enum: RoomStatus, example: 'maintenance' })
  @IsOptional()
  @IsEnum(RoomStatus)
  status?: RoomStatus;

  @ApiPropertyOptional({ enum: RoomServiceStatus, example: 'cleaning' })
  @IsOptional()
  @IsEnum(RoomServiceStatus)
  serviceStatus?: RoomServiceStatus;
}
