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
import { ServiceService } from './service.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { CreateServiceRequestDto } from './dto/create-service-request.dto';
import { Public, Roles, GetCurrentUser } from '../common/decorators/index';
import { RolesGuard } from '../common/guards/index';
import { Role } from '@prisma/client';

@ApiTags('services')
@Controller('services')
export class ServiceController {
  constructor(private readonly serviceService: ServiceService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add a new service to a hotel (Admin only)' })
  @ApiResponse({ status: 201, description: 'Service created' })
  create(@Body() dto: CreateServiceDto) {
    return this.serviceService.create(dto);
  }

  @Public()
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all services (optionally filter by hotelId)' })
  @ApiQuery({ name: 'hotelId', required: false, description: 'Filter by hotel UUID' })
  @ApiResponse({ status: 200, description: 'Services list' })
  findAll(@Query('hotelId') hotelId?: string) {
    return this.serviceService.findAll(hotelId);
  }

  @Public()
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get a service by id' })
  @ApiParam({ name: 'id', description: 'Service UUID' })
  @ApiResponse({ status: 200, description: 'Service details' })
  @ApiResponse({ status: 404, description: 'Service not found' })
  findOne(@Param('id') id: string) {
    return this.serviceService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a service (Admin only)' })
  @ApiParam({ name: 'id', description: 'Service UUID' })
  @ApiResponse({ status: 200, description: 'Service updated' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateServiceDto,
  ) {
    return this.serviceService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a service (Admin only)' })
  @ApiParam({ name: 'id', description: 'Service UUID' })
  @ApiResponse({ status: 200, description: 'Service deleted' })
  remove(@Param('id') id: string) {
    return this.serviceService.remove(id);
  }

  // --- SERVICE REQUESTS (TASKS) ---

  @Get('requests/all')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all service requests (Staff/Admin)' })
  findAllRequests() {
    return this.serviceService.findAllRequests();
  }

  @Post('requests')
  @UseGuards(RolesGuard)
  @Roles(Role.GUEST)
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a service request (Guest only)' })
  createRequest(@GetCurrentUser('sub') userId: string, @Body() dto: CreateServiceRequestDto) {
    return this.serviceService.createRequest(userId, dto);
  }

  @Post('requests/:id/claim')
  @UseGuards(RolesGuard)
  @Roles(Role.STAFF)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Claim a service request (Staff only)' })
  claimRequest(@Param('id') id: string, @GetCurrentUser('sub') userId: string) {
    return this.serviceService.claimRequest(id, userId);
  }

  @Post('requests/:id/cancel')
  @UseGuards(RolesGuard)
  @Roles(Role.STAFF, Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cancel a service request' })
  cancelRequest(@Param('id') id: string) {
    return this.serviceService.updateRequestStatus(id, 'cancelled');
  }

  @Get('requests/me')
  @UseGuards(RolesGuard)
  @Roles(Role.GUEST)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my service requests (Guest only)' })
  findMyRequests(@GetCurrentUser('sub') userId: string) {
    return this.serviceService.findUserRequests(userId);
  }

  @Post('requests/:id/complete')
  @UseGuards(RolesGuard)
  @Roles(Role.STAFF)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Complete a service request (Staff only)' })
  completeRequest(@Param('id') id: string, @GetCurrentUser('sub') userId: string) {
    return this.serviceService.completeRequest(id, userId);
  }
}
