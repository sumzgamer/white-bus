const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const BookingSeat = sequelize.define('BookingSeat', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  bookingId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Bookings',
      key: 'id'
    }
  },
  seatId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Seats',
      key: 'id'
    }
  },
  passengerName: {
    type: DataTypes.STRING
  },
  passengerAge: {
    type: DataTypes.INTEGER
  },
  passengerGender: {
    type: DataTypes.ENUM('male', 'female', 'other')
  }
}, {
  timestamps: true,
  tableName: 'bookingseats',
  freezeTableName: true
});

module.exports = BookingSeat;
