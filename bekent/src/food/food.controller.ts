import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { FoodService } from './food.service';
import { RolesGuard } from '../common/guards/roles.guard';
import { GetCurrentUser, Roles } from '../common/decorators/index';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Param } from '@nestjs/common';

@ApiTags('food')
@ApiBearerAuth()
@Controller('food')
export class FoodController {
  constructor(private readonly foodService: FoodService) {}

  @Get('menu')
  @ApiOperation({ summary: 'Get all available food items' })
  async getMenu(@GetCurrentUser() user: any) {
    const role = user?.role; // might be undefined if public but route requires bearer so it has role
    return this.foodService.getAllMenuItems(role);
  }

  @Post('order')
  @UseGuards(RolesGuard)
  @Roles('GUEST', 'ADMIN') // Guest can order
  @ApiOperation({ summary: 'Place a new food order' })
  async createOrder(
    @GetCurrentUser('sub') userId: string,
    @Body() dto: { items: { id: string, quantity: number }[] }
  ) {
    return this.foodService.createOrder(userId, dto.items);
  }

  @Get('orders/me')
  @UseGuards(RolesGuard)
  @Roles('GUEST', 'ADMIN')
  @ApiOperation({ summary: 'Get current user food orders' })
  async getMyOrders(@GetCurrentUser('sub') userId: string) {
    return this.foodService.getMyOrders(userId);
  }

  // --- CMS ENDPOINTS ---

  @Post('cms')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'SUPERADMIN', 'STAFF')
  @ApiOperation({ summary: 'Create new food item (STAFF gets pending)' })
  async createFood(
    @GetCurrentUser('role') role: string,
    @Body() dto: any
  ) {
    return this.foodService.createFood(role, dto);
  }

  @Post('cms/:id')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'SUPERADMIN', 'STAFF')
  @ApiOperation({ summary: 'Update food item (STAFF gets pending)' })
  async updateFood(
    @GetCurrentUser('role') role: string,
    @Body() dto: any,
    @Param('id') id: string
  ) {
    return this.foodService.updateFood(id, role, dto);
  }

  @Post('cms/:id/delete')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'SUPERADMIN', 'STAFF')
  @ApiOperation({ summary: 'Delete food item request' })
  async deleteFood(
    @GetCurrentUser('role') role: string,
    @Param('id') id: string
  ) {
    return this.foodService.deleteFoodRequest(id, role);
  }

  // --- ADMIN ONLY ENDPOINTS ---

  @Post('cms/:id/approve')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'SUPERADMIN')
  @ApiOperation({ summary: 'Approve pending food action' })
  async approveFood(@Param('id') id: string) {
    return this.foodService.approveFood(id);
  }

  @Post('cms/:id/reject')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'SUPERADMIN')
  @ApiOperation({ summary: 'Reject pending food action' })
  async rejectFood(@Param('id') id: string) {
    return this.foodService.rejectFood(id);
  }
}
