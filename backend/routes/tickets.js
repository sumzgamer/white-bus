const express = require('express');
const router = express.Router();
const { Booking, BookingSeat, Seat, Schedule, Route } = require('../models');
const { auth } = require('../middleware/auth');
const { calculateRefund } = require('../utils/helpers');

// Cancel booking
router.post('/:pnr/cancel', async (req, res, next) => {
  try {
    const { pnr } = req.params;
    const { reason } = req.body;

    const booking = await Booking.findOne({
      where: { pnr },
      include: [
        {
          model: Schedule,
          as: 'schedule',
          include: [{ model: Route, as: 'route' }]
        }
      ]
    });

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    if (booking.bookingStatus === 'cancelled') {
      return res.status(400).json({ error: 'Booking already cancelled' });
    }

    // Calculate hours until departure
    const schedule = booking.schedule;
    const route = schedule.route;
    const departureDateTime = new Date(`${schedule.travelDate} ${route.departureTime}`);
    const now = new Date();
    const hoursUntilDeparture = (departureDateTime - now) / (1000 * 60 * 60);

    if (hoursUntilDeparture < 0) {
      return res.status(400).json({ error: 'Cannot cancel past bookings' });
    }

    // Calculate refund
    const refundAmount = calculateRefund(booking, hoursUntilDeparture);

    // Update booking
    booking.bookingStatus = 'cancelled';
    booking.cancellationReason = reason;
    booking.refundAmount = refundAmount;
    booking.paymentStatus = refundAmount > 0 ? 'refunded' : booking.paymentStatus;
    await booking.save();

    // Release seats
    const bookingSeats = await BookingSeat.findAll({
      where: { bookingId: booking.id }
    });

    for (const bs of bookingSeats) {
      const seat = await Seat.findByPk(bs.seatId);
      seat.status = 'available';
      await seat.save();
    }

    // Update schedule
    schedule.availableSeats += bookingSeats.length;
    await schedule.save();

    res.json({
      message: 'Booking cancelled successfully',
      refundAmount,
      refundPercentage: (refundAmount / parseFloat(booking.finalAmount)) * 100
    });
  } catch (error) {
    next(error);
  }
});

// Modify booking (reschedule)
router.post('/:pnr/modify', async (req, res, next) => {
  try {
    const { pnr } = req.params;
    const { newScheduleId, newSeatIds } = req.body;

    const booking = await Booking.findOne({
      where: { pnr },
      include: [{ model: Schedule, as: 'schedule' }]
    });

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    if (booking.bookingStatus === 'cancelled') {
      return res.status(400).json({ error: 'Cannot modify cancelled booking' });
    }

    // Validate new schedule
    const newSchedule = await Schedule.findByPk(newScheduleId);
    if (!newSchedule) {
      return res.status(404).json({ error: 'New schedule not found' });
    }

    // Validate new seats
    const newSeats = await Seat.findAll({
      where: {
        id: newSeatIds,
        scheduleId: newScheduleId,
        status: 'available'
      }
    });

    if (newSeats.length !== newSeatIds.length) {
      return res.status(400).json({ error: 'Some seats are not available' });
    }

    // Release old seats
    const oldBookingSeats = await BookingSeat.findAll({
      where: { bookingId: booking.id }
    });

    for (const bs of oldBookingSeats) {
      const seat = await Seat.findByPk(bs.seatId);
      seat.status = 'available';
      await seat.save();
      await bs.destroy();
    }

    // Update old schedule
    const oldSchedule = booking.schedule;
    oldSchedule.availableSeats += oldBookingSeats.length;
    await oldSchedule.save();

    // Book new seats
    for (const seat of newSeats) {
      await BookingSeat.create({
        bookingId: booking.id,
        seatId: seat.id
      });
      seat.status = 'booked';
      await seat.save();
    }

    // Update new schedule
    newSchedule.availableSeats -= newSeats.length;
    await newSchedule.save();

    // Update booking
    const newTotalAmount = newSeats.reduce((sum, seat) => sum + parseFloat(seat.price), 0);
    booking.scheduleId = newScheduleId;
    booking.totalAmount = newTotalAmount;
    booking.finalAmount = newTotalAmount;
    await booking.save();

    res.json({
      message: 'Booking modified successfully',
      booking
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
