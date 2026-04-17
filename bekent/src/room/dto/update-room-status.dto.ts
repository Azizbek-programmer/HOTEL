import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { RoomStatus } from '@prisma/client';

export class UpdateRoomStatusDto {
  @ApiProperty({ enum: RoomStatus, example: 'maintenance' })
  @IsEnum(RoomStatus)
  status: RoomStatus;
}
