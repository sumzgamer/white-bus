const express = require('express');
const router = express.Router();
const { User, Operator } = require('../models');
const { generateToken } = require('../utils/helpers');
const { JWT_SECRET } = require('../middleware/auth');

// Register
router.post('/register', async (req, res, next) => {
  try {
    const { email, password, firstName, lastName, phone, role } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const user = await User.create({
      email,
      password,
      firstName,
      lastName,
      phone,
      role: role || 'user'
    });

    const token = generateToken(user, JWT_SECRET);

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role
      },
      token
    });
  } catch (error) {
    next(error);
  }
});

// Login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(403).json({ error: 'Account is deactivated' });
    }

    const token = generateToken(user, JWT_SECRET);

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role
      },
      token
    });
  } catch (error) {
    next(error);
  }
});

// Register Operator
router.post('/register-operator', async (req, res, next) => {
  try {
    const { 
      email, password, firstName, lastName, phone,
      companyName, gstNumber, address, contactEmail, contactPhone 
    } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const user = await User.create({
      email,
      password,
      firstName,
      lastName,
      phone,
      role: 'operator'
    });

    const operator = await Operator.create({
      userId: user.id,
      companyName,
      gstNumber,
      address,
      contactEmail: contactEmail || email,
      contactPhone: contactPhone || phone
    });

    const token = generateToken(user, JWT_SECRET);

    res.status(201).json({
      message: 'Operator registered successfully',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role
      },
      operator: {
        id: operator.id,
        companyName: operator.companyName,
        isVerified: operator.isVerified
      },
      token
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
