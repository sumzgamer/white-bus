const express = require('express');
const router = express.Router();
const { Route, Schedule, Bus, Operator, Seat } = require('../models');
const { Op } = require('sequelize');

// Search routes
router.get('/', async (req, res, next) => {
  try {
    const { 
      origin, 
      destination, 
      date,
      busType,
      minPrice,
      maxPrice,
      departureStart,
      departureEnd,
      amenities
    } = req.query;

    if (!origin || !destination || !date) {
      return res.status(400).json({ error: 'Origin, destination, and date are required' });
    }

    // Build where clause for routes
    const routeWhere = {
      origin: { [Op.like]: `%${origin}%` },
      destination: { [Op.like]: `%${destination}%` },
      isActive: true
    };

    // Add time filters
    if (departureStart && departureEnd) {
      routeWhere.departureTime = {
        [Op.between]: [departureStart, departureEnd]
      };
    }

    // Build where clause for bus
    const busWhere = { isActive: true };
    if (busType) {
      busWhere.busType = busType;
    }

    // Find routes with schedules for the given date
    const routes = await Route.findAll({
      where: routeWhere,
      include: [
        {
          model: Bus,
          as: 'bus',
          where: busWhere,
          include: [
            {
              model: Operator,
              as: 'operator',
              attributes: ['id', 'companyName']
            }
          ]
        },
        {
          model: Schedule,
          as: 'schedules',
          where: {
            travelDate: date,
            status: 'scheduled'
          },
          include: [
            {
              model: Seat,
              as: 'seats',
              attributes: ['id', 'status']
            }
          ]
        }
      ]
    });

    // Filter and format results
    let results = routes.map(route => {
      const schedule = route.schedules[0];
      const availableSeatsCount = schedule.seats.filter(s => s.status === 'available').length;
      
      return {
        scheduleId: schedule.id,
        routeId: route.id,
        busId: route.bus.id,
        operatorName: route.bus.operator.companyName,
        busNumber: route.bus.busNumber,
        busType: route.bus.busType,
        amenities: route.bus.amenities,
        origin: route.origin,
        destination: route.destination,
        departureTime: route.departureTime,
        arrivalTime: route.arrivalTime,
        duration: route.duration,
        fare: parseFloat(schedule.fare),
        availableSeats: availableSeatsCount,
        totalSeats: route.bus.totalSeats,
        boardingPoints: route.boardingPoints,
        droppingPoints: route.droppingPoints,
        travelDate: schedule.travelDate
      };
    });

    // Apply filters
    if (minPrice || maxPrice) {
      results = results.filter(r => {
        if (minPrice && r.fare < parseFloat(minPrice)) return false;
        if (maxPrice && r.fare > parseFloat(maxPrice)) return false;
        return true;
      });
    }

    if (amenities) {
      const requiredAmenities = amenities.split(',');
      results = results.filter(r => {
        return requiredAmenities.every(amenity => r.amenities[amenity] === true);
      });
    }

    // Sort by fare
    results.sort((a, b) => a.fare - b.fare);

    res.json({
      count: results.length,
      results
    });
  } catch (error) {
    next(error);
  }
});

// Get route details
router.get('/:id', async (req, res, next) => {
  try {
    const route = await Route.findByPk(req.params.id, {
      include: [
        {
          model: Bus,
          as: 'bus',
          include: [
            {
              model: Operator,
              as: 'operator'
            }
          ]
        }
      ]
    });

    if (!route) {
      return res.status(404).json({ error: 'Route not found' });
    }

    res.json(route);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
