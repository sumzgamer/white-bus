const express = require('express');
const router = express.Router();
const { Schedule, Seat, Booking, BookingSeat, Route, Bus, Operator, Coupon } = require('../models');
const { auth, optionalAuth } = require('../middleware/auth');
const { generatePNR, applyCoupon } = require('../utils/helpers');
const { Op } = require('sequelize');

// Get seats for a schedule
router.get('/seats/:scheduleId', async (req, res, next) => {
  try {
    const seats = await Seat.findAll({
      where: { scheduleId: req.params.scheduleId },
      order: [['row', 'ASC'], ['column', 'ASC']]
    });

    res.json(seats);
  } catch (error) {
    next(error);
  }
});

// Validate coupon
router.post('/validate-coupon', async (req, res, next) => {
  try {
    const { code, amount } = req.body;

    const coupon = await Coupon.findOne({
      where: {
        code: code.toUpperCase(),
        isActive: true,
        validFrom: { [Op.lte]: new Date() },
        validUntil: { [Op.gte]: new Date() }
      }
    });

    if (!coupon) {
      return res.status(404).json({ error: 'Invalid or expired coupon' });
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ error: 'Coupon usage limit reached' });
    }

    if (amount < coupon.minAmount) {
      return res.status(400).json({ 
        error: `Minimum amount of ₹${coupon.minAmount} required` 
      });
    }

    const discount = applyCoupon(coupon, amount);

    res.json({
      valid: true,
      discount,
      finalAmount: amount - discount,
      couponDetails: {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue
      }
    });
  } catch (error) {
    next(error);
  }
});

// Create booking
router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const {
      scheduleId,
      seatIds,
      passengerName,
      passengerEmail,
      passengerPhone,
      boardingPoint,
      droppingPoint,
      passengers,
      couponCode
    } = req.body;

    // Validate schedule
    const schedule = await Schedule.findByPk(scheduleId, {
      include: [
        {
          model: Route,
          as: 'route',
          include: [{ model: Bus, as: 'bus' }]
        }
      ]
    });

    if (!schedule) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    // Validate seats
    const seats = await Seat.findAll({
      where: {
        id: seatIds,
        scheduleId: scheduleId,
        status: 'available'
      }
    });

    if (seats.length !== seatIds.length) {
      return res.status(400).json({ error: 'Some seats are not available' });
    }

    // Calculate total amount
    let totalAmount = seats.reduce((sum, seat) => sum + parseFloat(seat.price), 0);
    let discount = 0;

    // Apply coupon if provided
    if (couponCode) {
      const coupon = await Coupon.findOne({
        where: {
          code: couponCode.toUpperCase(),
          isActive: true,
          validFrom: { [Op.lte]: new Date() },
          validUntil: { [Op.gte]: new Date() }
        }
      });

      if (coupon && totalAmount >= coupon.minAmount) {
        discount = applyCoupon(coupon, totalAmount);
        coupon.usedCount += 1;
        await coupon.save();
      }
    }

    const finalAmount = totalAmount - discount;

    // Create booking
    const pnr = generatePNR();
    const booking = await Booking.create({
      pnr,
      userId: req.user ? req.user.id : null,
      scheduleId,
      passengerName,
      passengerEmail,
      passengerPhone,
      boardingPoint,
      droppingPoint,
      totalAmount,
      discount,
      finalAmount,
      couponCode: couponCode || null,
      paymentStatus: 'pending',
      bookingStatus: 'confirmed'
    });

    // Create booking seats
    for (let i = 0; i < seats.length; i++) {
      await BookingSeat.create({
        bookingId: booking.id,
        seatId: seats[i].id,
        passengerName: passengers[i]?.name || passengerName,
        passengerAge: passengers[i]?.age,
        passengerGender: passengers[i]?.gender
      });

      // Update seat status
      seats[i].status = 'booked';
      await seats[i].save();
    }

    // Update available seats in schedule
    schedule.availableSeats -= seats.length;
    await schedule.save();

    res.status(201).json({
      message: 'Booking created successfully',
      booking: {
        id: booking.id,
        pnr: booking.pnr,
        totalAmount: booking.totalAmount,
        discount: booking.discount,
        finalAmount: booking.finalAmount,
        paymentStatus: booking.paymentStatus
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get booking by PNR
router.get('/pnr/:pnr', async (req, res, next) => {
  try {
    const booking = await Booking.findOne({
      where: { pnr: req.params.pnr },
      include: [
        {
          model: Schedule,
          as: 'schedule',
          include: [
            {
              model: Route,
              as: 'route',
              include: [
                {
                  model: Bus,
                  as: 'bus',
                  include: [{ model: Operator, as: 'operator' }]
                }
              ]
            }
          ]
        },
        {
          model: Seat,
          as: 'seats',
          through: { attributes: ['passengerName', 'passengerAge', 'passengerGender'] }
        }
      ]
    });

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    res.json(booking);
  } catch (error) {
    next(error);
  }
});

// Update payment status
router.patch('/:id/payment', async (req, res, next) => {
  try {
    const { paymentStatus, paymentMethod, paymentId } = req.body;

    const booking = await Booking.findByPk(req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    booking.paymentStatus = paymentStatus;
    booking.paymentMethod = paymentMethod;
    booking.paymentId = paymentId;
    await booking.save();

    res.json({
      message: 'Payment status updated',
      booking
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
