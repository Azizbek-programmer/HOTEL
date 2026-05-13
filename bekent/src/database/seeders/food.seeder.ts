import { PrismaService } from '../../prisma/prisma.service';
import { ISeeder } from '../../common/seeds/base/seeder.base';
import { FoodCategory, FoodApprovalStatus } from '@prisma/client';

export class FoodSeeder implements ISeeder {
  readonly name = 'food';

  constructor(private readonly prisma: PrismaService) {}

  async run() {
    console.log('🍽 Seeding food menu items...');

    const foodItems = [
      // APPETIZERS
      {
        name: 'Classic Caesar Salad',
        description: 'Crisp romaine lettuce, garlic croutons, parmesan cheese, and our signature Caesar dressing.',
        price: 12.99,
        category: FoodCategory.APPETIZER,
        image: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'Truffle Mushroom Bruschetta',
        description: 'Toasted sourdough topped with sautéed wild mushrooms and a drizzle of white truffle oil.',
        price: 14.50,
        category: FoodCategory.APPETIZER,
        image: 'https://images.unsplash.com/photo-1572656631137-7935297eff55?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'Shrimp Cocktail',
        description: 'Chilled jumbo shrimp served with a zesty horseradish cocktail sauce and fresh lemon.',
        price: 18.00,
        category: FoodCategory.APPETIZER,
        image: 'https://images.unsplash.com/photo-1633504581200-582179392655?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'Mediterranean Mezze Platter',
        description: 'Hummus, baba ghanoush, stuffed grape leaves, and warm pita bread.',
        price: 16.00,
        category: FoodCategory.APPETIZER,
        image: 'https://images.unsplash.com/photo-1541529086526-db283c563270?auto=format&fit=crop&w=800&q=80',
      },

      // MAIN COURSES
      {
        name: 'Pan-Seared Atlantic Salmon',
        description: 'Fresh salmon fillet served with asparagus, roasted baby potatoes, and a lemon butter sauce.',
        price: 28.99,
        category: FoodCategory.MAIN,
        image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'Prime Rib-Eye Steak',
        description: '12oz aged rib-eye grilled to perfection, served with garlic mashed potatoes and seasonal vegetables.',
        price: 45.00,
        category: FoodCategory.MAIN,
        image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'Truffle Wild Mushroom Risotto',
        description: 'Creamy Arborio rice with porcini mushrooms, finished with parmesan and fresh herbs.',
        price: 24.50,
        category: FoodCategory.MAIN,
        image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'Grilled Herb Chicken',
        description: 'Organic chicken breast marinated in Mediterranean herbs, served with quinoa and grilled zucchini.',
        price: 22.00,
        category: FoodCategory.MAIN,
        image: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'Signature Wagyu Burger',
        description: 'Premium Wagyu beef, caramelized onions, aged cheddar, and truffle aioli on a brioche bun.',
        price: 26.00,
        category: FoodCategory.MAIN,
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
      },

      // DESSERTS
      {
        name: 'Decadent Chocolate Lava Cake',
        description: 'Warm chocolate cake with a molten center, served with vanilla bean ice cream.',
        price: 10.50,
        category: FoodCategory.DESSERT,
        image: 'https://images.unsplash.com/photo-1624353365286-3f8d62adda51?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'New York Style Cheesecake',
        description: 'Classic creamy cheesecake with a graham cracker crust and fresh strawberry compote.',
        price: 9.99,
        category: FoodCategory.DESSERT,
        image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'Traditional Tiramisu',
        description: 'Espresso-soaked ladyfingers layered with mascarpone cream and dusted with cocoa.',
        price: 11.00,
        category: FoodCategory.DESSERT,
        image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'Artisanal Gelato Trio',
        description: 'Selection of three seasonal gelato flavors served with a pizzelle cookie.',
        price: 8.50,
        category: FoodCategory.DESSERT,
        image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=80',
      },

      // DRINKS
      {
        name: 'Signature Mint Mojito',
        description: 'Fresh mint, lime juice, cane sugar, and club soda (non-alcoholic version available).',
        price: 8.00,
        category: FoodCategory.DRINK,
        image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'Artisan Flat White',
        description: 'Double shot of espresso with velvety micro-foam milk.',
        price: 5.50,
        category: FoodCategory.DRINK,
        image: 'https://images.unsplash.com/photo-1544145945-f904253d0c7b?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'Freshly Squeezed Orange Juice',
        description: '100% natural, squeezed to order.',
        price: 6.50,
        category: FoodCategory.DRINK,
        image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'Hibiscus Iced Tea',
        description: 'Cold-brewed hibiscus tea with a hint of honey and fresh lemon.',
        price: 4.50,
        category: FoodCategory.DRINK,
        image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80',
      },
    ];

    for (const food of foodItems) {
      await this.prisma.foodItem.create({
        data: {
          ...food,
          isAvailable: true,
          inventoryCount: 100,
          approvalStatus: FoodApprovalStatus.APPROVED,
        },
      });
    }

    console.log(`✅ Successfully seeded ${foodItems.length} food items!`);
  }
}
