import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FoodCategory, OrderStatus, PaymentStatus } from '@prisma/client';

@Injectable()
export class FoodService {
  constructor(private readonly prisma: PrismaService) {}

  async getAllMenuItems(userRole?: string) {
    let whereClause: any = { approvalStatus: 'APPROVED' };
    
    // Admin and staff can see all pending menus
    if (userRole === 'ADMIN' || userRole === 'SUPERADMIN' || userRole === 'STAFF') {
      whereClause = {};
    }

    let items = await this.prisma.foodItem.findMany({ where: whereClause, orderBy: { createdAt: 'desc' } });
    
    if (items.length === 0 && (userRole !== 'ADMIN' && userRole !== 'STAFF')) {
      const defaultItems = [
        { name: 'Wagyu Beef Steak', description: 'Premium A5 Wagyu with truffle mash', price: 120, image: 'https://images.unsplash.com/photo-1544025162-817ab5fcce9c?w=500', category: FoodCategory.MAIN, inventoryCount: 50, approvalStatus: 'APPROVED' },
        { name: 'Lobster Thermidor', description: 'Fresh lobster in rich creamy cognac sauce', price: 95, image: 'https://images.unsplash.com/photo-1599084920409-e88383c2005a?w=500', category: FoodCategory.MAIN, inventoryCount: 20, approvalStatus: 'APPROVED' },
        { name: 'Caviar Blinis', description: 'Beluga caviar on fresh blinis with sour cream', price: 150, image: 'https://images.unsplash.com/photo-1512484643031-6e975871f307?w=500', category: FoodCategory.APPETIZER, inventoryCount: 10, approvalStatus: 'APPROVED' },
        { name: 'Truffle Mushroom Risotto', description: 'Arborio rice with black truffles', price: 65, image: 'https://images.unsplash.com/photo-1593006526145-c1faafc96c4a?w=500', category: FoodCategory.MAIN, inventoryCount: 30, approvalStatus: 'APPROVED' },
        { name: 'Gold Leaf Chocolate Lava', description: 'Decadent chocolate cake with 24k gold leaf', price: 45, image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500', category: FoodCategory.DESSERT, inventoryCount: 40, approvalStatus: 'APPROVED' },
        { name: 'Dom Pérignon Vintage', description: 'Bottle of Dom Pérignon Champagne 2012', price: 350, image: 'https://images.unsplash.com/photo-1585553616435-2dc0a54e271d?w=500', category: FoodCategory.DRINK, inventoryCount: 5, approvalStatus: 'APPROVED' },
        { name: 'Fresh Exotic Fruits', description: 'Seasonal exotic fruits platter', price: 30, image: 'https://images.unsplash.com/photo-1519996529931-28324d5a630e?w=500', category: FoodCategory.DESSERT, inventoryCount: 100, approvalStatus: 'APPROVED' },
        { name: 'Signature Luxe Cocktail', description: 'Our bartender special mix', price: 25, image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=500', category: FoodCategory.DRINK, inventoryCount: 100, approvalStatus: 'APPROVED' },
        { name: 'Oysters Rockefeller', description: 'Baked oysters with rich butter, parsley and breadcrumbs', price: 55, image: 'https://images.unsplash.com/photo-1615141982883-c7da0e40cb0c?w=500', category: FoodCategory.APPETIZER, inventoryCount: 15, approvalStatus: 'APPROVED' },
        { name: 'Classic Beef Wellington', description: 'Beef tenderloin coated with pâté and duxelles, wrapped in puff pastry', price: 110, image: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=500', category: FoodCategory.MAIN, inventoryCount: 25, approvalStatus: 'APPROVED' },
        { name: 'Matcha Tiramisu', description: 'Japanese twist on the classic Italian dessert', price: 35, image: 'https://images.unsplash.com/photo-1571115177098-24edf0eee620?w=500', category: FoodCategory.DESSERT, inventoryCount: 40, approvalStatus: 'APPROVED' },
        { name: 'Blue Lagoon Mocktail', description: 'Refreshing tropical mocktail', price: 15, image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=500', category: FoodCategory.DRINK, inventoryCount: 200, approvalStatus: 'APPROVED' },
        { name: 'Foie Gras Terrine', description: 'Rich foie gras with fig chutney and brioche toast', price: 80, image: 'https://images.unsplash.com/photo-1626082929543-690184ce1174?w=500', category: FoodCategory.APPETIZER, inventoryCount: 12, approvalStatus: 'APPROVED' },
        { name: 'Pan-Seared Scallops', description: 'Jumbo scallops with cauliflower purée and pancetta', price: 70, image: 'https://images.unsplash.com/photo-1559841644-08984562001a?w=500', category: FoodCategory.APPETIZER, inventoryCount: 20, approvalStatus: 'APPROVED' },
        { name: 'Mediterranean Herb Crusted Rack of Lamb', description: 'Tender lamb rack with ratatouille and mint jus', price: 105, image: 'https://images.unsplash.com/photo-1603048299172-c5187acfb60l?w=500', category: FoodCategory.MAIN, inventoryCount: 18, approvalStatus: 'APPROVED' },
        { name: 'Vanilla Bean Panna Cotta', description: 'Silky Italian dessert with mixed berry compote', price: 28, image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=500', category: FoodCategory.DESSERT, inventoryCount: 50, approvalStatus: 'APPROVED' },
      ];

      // Pad up to 100 items
      const categories = [FoodCategory.APPETIZER, FoodCategory.MAIN, FoodCategory.DESSERT, FoodCategory.DRINK];
      const namePrefixes = ['Deluxe', 'Premium', 'Royal', 'Signature', 'Spicy', 'Sweet', 'Zesty', 'Smoked', 'Roasted', 'Fresh'];
      const nameSuffixes = ['Special', 'Extravaganza', 'Supreme', 'Delight', 'Fusion', 'Classic'];
      const images = [
        'https://images.unsplash.com/photo-1544025162-817ab5fcce9c?w=500',
        'https://images.unsplash.com/photo-1599084920409-e88383c2005a?w=500',
        'https://images.unsplash.com/photo-1512484643031-6e975871f307?w=500',
        'https://images.unsplash.com/photo-1593006526145-c1faafc96c4a?w=500',
        'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500',
        'https://images.unsplash.com/photo-1585553616435-2dc0a54e271d?w=500',
        'https://images.unsplash.com/photo-1519996529931-28324d5a630e?w=500',
        'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=500',
      ];

      for (let i = defaultItems.length; i < 100; i++) {
        const cat = categories[Math.floor(Math.random() * categories.length)];
        const pref = namePrefixes[Math.floor(Math.random() * namePrefixes.length)];
        const suff = nameSuffixes[Math.floor(Math.random() * nameSuffixes.length)];
        const img = images[Math.floor(Math.random() * images.length)];
        
        defaultItems.push({
          name: `${pref} ${cat} ${suff} ${i}`,
          description: `Enjoy our wonderful ${pref} ${cat}. Prepared carefully by our world-class chefs.`,
          price: Math.floor(Math.random() * 100) + 10,
          image: img,
          category: cat,
          inventoryCount: Math.floor(Math.random() * 90) + 10,
          approvalStatus: 'APPROVED'
        });
      }

      await this.prisma.foodItem.createMany({ data: defaultItems as any });
      items = await this.prisma.foodItem.findMany({ where: whereClause, orderBy: { createdAt: 'desc' } });
    }
    return items;
  }

  async createOrder(userId: string, items: { id: string, quantity: number }[]) {
    if (!items || items.length === 0) {
      throw new BadRequestException('Order cannot be empty');
    }

    return await this.prisma.$transaction(async (tx) => {
      let totalPrice = 0;
      const orderItemsData: any[] = [];

      for (const item of items) {
        // Fetch the food item inside the transaction to get the latest inventoryCount
        const food = await tx.foodItem.findUnique({ 
          where: { id: item.id } 
        });

        if (!food) throw new NotFoundException(`Food item ${item.id} not found`);
        
        if (food.approvalStatus !== 'APPROVED') {
          throw new BadRequestException(`Food item ${food.name} is not available for ordering`);
        }

        if (!food.isAvailable || food.inventoryCount < item.quantity) {
          throw new BadRequestException(
            `Food item ${food.name} is out of stock or insufficient quantity (Available: ${food.inventoryCount})`
          );
        }

        // Decrement inventory
        const updatedFood = await tx.foodItem.update({
          where: { id: food.id },
          data: { 
            inventoryCount: { decrement: item.quantity },
            // If it becomes 0, we can also set isAvailable to false
            isAvailable: food.inventoryCount - item.quantity > 0
          }
        });

        totalPrice += food.price * item.quantity;
        orderItemsData.push({
          foodItemId: food.id,
          quantity: item.quantity,
          priceAtTime: food.price
        });
      }

      // Create the order
      const order = await tx.foodOrder.create({
        data: {
          userId,
          totalPrice,
          status: OrderStatus.PREPARING,
          paymentStatus: PaymentStatus.paid,
          items: {
            create: orderItemsData
          }
        },
        include: {
          items: {
            include: { foodItem: true }
          }
        }
      });

      return order;
    });
  }

  async getMyOrders(userId: string) {
    return this.prisma.foodOrder.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          include: { foodItem: true }
        }
      }
    });
  }

  // --- ADMIN & STAFF CMS METHODS ---

  async createFood(userRole: string, data: any) {
    // If STAFF creates, it's PENDING_CREATE. If ADMIN, it's APPROVED.
    const approvalStatus = (userRole === 'STAFF') ? 'PENDING_CREATE' : 'APPROVED';
    return this.prisma.foodItem.create({
      data: {
        ...data,
        approvalStatus
      } as any
    });
  }

  async updateFood(id: string, userRole: string, data: any) {
    const food: any = await this.prisma.foodItem.findUnique({ where: { id } });
    if (!food) throw new NotFoundException('Food not found');

    const approvalStatus = (userRole === 'STAFF') ? 'PENDING_UPDATE' : 'APPROVED';
    return this.prisma.foodItem.update({
      where: { id },
      data: {
        ...data,
        approvalStatus
      } as any
    });
  }

  async deleteFoodRequest(id: string, userRole: string) {
    const food: any = await this.prisma.foodItem.findUnique({ where: { id } });
    if (!food) throw new NotFoundException('Food not found');

    if (userRole === 'STAFF') {
      return this.prisma.foodItem.update({
        where: { id },
        data: { approvalStatus: 'PENDING_DELETE' } as any
      });
    } else {
      // ADMIN deletes directly
      return this.prisma.foodItem.delete({ where: { id } });
    }
  }

  // --- ADMIN APPROVAL METHODS ---

  async approveFood(id: string) {
    const food: any = await this.prisma.foodItem.findUnique({ where: { id } });
    if (!food) throw new NotFoundException('Food not found');

    if (food.approvalStatus === 'PENDING_DELETE') {
      return this.prisma.foodItem.delete({ where: { id } });
    }

    return this.prisma.foodItem.update({
      where: { id },
      data: { approvalStatus: 'APPROVED' } as any
    });
  }

  async rejectFood(id: string) {
    const food: any = await this.prisma.foodItem.findUnique({ where: { id } });
    if (!food) throw new NotFoundException('Food not found');

    if (food.approvalStatus === 'PENDING_CREATE') {
      // Rejecting creation means deleting it
      return this.prisma.foodItem.delete({ where: { id } });
    } else {
      // Rejecting update/delete means reverting to APPROVED
      return this.prisma.foodItem.update({
        where: { id },
        data: { approvalStatus: 'APPROVED' } as any
      });
    }
  }
}
