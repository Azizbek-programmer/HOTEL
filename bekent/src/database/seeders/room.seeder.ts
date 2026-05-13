import { PrismaService } from '../../prisma/prisma.service';
import { ISeeder } from '../../common/seeds/base/seeder.base';
import { RoomType, RoomCategory, RoomStatus, RoomServiceStatus } from '@prisma/client';
import { faker } from '@faker-js/faker';

export class RoomSeeder implements ISeeder {
  readonly name = 'room';

  constructor(private readonly prisma: PrismaService) {}

  // Extensive pool of luxury hotel room images
  private readonly imagePool = [
    'https://images.unsplash.com/photo-1611892440504-42a792e24d32',
    'https://images.unsplash.com/photo-1578683010236-d716f9a3f461',
    'https://images.unsplash.com/photo-1590490360182-c33d57733427',
    'https://images.unsplash.com/photo-1566073771259-6a8506099945',
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b',
    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304',
    'https://images.unsplash.com/photo-1595576508898-0ad5c879a061',
    'https://images.unsplash.com/photo-1522771731535-6ac2c2196ddc',
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9',
    'https://images.unsplash.com/photo-1505693314120-0d443867891c',
    'https://images.unsplash.com/photo-1560448205-4d9b3e6bb6db',
    'https://images.unsplash.com/photo-1554995207-c18c203602cb',
    'https://images.unsplash.com/photo-1591088398332-8a7791972844',
    'https://images.unsplash.com/photo-1560185016-df82c76cd7ff',
    'https://images.unsplash.com/photo-1497366216548-37526070297c',
    'https://images.unsplash.com/photo-1560067174-c5a3a8f37060',
    'https://images.unsplash.com/photo-1512918766674-ed62b9042a35',
    'https://images.unsplash.com/photo-1445019980597-93fa8acb246c',
    'https://images.unsplash.com/photo-1540518614846-7eded433c457',
    'https://images.unsplash.com/photo-1574643156929-51fa098b0394',
    'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6',
    'https://images.unsplash.com/photo-1584132967334-10e028bd69f7',
    'https://images.unsplash.com/photo-1566665797739-1674de7a421a',
    'https://images.unsplash.com/photo-1551882547-ff43c59fe4cf',
    'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4',
    'https://images.unsplash.com/photo-1493809842364-78817add7ffb',
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688',
    'https://images.unsplash.com/photo-1498503182468-3b51cbb6cb24',
    'https://images.unsplash.com/photo-1544161515-4af6b1d462c2',
    'https://images.unsplash.com/photo-1549294413-26f195af00c4',
  ];

  private readonly prefixWords = ['Immaculate', 'Breathtaking', 'Serene', 'Exquisite', 'Modern', 'Classic', 'Opulent', 'Majestic', 'Tranquil', 'Vibrant'];
  private readonly coreWords = ['retreat', 'haven', 'sanctuary', 'hideaway', 'oasis', 'suite', 'chamber', 'living space', 'corner'];
  private readonly featureWords = ['with panoramic city views', 'featuring floor-to-ceiling windows', 'with an Italian marble bathroom', 'offering exclusive lounge access', 'with bespoke furniture', 'featuring a private balcony', 'equipped with smart home tech', 'with oceanfront vistas'];

  private randomElem(arr: any[]) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  private generateDescription(cat: string, type: string, hotelName: string) {
    const pre = this.randomElem(this.prefixWords);
    const core = this.randomElem(this.coreWords);
    const feat = this.randomElem(this.featureWords);
    return `A truly ${pre.toLowerCase()} ${cat} ${type} ${core} located in the heart of ${hotelName}. This spectacular accommodation comes ${feat}, ensuring an unforgettable experience of uncompromised luxury.`;
  }

  // Use a mix of pool and random identifiers to ensure uniqueness
  private getUniqueImages(count: number) {
    const images: string[] = [];
    for (let i = 0; i < count; i++) {
      // 50% chance to use pool, 50% chance to use a random unsplash ID via faker or just random index
      if (Math.random() > 0.5) {
        images.push(this.randomElem(this.imagePool) + `?auto=format&fit=crop&w=1200&q=80&sig=${faker.string.alphanumeric(5)}`);
      } else {
        // Use faker to generate a completely random but relevant image
        images.push(`https://source.unsplash.com/featured/1200x800?hotel,room,luxury&sig=${faker.string.alphanumeric(8)}`);
      }
    }
    return images;
  }

  async run() {
    console.log('🛏 Seeding massive dynamic rooms with UNIQUE images...');

    const hotels = await this.prisma.hotel.findMany();
    
    for (let hIndex = 0; hIndex < hotels.length; hIndex++) {
      const hotel = hotels[hIndex];
      const roomConfigs = [
        { type: RoomType.single, category: RoomCategory.standard, basePrice: 80, count: 8, maxBeds: 1, maxTvs: 1 },
        { type: RoomType.double, category: RoomCategory.standard, basePrice: 150, count: 10, maxBeds: 2, maxTvs: 1 },
        { type: RoomType.suite, category: RoomCategory.family, basePrice: 280, count: 6, maxBeds: 3, maxTvs: 2 },
        { type: RoomType.suite, category: RoomCategory.business, basePrice: 350, count: 4, maxBeds: 2, maxTvs: 2 },
        { type: RoomType.deluxe, category: RoomCategory.luxury, basePrice: 750, count: 2, maxBeds: 2, maxTvs: 3 },
      ];

      // Make sure each hotel starts at a completely different number block (e.g. 1001, 2001, 3001)
      let roomNum = (hIndex + 1) * 1000 + 1;
      
      for (const config of roomConfigs) {
        for (let i = 0; i < config.count; i++) {
          const roomId = `room-${hotel.city.toLowerCase()}-${roomNum}`;
          
          const finalPrice = config.basePrice + faker.number.int({ min: 0, max: 100 });
          const dynamicBeds = faker.number.int({ min: 1, max: config.maxBeds });
          const capacity = config.type === 'single' ? 1 : dynamicBeds * 2;
          
          const rating = faker.number.float({ min: 3.5, max: 5.0, fractionDigits: 1 });
          const reviewCount = faker.number.int({ min: 5, max: 200 });
          
          const statusChoices = [RoomStatus.available, RoomStatus.available, RoomStatus.available, RoomStatus.occupied];
          const dynamicStatus = faker.helpers.arrayElement(statusChoices);

          // Get unique images for this specific room
          const pickedImages = this.getUniqueImages(3);
          const dbImages = pickedImages.map((url, idx) => ({
            imageUrl: url,
            isMain: idx === 0,
            order: idx
          }));

          // Clean up existing to ensure fresh state
          await this.prisma.roomImage.deleteMany({ where: { roomId: roomId } }).catch(() => {});
          await this.prisma.room.delete({ where: { id: roomId } }).catch(() => {});

          await this.prisma.room.create({
            data: {
              id: roomId,
              hotelId: hotel.id,
              roomNumber: roomNum.toString(),
              type: config.type,
              category: config.category,
              pricePerNight: finalPrice,
              capacity: capacity,
              beds: dynamicBeds,
              tvs: config.maxTvs,
              description: this.generateDescription(config.category, config.type, hotel.name),
              status: dynamicStatus,
              serviceStatus: RoomServiceStatus.clean,
              rating: rating,
              reviewCount: reviewCount,
              images: {
                create: dbImages
              }
            },
          });
          
          roomNum++;
          if (roomNum % 100 > 20) { 
             roomNum = (Math.floor(roomNum / 100) + 1) * 100 + 1; 
          }
        }
      }
    }

    console.log('✅ Massive & Unique Rooms seeded successfully!');
  }
}
