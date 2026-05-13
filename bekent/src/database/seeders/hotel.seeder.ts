import { PrismaService } from '../../prisma/prisma.service';
import { ISeeder } from '../../common/seeds/base/seeder.base';

export class HotelSeeder implements ISeeder {
  readonly name = 'hotel';

  constructor(private readonly prisma: PrismaService) {}

  async run() {
    console.log('🏨 Seeding hotels...');

    const hotels = [
      {
        name: 'The Grand Luxe Resort',
        description: 'A masterpiece of contemporary design and heritage, The Grand Luxe offers unparalleled views and world-class service.',
        country: 'Uzbekistan',
        city: 'Tashkent',
        address: 'Amir Temur Ave, 107',
        starLevel: 5,
        rating: 4.9,
        achievements: 'Best Luxury Resort 2024, Michelin Star Dining, World Travel Awards Winner',
        images: [
          'https://images.unsplash.com/photo-1566073771259-6a8506099945',
          'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4',
          'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb'
        ],
        checkInTime: new Date('2026-01-01T14:00:00Z'),
        checkOutTime: new Date('2026-01-01T12:00:00Z'),
      },
      {
        name: 'Royal Heritage Palace',
        description: 'Step into history with the Royal Heritage Palace, where ancient architectural beauty meets localized luxury.',
        country: 'Uzbekistan',
        city: 'Samarkand',
        address: 'Registan Square, 5',
        starLevel: 5,
        rating: 4.8,
        achievements: 'UNESCO Heritage Partner, 2025 Cultural Experience Award',
        images: [
          'https://images.unsplash.com/photo-1571896349842-33c89424de2d',
          'https://images.unsplash.com/photo-1564501049412-61c2a3083791'
        ],
        checkInTime: new Date('2026-01-01T15:00:00Z'),
        checkOutTime: new Date('2026-01-01T11:00:00Z'),
      },
      {
        name: 'Bukhara Silk Road Oasis',
        description: 'A boutique luxury hotel located in the heart of the ancient city, blending traditional craftsmanship with modern comfort.',
        country: 'Uzbekistan',
        city: 'Bukhara',
        address: 'Lyabi-Hauz Complex, 12',
        starLevel: 5,
        rating: 4.7,
        achievements: 'Best Boutique Hotel 2023, Authenticity Award',
        images: [
          'https://images.unsplash.com/photo-1517841905240-472988babdf9',
          'https://images.unsplash.com/photo-1543967354-338ac48b99c1'
        ],
        checkInTime: new Date('2026-01-01T13:00:00Z'),
        checkOutTime: new Date('2026-01-01T11:00:00Z'),
      },
      {
        name: 'Khiva Khorezm Star',
        description: 'Experience the magic of Ichan-Kala at night from our rooftop terrace. A true desert jewel.',
        country: 'Uzbekistan',
        city: 'Khiva',
        address: 'Pahlavon Mahmud St, 44',
        starLevel: 4,
        rating: 4.6,
        achievements: 'Golden Key Award, Desert Hospitality Winner',
        images: [
          'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b',
          'https://images.unsplash.com/photo-1445019980597-93fa8acb246c'
        ],
        checkInTime: new Date('2026-01-01T14:00:00Z'),
        checkOutTime: new Date('2026-01-01T12:00:00Z'),
      },
      {
        name: 'Fergana Valley Vineyard Resort',
        description: 'Surrounded by lush vineyards and orchards, this resort offers a peaceful escape with gourmet organic dining.',
        country: 'Uzbekistan',
        city: 'Fergana',
        address: 'Margilan Road, KM 15',
        starLevel: 5,
        rating: 4.9,
        achievements: 'Eco-Friendly Resort of the Year, Organic Cuisine Gold',
        images: [
          'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688',
          'https://images.unsplash.com/photo-1498503182468-3b51cbb6cb24'
        ],
        checkInTime: new Date('2026-01-01T14:00:00Z'),
        checkOutTime: new Date('2026-01-01T12:00:00Z'),
      }
    ];

    for (const h of hotels) {
      await this.prisma.hotel.upsert({
        where: { id: `hotel-${h.city.toLowerCase()}` }, 
        update: h,
        create: {
          id: `hotel-${h.city.toLowerCase()}`,
          ...h,
        },
      });
    }
    console.log(`✅ ${hotels.length} Hotels and their Services seeded`);
  }
}
