const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Booking = sequelize.define('Booking', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  pnr: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: true, // null for guest bookings
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  scheduleId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Schedules',
      key: 'id'
    }
  },
  passengerName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  passengerEmail: {
    type: DataTypes.STRING,
    allowNull: false
  },
  passengerPhone: {
    type: DataTypes.STRING,
    allowNull: false
  },
  boardingPoint: {
    type: DataTypes.STRING,
    allowNull: false
  },
  droppingPoint: {
    type: DataTypes.STRING,
    allowNull: false
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  discount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  finalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  couponCode: {
    type: DataTypes.STRING
  },
  paymentStatus: {
    type: DataTypes.ENUM('pending', 'completed', 'failed', 'refunded'),
    defaultValue: 'pending'
  },
  paymentMethod: {
    type: DataTypes.STRING
  },
  paymentId: {
    type: DataTypes.STRING
  },
  bookingStatus: {
    type: DataTypes.ENUM('confirmed', 'cancelled', 'completed'),
    defaultValue: 'confirmed'
  },
  cancellationReason: {
    type: DataTypes.TEXT
  },
  refundAmount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  }
}, {
  timestamps: true,
  tableName: 'bookings',
  freezeTableName: true
});

module.exports = Booking;
