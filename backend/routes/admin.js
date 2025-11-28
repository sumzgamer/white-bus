const express = require('express');
const router = express.Router();
const { Route, Bus, Schedule, Seat, Operator, Booking, Coupon, sequelize } = require('../models');
const { auth, authorize } = require('../middleware/auth');
const { Op } = require('sequelize');

// ========== BUS MANAGEMENT ==========

// Create bus
router.post('/buses', auth, authorize('operator', 'admin'), async (req, res, next) => {
  try {
    const { busNumber, busType, totalSeats, amenities } = req.body;

    let operatorId;
    if (req.user.role === 'operator') {
      const operator = await Operator.findOne({ where: { userId: req.user.id } });
      if (!operator) {
        return res.status(404).json({ error: 'Operator profile not found' });
      }
      operatorId = operator.id;
    } else {
      // Admin creating bus - use provided operatorId or create/get default operator
      if (req.body.operatorId) {
        operatorId = req.body.operatorId;
      } else {
        // Get or create a default operator for admin-created buses
        let defaultOperator = await Operator.findOne({ where: { companyName: 'Default Operator' } });
        if (!defaultOperator) {
          defaultOperator = await Operator.create({
            userId: req.user.id,
            companyName: 'Default Operator',
            contactNumber: '0000000000',
            licenseNumber: 'DEFAULT001',
            isVerified: true
          });
        }
        operatorId = defaultOperator.id;
      }
    }

    const bus = await Bus.create({
      operatorId,
      busNumber,
      busType,
      totalSeats,
      amenities
    });

    res.status(201).json({
      message: 'Bus created successfully',
      bus
    });
  } catch (error) {
    next(error);
  }
});

// Get operator buses
router.get('/buses', auth, authorize('operator', 'admin'), async (req, res, next) => {
  try {
    let whereClause = {};
    
    if (req.user.role === 'operator') {
      const operator = await Operator.findOne({ where: { userId: req.user.id } });
      whereClause.operatorId = operator.id;
    }

    const buses = await Bus.findAll({
      where: whereClause,
      include: [{ model: Operator, as: 'operator' }]
    });

    res.json(buses);
  } catch (error) {
    next(error);
  }
});

// Update bus
router.patch('/buses/:id', auth, authorize('operator', 'admin'), async (req, res, next) => {
  try {
    const bus = await Bus.findByPk(req.params.id);
    
    if (!bus) {
      return res.status(404).json({ error: 'Bus not found' });
    }

    const { busType, amenities, isActive } = req.body;
    
    if (busType) bus.busType = busType;
    if (amenities) bus.amenities = amenities;
    if (isActive !== undefined) bus.isActive = isActive;

    await bus.save();

    res.json({
      message: 'Bus updated successfully',
      bus
    });
  } catch (error) {
    next(error);
  }
});

// ========== ROUTE MANAGEMENT ==========

// Create route
router.post('/routes', auth, authorize('operator', 'admin'), async (req, res, next) => {
  try {
    const {
      busId,
      origin,
      destination,
      departureTime,
      arrivalTime,
      duration,
      baseFare,
      boardingPoints,
      droppingPoints,
      daysOfOperation
    } = req.body;

    const route = await Route.create({
      busId,
      origin,
      destination,
      departureTime,
      arrivalTime,
      duration,
      baseFare,
      boardingPoints,
      droppingPoints,
      daysOfOperation
    });

    res.status(201).json({
      message: 'Route created successfully',
      route
    });
  } catch (error) {
    next(error);
  }
});

// Get routes
router.get('/routes', auth, authorize('operator', 'admin'), async (req, res, next) => {
  try {
    const routes = await Route.findAll({
      include: [
        {
          model: Bus,
          as: 'bus',
          include: [{ model: Operator, as: 'operator' }]
        }
      ]
    });

    res.json(routes);
  } catch (error) {
    next(error);
  }
});

// Update route
router.patch('/routes/:id', auth, authorize('operator', 'admin'), async (req, res, next) => {
  try {
    const route = await Route.findByPk(req.params.id);
    
    if (!route) {
      return res.status(404).json({ error: 'Route not found' });
    }

    const allowedUpdates = [
      'departureTime', 'arrivalTime', 'duration', 'baseFare',
      'boardingPoints', 'droppingPoints', 'daysOfOperation', 'isActive'
    ];

    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        route[field] = req.body[field];
      }
    });

    await route.save();

    res.json({
      message: 'Route updated successfully',
      route
    });
  } catch (error) {
    next(error);
  }
});

// ========== SCHEDULE MANAGEMENT ==========

// Create schedule
router.post('/schedules', auth, authorize('operator', 'admin'), async (req, res, next) => {
  try {
    const { routeId, travelDate, fare } = req.body;

    const route = await Route.findByPk(routeId, {
      include: [{ model: Bus, as: 'bus' }]
    });

    if (!route) {
      return res.status(404).json({ error: 'Route not found' });
    }

    // Check if schedule already exists
    const existing = await Schedule.findOne({
      where: { routeId, travelDate }
    });

    if (existing) {
      return res.status(400).json({ error: 'Schedule already exists for this date' });
    }

    const schedule = await Schedule.create({
      routeId,
      travelDate,
      availableSeats: route.bus.totalSeats,
      fare: fare || route.baseFare
    });

    // Create seats for this schedule
    const seats = [];
    for (let i = 1; i <= route.bus.totalSeats; i++) {
      const row = Math.ceil(i / 4);
      const column = ((i - 1) % 4) + 1;
      
      seats.push({
        scheduleId: schedule.id,
        seatNumber: `${i}`,
        seatType: 'standard',
        status: 'available',
        price: fare || route.baseFare,
        row,
        column
      });
    }

    await Seat.bulkCreate(seats);

    res.status(201).json({
      message: 'Schedule created successfully',
      schedule
    });
  } catch (error) {
    next(error);
  }
});

// Get schedules
router.get('/schedules', auth, authorize('operator', 'admin'), async (req, res, next) => {
  try {
    const { startDate, endDate, limit, offset, search, date, routeId, status } = req.query;
    
    const whereClause = {};
    
    // Date range filter
    if (startDate && endDate) {
      whereClause.travelDate = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    } else if (date) {
      // Single date filter
      whereClause.travelDate = date;
    }
    
    // Status filter
    if (status) {
      const statusList = status.split(',').map(s => s.trim());
      whereClause.status = { [Op.in]: statusList };
    }
    
    // Route filter
    const routeWhere = {};
    if (routeId) {
      routeWhere.id = routeId;
    }
    
    // Build the query
    let schedules;
    
    if (search) {
      // When searching, we need to search across Bus (via Route) OR Route itself
      // We'll do this by using $nested.column$ syntax
      const searchWhere = {
        [Op.or]: [
          { '$route.bus.busNumber$': { [Op.like]: `%${search}%` } },
          { '$route.origin$': { [Op.like]: `%${search}%` } },
          { '$route.destination$': { [Op.like]: `%${search}%` } }
        ]
      };
      
      schedules = await Schedule.findAll({
        where: { ...whereClause, ...searchWhere },
        include: [
          {
            model: Route,
            as: 'route',
            attributes: ['id', 'origin', 'destination', 'duration', 'baseFare', 'departureTime', 'arrivalTime'],
            where: routeId ? { id: routeId } : undefined,
            required: false,
            include: [
              {
                model: Bus,
                as: 'bus',
                attributes: ['id', 'busNumber', 'busType', 'totalSeats', 'amenities'],
                required: false
              }
            ]
          }
        ],
        order: [['travelDate', 'DESC']],
        limit: limit ? parseInt(limit) : 20,
        offset: offset ? parseInt(offset) : 0
      });
    } else {
      // No search - simple query
      schedules = await Schedule.findAll({
        where: whereClause,
        include: [
          {
            model: Route,
            as: 'route',
            attributes: ['id', 'origin', 'destination', 'duration', 'baseFare', 'departureTime', 'arrivalTime'],
            where: routeId ? { id: routeId } : undefined,
            required: routeId ? true : false,
            include: [
              {
                model: Bus,
                as: 'bus',
                attributes: ['id', 'busNumber', 'busType', 'totalSeats', 'amenities'],
                required: false
              }
            ]
          }
        ],
        order: [['travelDate', 'DESC']],
        limit: limit ? parseInt(limit) : 20,
        offset: offset ? parseInt(offset) : 0
      });
    }

    res.json(schedules);
  } catch (error) {
    next(error);
  }
});

// Update schedule status
router.patch('/schedules/:id', auth, authorize('operator', 'admin'), async (req, res, next) => {
  try {
    const schedule = await Schedule.findByPk(req.params.id);
    
    if (!schedule) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    const { status } = req.body;
    
    if (status) {
      schedule.status = status;
      await schedule.save();
    }

    res.json({
      message: 'Schedule updated successfully',
      schedule
    });
  } catch (error) {
    next(error);
  }
});

// ========== BOOKING MANAGEMENT ==========

// Get all bookings for operator
router.get('/bookings', auth, authorize('operator', 'admin'), async (req, res, next) => {
  try {
    const { status, startDate, endDate } = req.query;

    const whereClause = {};
    if (status) whereClause.bookingStatus = status;

    const bookings = await Booking.findAll({
      where: whereClause,
      include: [
        {
          model: Schedule,
          as: 'schedule',
          include: [
            {
              model: Route,
              as: 'route',
              include: [{ model: Bus, as: 'bus' }]
            }
          ],
          where: startDate && endDate ? {
            travelDate: { [Op.between]: [startDate, endDate] }
          } : {}
        },
        {
          model: Seat,
          as: 'seats'
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(bookings);
  } catch (error) {
    next(error);
  }
});

// Get passenger manifest
router.get('/manifest/:scheduleId', auth, authorize('operator', 'admin'), async (req, res, next) => {
  try {
    // Get the schedule with route and bus details
    const schedule = await Schedule.findByPk(req.params.scheduleId, {
      include: [
        {
          model: Route,
          as: 'route',
          attributes: ['id', 'origin', 'destination', 'departureTime', 'arrivalTime', 'duration'],
          include: [
            {
              model: Bus,
              as: 'bus',
              attributes: ['id', 'busNumber', 'busType', 'totalSeats']
            }
          ]
        }
      ]
    });

    if (!schedule) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    // Get all bookings for this schedule
    const bookings = await Booking.findAll({
      where: {
        scheduleId: req.params.scheduleId,
        bookingStatus: 'confirmed',
        paymentStatus: 'completed'
      },
      include: [
        {
          model: Seat,
          as: 'seats',
          through: { attributes: ['passengerName', 'passengerAge', 'passengerGender'] }
        }
      ]
    });

    // Transform bookings into passenger list with seat details
    const passengers = [];
    bookings.forEach(booking => {
      booking.seats.forEach(seat => {
        passengers.push({
          seatNumber: seat.seatNumber,
          passengerName: seat.BookingSeat?.passengerName || booking.passengerName,
          age: seat.BookingSeat?.passengerAge || 'N/A',
          gender: seat.BookingSeat?.passengerGender || 'N/A',
          contactNumber: booking.passengerPhone,
          boardingPoint: booking.boardingPoint,
          droppingPoint: booking.droppingPoint,
          bookingStatus: booking.bookingStatus,
          pnr: booking.pnr
        });
      });
    });

    res.json({
      schedule,
      passengers,
      availableSeats: schedule.availableSeats,
      totalPassengers: passengers.length
    });
  } catch (error) {
    next(error);
  }
});

// ========== COUPON MANAGEMENT ==========

// Create coupon
router.post('/coupons', auth, authorize('admin'), async (req, res, next) => {
  try {
    const {
      code,
      description,
      discountType,
      discountValue,
      minAmount,
      maxDiscount,
      validFrom,
      validUntil,
      usageLimit
    } = req.body;

    const coupon = await Coupon.create({
      code: code.toUpperCase(),
      description,
      discountType,
      discountValue,
      minAmount,
      maxDiscount,
      validFrom,
      validUntil,
      usageLimit
    });

    res.status(201).json({
      message: 'Coupon created successfully',
      coupon
    });
  } catch (error) {
    next(error);
  }
});

// Get all coupons
router.get('/coupons', auth, authorize('admin'), async (req, res, next) => {
  try {
    const coupons = await Coupon.findAll({
      order: [['createdAt', 'DESC']]
    });

    res.json(coupons);
  } catch (error) {
    next(error);
  }
});

// ========== REPORTS & ANALYTICS ==========

// Sales report
router.get('/reports/sales', auth, authorize('operator', 'admin'), async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const whereClause = {
      paymentStatus: 'completed',
      createdAt: {
        [Op.between]: [
          startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          endDate || new Date()
        ]
      }
    };

    const bookings = await Booking.findAll({
      where: whereClause,
      attributes: [
        [sequelize.fn('DATE', sequelize.col('createdAt')), 'date'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'totalBookings'],
        [sequelize.fn('SUM', sequelize.col('finalAmount')), 'totalRevenue']
      ],
      group: [sequelize.fn('DATE', sequelize.col('createdAt'))],
      order: [[sequelize.fn('DATE', sequelize.col('createdAt')), 'ASC']]
    });

    res.json(bookings);
  } catch (error) {
    next(error);
  }
});

// Performance metrics
router.get('/reports/metrics', auth, authorize('operator', 'admin'), async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = {
      [Op.between]: [
        startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        endDate || new Date()
      ]
    };

    // Total bookings
    const totalBookings = await Booking.count({
      where: { createdAt: dateFilter }
    });

    // Total revenue
    const revenue = await Booking.sum('finalAmount', {
      where: {
        createdAt: dateFilter,
        paymentStatus: 'completed'
      }
    });

    // Cancellation rate
    const cancelledBookings = await Booking.count({
      where: {
        createdAt: dateFilter,
        bookingStatus: 'cancelled'
      }
    });

    // Popular routes
    const popularRoutes = await Booking.findAll({
      where: { createdAt: dateFilter },
      attributes: [
        [sequelize.fn('COUNT', sequelize.col('Booking.id')), 'bookingCount']
      ],
      include: [
        {
          model: Schedule,
          as: 'schedule',
          attributes: [],
          include: [
            {
              model: Route,
              as: 'route',
              attributes: ['origin', 'destination']
            }
          ]
        }
      ],
      group: ['schedule.routeId'],
      order: [[sequelize.fn('COUNT', sequelize.col('Booking.id')), 'DESC']],
      limit: 10
    });

    res.json({
      totalBookings,
      totalRevenue: revenue || 0,
      cancellationRate: totalBookings > 0 ? (cancelledBookings / totalBookings * 100).toFixed(2) : 0,
      popularRoutes
    });
  } catch (error) {
    next(error);
  }
});

// ========== STATS/OVERVIEW ==========
router.get('/stats', auth, authorize('operator', 'admin'), async (req, res, next) => {
  try {
    let operatorId = null;
    if (req.user.role === 'operator') {
      const operator = await Operator.findOne({ where: { userId: req.user.id } });
      operatorId = operator?.id;
    }

    const busWhere = operatorId ? { operatorId, isActive: true } : { isActive: true };
    
    const totalBuses = await Bus.count({ where: busWhere });
    
    const totalRoutes = operatorId 
      ? await Route.count({
          include: [{ model: Bus, as: 'bus', where: { operatorId } }]
        })
      : await Route.count({ where: { isActive: true } });

    const totalSchedules = operatorId
      ? await Schedule.count({
          include: [{
            model: Route,
            as: 'route',
            include: [{ model: Bus, as: 'bus', where: { operatorId } }]
          }]
        })
      : await Schedule.count();

    const bookingWhere = {};
    const totalBookings = await Booking.count({ where: bookingWhere });

    const revenue = await Booking.sum('finalAmount', {
      where: { ...bookingWhere, paymentStatus: 'completed' }
    });

    res.json({
      totalBuses,
      totalRoutes,
      totalSchedules,
      totalBookings,
      totalRevenue: revenue || 0
    });
  } catch (error) {
    next(error);
  }
});

// ========== DELETE OPERATIONS ==========

// Delete bus
router.delete('/buses/:id', auth, authorize('operator', 'admin'), async (req, res, next) => {
  try {
    const bus = await Bus.findByPk(req.params.id);
    
    if (!bus) {
      return res.status(404).json({ error: 'Bus not found' });
    }

    // Check if bus has active schedules
    const activeRoutes = await Route.count({
      where: { busId: bus.id, isActive: true }
    });

    if (activeRoutes > 0) {
      return res.status(400).json({ error: 'Cannot delete bus with active routes. Deactivate routes first.' });
    }

    await bus.destroy();

    res.json({ message: 'Bus deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Delete route
router.delete('/routes/:id', auth, authorize('operator', 'admin'), async (req, res, next) => {
  try {
    const route = await Route.findByPk(req.params.id);
    
    if (!route) {
      return res.status(404).json({ error: 'Route not found' });
    }

    // Check if route has future schedules
    const futureSchedules = await Schedule.count({
      where: {
        routeId: route.id,
        travelDate: { [Op.gte]: new Date() },
        status: { [Op.ne]: 'cancelled' }
      }
    });

    if (futureSchedules > 0) {
      return res.status(400).json({ error: 'Cannot delete route with future schedules. Cancel schedules first.' });
    }

    await route.destroy();

    res.json({ message: 'Route deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Delete coupon
router.delete('/coupons/:id', auth, authorize('admin'), async (req, res, next) => {
  try {
    const coupon = await Coupon.findByPk(req.params.id);
    
    if (!coupon) {
      return res.status(404).json({ error: 'Coupon not found' });
    }

    await coupon.destroy();

    res.json({ message: 'Coupon deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
