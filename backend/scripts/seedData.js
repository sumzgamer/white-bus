require('dotenv').config();
const { 
  User, Operator, Bus, Route, Schedule, Seat, Coupon, sequelize 
} = require('../models');

async function seedData() {
  try {
    await sequelize.authenticate();
    console.log('Database connected...');

    // Check if data already exists
    const existingUsers = await User.count();
    if (existingUsers > 0) {
      console.log('✓ Users already exist, skipping user creation...');
      console.log('Creating schedules and seats for existing routes...');
      await createSchedulesAndSeats();
      return;
    }

    // Create admin user
    const admin = await User.create({
      email: 'admin@blackbook.com',
      password: 'admin123',
      firstName: 'Admin',
      lastName: 'User',
      phone: '9999999999',
      role: 'admin'
    });
    console.log('Admin user created');

    // Create operator user
    const operatorUser = await User.create({
      email: 'operator@redbus.com',
      password: 'operator123',
      firstName: 'Red',
      lastName: 'Bus',
      phone: '8888888888',
      role: 'operator'
    });

    const operator = await Operator.create({
      userId: operatorUser.id,
      companyName: 'Red Bus Travels',
      gstNumber: 'GST123456789',
      address: 'Mumbai, Maharashtra',
      contactEmail: 'operator@redbus.com',
      contactPhone: '8888888888',
      isVerified: true
    });
    console.log('Operator created');

    // Create buses
    const bus1 = await Bus.create({
      operatorId: operator.id,
      busNumber: 'MH-01-AB-1234',
      busType: 'AC',
      totalSeats: 40,
      amenities: {
        wifi: true,
        chargingPoint: true,
        waterBottle: true,
        blanket: false,
        tv: false,
        toilet: true
      }
    });

    const bus2 = await Bus.create({
      operatorId: operator.id,
      busNumber: 'MH-01-CD-5678',
      busType: 'Sleeper',
      totalSeats: 36,
      amenities: {
        wifi: true,
        chargingPoint: true,
        waterBottle: true,
        blanket: true,
        tv: true,
        toilet: true
      }
    });
    console.log('Buses created');

    // Create routes
    const route1 = await Route.create({
      busId: bus1.id,
      origin: 'Mumbai',
      destination: 'Pune',
      departureTime: '08:00:00',
      arrivalTime: '11:30:00',
      duration: 210,
      baseFare: 500.00,
      boardingPoints: [
        { name: 'Dadar', time: '08:00', location: 'Dadar East' },
        { name: 'Bandra', time: '08:30', location: 'Bandra West' }
      ],
      droppingPoints: [
        { name: 'Shivaji Nagar', time: '11:00', location: 'Pune Station' },
        { name: 'Hinjewadi', time: '11:30', location: 'Hinjewadi IT Park' }
      ],
      daysOfOperation: [0, 1, 2, 3, 4, 5, 6]
    });

    const route2 = await Route.create({
      busId: bus2.id,
      origin: 'Mumbai',
      destination: 'Goa',
      departureTime: '22:00:00',
      arrivalTime: '08:00:00',
      duration: 600,
      baseFare: 1200.00,
      boardingPoints: [
        { name: 'Dadar', time: '22:00', location: 'Dadar East' },
        { name: 'Panvel', time: '23:00', location: 'Panvel Junction' }
      ],
      droppingPoints: [
        { name: 'Panjim', time: '07:30', location: 'Panjim Bus Stand' },
        { name: 'Calangute', time: '08:00', location: 'Calangute Beach' }
      ],
      daysOfOperation: [0, 1, 2, 3, 4, 5, 6]
    });

    const route3 = await Route.create({
      busId: bus1.id,
      origin: 'Delhi',
      destination: 'Jaipur',
      departureTime: '06:00:00',
      arrivalTime: '11:00:00',
      duration: 300,
      baseFare: 600.00,
      boardingPoints: [
        { name: 'Kashmere Gate', time: '06:00', location: 'ISBT Kashmere Gate' },
        { name: 'Dhaula Kuan', time: '06:30', location: 'Dhaula Kuan Metro' }
      ],
      droppingPoints: [
        { name: 'Sindhi Camp', time: '10:30', location: 'Sindhi Camp Bus Stand' },
        { name: 'Jaipur Station', time: '11:00', location: 'Railway Station' }
      ],
      daysOfOperation: [0, 1, 2, 3, 4, 5, 6]
    });
    console.log('Routes created');

    // Create schedules for next 7 days
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const travelDate = new Date(today);
      travelDate.setDate(today.getDate() + i);
      const dateString = travelDate.toISOString().split('T')[0];

      // Schedule for route 1
      const schedule1 = await Schedule.create({
        routeId: route1.id,
        travelDate: dateString,
        availableSeats: bus1.totalSeats,
        fare: 500.00
      });

      // Create seats for schedule 1
      for (let j = 1; j <= bus1.totalSeats; j++) {
        await Seat.create({
          scheduleId: schedule1.id,
          seatNumber: `${j}`,
          seatType: j <= 10 ? 'window' : 'standard',
          status: 'available',
          price: 500.00,
          row: Math.ceil(j / 4),
          column: ((j - 1) % 4) + 1
        });
      }

      // Schedule for route 2
      const schedule2 = await Schedule.create({
        routeId: route2.id,
        travelDate: dateString,
        availableSeats: bus2.totalSeats,
        fare: 1200.00
      });

      // Create seats for schedule 2
      for (let j = 1; j <= bus2.totalSeats; j++) {
        await Seat.create({
          scheduleId: schedule2.id,
          seatNumber: `S${j}`,
          seatType: j <= 18 ? 'lower' : 'upper',
          status: 'available',
          price: 1200.00,
          row: Math.ceil(j / 3),
          column: ((j - 1) % 3) + 1
        });
      }

      // Schedule for route 3
      const schedule3 = await Schedule.create({
        routeId: route3.id,
        travelDate: dateString,
        availableSeats: bus1.totalSeats,
        fare: 600.00
      });

      // Create seats for schedule 3
      for (let j = 1; j <= bus1.totalSeats; j++) {
        await Seat.create({
          scheduleId: schedule3.id,
          seatNumber: `${j}`,
          seatType: 'standard',
          status: 'available',
          price: 600.00,
          row: Math.ceil(j / 4),
          column: ((j - 1) % 4) + 1
        });
      }
    }
    console.log('Schedules and seats created for next 7 days');

    // Create coupons
    await Coupon.create({
      code: 'WELCOME50',
      description: 'Welcome offer - Get 50 rupees off',
      discountType: 'fixed',
      discountValue: 50.00,
      minAmount: 300.00,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      usageLimit: 100
    });

    await Coupon.create({
      code: 'SAVE10',
      description: 'Save 10% on your booking',
      discountType: 'percentage',
      discountValue: 10.00,
      minAmount: 500.00,
      maxDiscount: 100.00,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      usageLimit: 500
    });
    console.log('Coupons created');

    console.log('\n=== Seed Data Summary ===');
    console.log('Admin: admin@blackbook.com / admin123');
    console.log('Operator: operator@redbus.com / operator123');
    console.log('Buses: 2');
    console.log('Routes: 3');
    console.log('Schedules: 21 (7 days × 3 routes)');
    console.log('Coupons: WELCOME50, SAVE10');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

// Function to create schedules and seats for existing routes
async function createSchedulesAndSeats() {
  try {
    // Get all active routes
    const routes = await Route.findAll({ where: { isActive: true } });
    console.log(`Found ${routes.length} routes to create schedules for...`);

    let totalSchedules = 0;
    let totalSeats = 0;

    // Create schedules for next 7 days for each route
    let routeIndex = 0;
    for (const route of routes) {
      routeIndex++;
      const bus = await Bus.findByPk(route.busId);
      console.log(`Processing route ${routeIndex}/${routes.length}: ${route.origin} → ${route.destination}`);
      
      for (let day = 0; day < 180; day++) {
        const travelDate = new Date();
        travelDate.setDate(travelDate.getDate() + day);
        travelDate.setHours(0, 0, 0, 0);

        // Check if schedule already exists
        const existing = await Schedule.findOne({
          where: { routeId: route.id, travelDate }
        });

        if (existing) continue;

        // Create schedule
        const schedule = await Schedule.create({
          routeId: route.id,
          travelDate,
          availableSeats: bus.totalSeats,
          fare: route.baseFare,
          status: 'scheduled'
        });
        totalSchedules++;

        // Create seats in bulk
        const seatsToCreate = [];
        for (let i = 1; i <= bus.totalSeats; i++) {
          const seatNumber = `${Math.ceil(i / 4)}${String.fromCharCode(65 + ((i - 1) % 4))}`;
          const seatType = (i % 4 === 1 || i % 4 === 0) ? 'window' : 'aisle';

          seatsToCreate.push({
            scheduleId: schedule.id,
            seatNumber,
            seatType,
            status: 'available',
            price: route.baseFare,
            row: Math.ceil(i / 4),
            column: ((i - 1) % 4) + 1
          });
        }
        await Seat.bulkCreate(seatsToCreate);
        totalSeats += seatsToCreate.length;

        if (totalSchedules % 10 === 0) {
          console.log(`Created ${totalSchedules} schedules so far...`);
        }
      }
    }

    console.log('\n✅ Schedule and Seat Creation Complete!');
    console.log(`Total Schedules Created: ${totalSchedules}`);
    console.log(`Total Seats Created: ${totalSeats}`);
    process.exit(0);
  } catch (error) {
    console.error('Error creating schedules:', error);
    process.exit(1);
  }
}

seedData();
