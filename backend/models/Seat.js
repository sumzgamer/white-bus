const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Seat = sequelize.define('Seat', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  scheduleId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Schedules',
      key: 'id'
    }
  },
  seatNumber: {
    type: DataTypes.STRING,
    allowNull: false
  },
  seatType: {
    type: DataTypes.ENUM('lower', 'upper', 'window', 'aisle', 'standard'),
    defaultValue: 'standard'
  },
  status: {
    type: DataTypes.ENUM('available', 'booked', 'blocked', 'reserved'),
    defaultValue: 'available'
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  row: {
    type: DataTypes.INTEGER
  },
  column: {
    type: DataTypes.INTEGER
  }
}, {
  timestamps: true,
  tableName: 'seats',
  freezeTableName: true,
  indexes: [
    {
      unique: true,
      fields: ['scheduleId', 'seatNumber']
    }
  ]
});

module.exports = Seat;
