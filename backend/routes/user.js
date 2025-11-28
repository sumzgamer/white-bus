const express = require('express');
const router = express.Router();
const { Booking, Schedule, Route, Bus, Operator, Seat } = require('../models');
const { User } = require('../models');
const { auth } = require('../middleware/auth');

// Get user bookings
router.get('/bookings', auth, async (req, res, next) => {
  try {
    const bookings = await Booking.findAll({
      where: { userId: req.user.id },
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

// Get user profile
router.get('/profile', auth, async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    res.json(user);
  } catch (error) {
    next(error);
  }
});

// Update user profile
router.patch('/profile', auth, async (req, res, next) => {
  try {
    const { firstName, lastName, phone } = req.body;

    const user = await User.findByPk(req.user.id);
    
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (phone) user.phone = phone;

    await user.save();

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
