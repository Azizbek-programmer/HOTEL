import { PrismaService } from '../../prisma/prisma.service';
import { ISeeder } from '../../common/seeds/base/seeder.base';
import { OrderStatus, PaymentStatus } from '@prisma/client';
import { faker } from '@faker-js/faker';

export class FoodOrderSeeder implements ISeeder {
  readonly name = 'food_order';

  constructor(private readonly prisma: PrismaService) {}

  async run() {
    console.log('🍔 Seeding food orders & analytics...');

    const users = await this.prisma.user.findMany({ where: { role: 'GUEST' } });
    const foodItems = await this.prisma.foodItem.findMany();

    if (users.length === 0 || foodItems.length === 0) {
      console.log('⚠️ No users or food items found to create orders.');
      return;
    }

    const orderCount = 80;
    const statuses = Object.values(OrderStatus);
    const paymentStatuses = [PaymentStatus.paid, PaymentStatus.paid, PaymentStatus.paid, PaymentStatus.unpaid];

    for (let i = 0; i < orderCount; i++) {
      const user = faker.helpers.arrayElement(users);
      const itemsCount = faker.number.int({ min: 1, max: 4 });
      const selectedItems = faker.helpers.arrayElements(foodItems, itemsCount);
      
      let totalPrice = 0;
      const orderItemsData = selectedItems.map(item => {
        const quantity = faker.number.int({ min: 1, max: 3 });
        const price = item.price * quantity;
        totalPrice += price;
        return {
          foodItemId: item.id,
          quantity: quantity,
          priceAtTime: item.price
        };
      });

      const orderDate = i % 8 === 0 ? new Date() : faker.date.recent({ days: 60 });

      await this.prisma.foodOrder.create({
        data: {
          userId: user.id,
          totalPrice: totalPrice,
          status: faker.helpers.arrayElement(statuses),
          paymentStatus: faker.helpers.arrayElement(paymentStatuses),
          createdAt: orderDate,
          items: {
            create: orderItemsData
          }
        }
      });

      // Update inventory in DB for each item in order
      for (const item of orderItemsData) {
        await this.prisma.foodItem.update({
          where: { id: item.foodItemId },
          data: { inventoryCount: { decrement: item.quantity } }
        });
      }
    }

    console.log(`✅ Successfully seeded ${orderCount} food orders!`);
  }
}
