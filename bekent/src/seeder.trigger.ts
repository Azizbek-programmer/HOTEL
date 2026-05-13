import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

export async function populateDatabase() {
  console.log('HOTEL DATABASE AUTO-POPULATION STARTED...');
  
  // 1. Determine if we already have enough users to avoid duplicate seeding
  const userCount = await prisma.user.count();
  if (userCount > 150) {
    console.log('Database already heavily populated. Halting seeder.');
    return;
  }

  // 1. Create Hotel
  let hotel = await prisma.hotel.findFirst();
  if (!hotel) {
    hotel = await prisma.hotel.create({
      data: {
        name: "Luxe Paradise Hotel",
        description: "The ultimate 5-star haven.",
        country: "Maldives",
        city: "Male",
        address: "1 Ocean Resort Drive",
        starLevel: 5,
        rating: 4.9,
        checkInTime: new Date(new Date().setHours(14, 0, 0, 0)),
        checkOutTime: new Date(new Date().setHours(12, 0, 0, 0))
      }
    });
  }

  // 2. Insert 100 Users
  const usersToCreate: any[] = [];
  console.log('Generating 100 Random Users...');
  const defaultPassword = await bcrypt.hash('password123', 10);
  
  for (let i = 1; i <= 100; i++) {
    usersToCreate.push({
      full_name: `Guest Random ${Math.floor(Math.random() * 9000)}`,
      email: `guest${Date.now()}_${i}@example.com`,
      password_hash: defaultPassword,
      role: 'GUEST' as const,
      status: 'ACTIVE' as const,
      is_verified: true
    });
  }
  await prisma.user.createMany({ data: usersToCreate, skipDuplicates: true });
  const allGuestUsers = await prisma.user.findMany({ where: { role: 'GUEST' } });

  // 3. Insert 100 Rooms
  console.log('Generating 100 Rooms...');
  const roomTypes = ['single', 'double', 'suite', 'deluxe'] as const;
  const roomCategories = ['standard', 'family', 'luxury', 'business'] as const;
  
  const roomsToCreate: any[] = [];
  for (let i = 1; i <= 100; i++) {
    const type = roomTypes[Math.floor(Math.random() * roomTypes.length)];
    const cat = roomCategories[Math.floor(Math.random() * roomCategories.length)];
    roomsToCreate.push({
      hotelId: hotel.id,
      roomNumber: `RF-${Math.floor(Math.random() * 9000) + 100}`,
      type: type,
      category: cat,
      pricePerNight: Math.floor(Math.random() * 900) + 100,
      capacity: cat === 'family' ? 4 : (type === 'suite' ? 3 : 2),
      status: 'available' as const,
      serviceStatus: 'clean' as const,
      beds: cat === 'family' ? 3 : 1
    });
  }
  await prisma.room.createMany({ data: roomsToCreate });
  const allRooms = await prisma.room.findMany();

  // 4. Generate 100 Bookings between random users and random rooms
  console.log('Generating 100 Random Bookings...');
  const bookingsToCreate: any[] = [];
  const bStatuses = ['pending', 'confirmed', 'cancelled'] as const;
  for (let i = 1; i <= 100; i++) {
    const guest = allGuestUsers[Math.floor(Math.random() * allGuestUsers.length)];
    const room = allRooms[Math.floor(Math.random() * allRooms.length)];
    
    const checkIn = new Date();
    checkIn.setDate(checkIn.getDate() - 10 + Math.floor(Math.random() * 40));
    const checkOut = new Date(checkIn);
    checkOut.setDate(checkOut.getDate() + 1 + Math.floor(Math.random() * 5));

    bookingsToCreate.push({
      userId: guest.id,
      roomId: room.id,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      totalPrice: room.pricePerNight * ((checkOut.getTime() - checkIn.getTime()) / (1000*3600*24)),
      status: bStatuses[Math.floor(Math.random() * bStatuses.length)],
      paymentStatus: 'paid' as const
    });
  }
  await prisma.booking.createMany({ data: bookingsToCreate });

  // 5. Generate 100 Reviews
  console.log('Generating 100 Reviews...');
  const allBookings = await prisma.booking.findMany();
  const reviewsToCreate: any[] = [];
  const comments = ["Amazing!", "Great experience", "Could be better", "Unforgettable stay", "Highly recommended", "The room was a bit small", "Perfect luxury", "Staff was excellent", "Food was delicious", "Wow! Just wow!"];

  for (let i = 0; i < 100; i++) {
     if (allBookings[i]) {
       reviewsToCreate.push({
         userId: allBookings[i].userId,
         roomId: allBookings[i].roomId,
         type: 'ROOM' as const,
         rating: Math.floor(Math.random() * 2) + 4, // 4-5 stars mostly
         comment: comments[Math.floor(Math.random() * comments.length)]
       });
     }
  }
  await prisma.review.createMany({ data: reviewsToCreate });

  // 6. Create Services
  console.log('Generating 5 Standard Services...');
  const servicesToCreate = [
    { name: 'Room Cleaning', description: 'Fresh towels, bed sheets, and deep vacuuming', price: 0, hotelId: hotel.id },
    { name: 'In-Room Dining', description: 'Gourmet meal delivered to your door', price: 25, hotelId: hotel.id },
    { name: 'Laundry Service', description: 'Wash, dry, and iron', price: 15, hotelId: hotel.id },
    { name: 'Maintenance', description: 'Technical assistance in your room', price: 0, hotelId: hotel.id },
    { name: 'Late Checkout', description: 'Extend your stay until 6 PM', price: 50, hotelId: hotel.id }
  ];
  await prisma.service.createMany({ data: servicesToCreate, skipDuplicates: true });

  console.log('✅ DATABASE FULLY POPULATED WITH 100+ ENTRIES PER TABLE!');
}

