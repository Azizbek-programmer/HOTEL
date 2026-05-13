const fs = require('fs');

async function seedViaAPI() {
    console.log("Starting API Data Population...");
    
    const BASE_URL = 'http://localhost:4003/api/v1';
    
    // 1. Get SuperAdmin Token
    console.log("Authenticating as SuperAdmin...");
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@luxehotel.com', password: 'admin' })
    });
    
    let token = '';
    if (loginRes.ok) {
        const data = await loginRes.json();
        token = data.access_token;
        console.log("SuperAdmin token acquired!");
    } else {
        const altLoginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@admin.com', password: 'admin' })
        });
        if (altLoginRes.ok) {
            token = (await altLoginRes.json()).access_token;
        } else {
            console.log("Failed to login as admin. Continuing public endpoints only.");
        }
    }
    
    const authHeaders = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };

    // 2. Generate and Insert 100 Random Users via Registration
    console.log("Generating 100 Guests...");
    const createdUsers = [];
    for (let i = 1; i <= 100; i++) {
        const res = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                full_name: `Guest User ${i}`,
                email: `guest${i}_${Date.now()}@example.com`,
                password: `password${i}`
            })
        });
        if (res.ok) {
            const u = await res.json();
            createdUsers.push(u.user || u);
        }
    }
    console.log(`Created ${createdUsers.length} users.`);

    // 3. Create a default Hotel if not exists
    console.log("Ensuring Hotel exists...");
    let hotelId = null;
    if (token) {
        const hotelRes = await fetch(`${BASE_URL}/hotels`, {
            method: 'POST',
            headers: authHeaders,
            body: JSON.stringify({
                name: "The Prestige Luxe Hotel",
                description: "Experience world-class luxury in the heart of the tropics.",
                country: "Maldives",
                city: "Male",
                address: "Oceanfront Avenue 1",
                starLevel: 5
            })
        });
        
        let targetHotel = null;
        if (hotelRes.ok) {
             targetHotel = await hotelRes.json();
             hotelId = targetHotel.id;
        } else {
             // Try fetching existing
             const h = await fetch(`${BASE_URL}/hotels`);
             const hs = await h.json();
             if (hs && hs.length > 0) hotelId = hs[0].id;
        }
    }

    // 4. Create 100 Rooms
    const createdRooms = [];
    if (hotelId && token) {
        console.log("Generating 100 Rooms...");
        const roomCategories = ['standard', 'family', 'luxury', 'business'];
        const roomTypes = ['single', 'double', 'suite', 'deluxe'];

        for (let i = 1; i <= 100; i++) {
            const cat = roomCategories[Math.floor(Math.random() * roomCategories.length)];
            const rt = roomTypes[Math.floor(Math.random() * roomTypes.length)];
            const price = 100 + Math.floor(Math.random() * 900);
            
            const rRes = await fetch(`${BASE_URL}/rooms`, {
                method: 'POST',
                headers: authHeaders,
                body: JSON.stringify({
                    hotelId: hotelId,
                    roomNumber: `R-${100 + i}`,
                    type: rt,
                    category: cat,
                    pricePerNight: price,
                    capacity: cat === 'family' ? 4 : (cat === 'suite' ? 3 : 2),
                    description: `A beautiful ${cat} room with excellent views.`
                })
            });
            if (rRes.ok) {
                createdRooms.push(await rRes.json());
            }
        }
        console.log(`Created ${createdRooms.length} rooms.`);
    }

    // 5. Create 100 Services
    const createdServices = [];
    if (hotelId && token) {
        console.log("Generating 20 Services...");
        for (let i = 1; i <= 20; i++) {
            const sRes = await fetch(`${BASE_URL}/services`, {
                method: 'POST',
                headers: authHeaders,
                body: JSON.stringify({
                    hotelId: hotelId,
                    name: `Premium Service ${i}`,
                    price: 50 + Math.floor(Math.random() * 200),
                    description: "High quality premium service."
                })
            });
            if (sRes.ok) {
                createdServices.push(await sRes.json());
            }
        }
        console.log(`Created ${createdServices.length} services.`);
    }

    // 6. Create Random Bookings
    const createdBookings = [];
    if (createdUsers.length > 0 && createdRooms.length > 0 && token) {
        console.log("Generating up to 100 Random Bookings...");
        for (let i = 0; i < 100; i++) {
            const u = createdUsers[Math.floor(Math.random() * createdUsers.length)];
            const r = createdRooms[Math.floor(Math.random() * createdRooms.length)];
            
            const checkIn = new Date();
            checkIn.setDate(checkIn.getDate() + Math.floor(Math.random() * 30));
            const checkOut = new Date(checkIn);
            checkOut.setDate(checkOut.getDate() + 1 + Math.floor(Math.random() * 5));

            const bRes = await fetch(`${BASE_URL}/bookings`, {
                method: 'POST',
                headers: authHeaders,
                body: JSON.stringify({
                    userId: u.id || u.userId,
                    roomId: r.id,
                    checkInDate: checkIn.toISOString(),
                    checkOutDate: checkOut.toISOString(),
                    totalPrice: r.pricePerNight * ((checkOut - checkIn) / (1000 * 60 * 60 * 24))
                })
            });
            if (bRes.ok) {
                createdBookings.push(await bRes.json());
            }
        }
        console.log(`Created ${createdBookings.length} bookings.`);
    }

    console.log("DATA POPULATION FINISHED SUCCESSFULLY!");
}

seedViaAPI().catch(console.error);
