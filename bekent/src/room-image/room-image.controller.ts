import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpStatus,
  HttpCode,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { RoomImageService } from './room-image.service';
import { CreateRoomImageDto } from './dto/create-room-image.dto';
import { UpdateRoomImageDto } from './dto/update-room-image.dto';
import { Public, Roles } from '../common/decorators/index';
import { RolesGuard } from '../common/guards/index';
import { Role } from '@prisma/client';

@ApiTags('room-images')
@Controller('room-images')
export class RoomImageController {
  constructor(private readonly roomImageService: RoomImageService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Upload a room image record (Admin only)' })
  @ApiResponse({ status: 201, description: 'Room image created' })
  create(@Body() dto: CreateRoomImageDto) {
    return this.roomImageService.create(dto);
  }

  @Public()
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all room images' })
  @ApiQuery({ name: 'roomId', required: false, description: 'Filter by room UUID' })
  @ApiResponse({ status: 200, description: 'Room images list' })
  findAll(@Query('roomId') roomId?: string) {
    return this.roomImageService.findAll(roomId);
  }

  @Public()
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get a room image by id' })
  @ApiParam({ name: 'id', description: 'Room image UUID' })
  @ApiResponse({ status: 200, description: 'Room image details' })
  @ApiResponse({ status: 404, description: 'Image not found' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.roomImageService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a room image (Admin only)' })
  @ApiParam({ name: 'id', description: 'Room image UUID' })
  @ApiResponse({ status: 200, description: 'Room image updated' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateRoomImageDto,
  ) {
    return this.roomImageService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a room image (Admin only)' })
  @ApiParam({ name: 'id', description: 'Room image UUID' })
  @ApiResponse({ status: 200, description: 'Room image deleted' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.roomImageService.remove(id);
  }
}
