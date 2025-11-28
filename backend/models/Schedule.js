const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Schedule = sequelize.define('Schedule', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  routeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Routes',
      key: 'id'
    }
  },
  busId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Buses',
      key: 'id'
    }
  },
  travelDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  availableSeats: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  fare: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('scheduled', 'running', 'completed', 'cancelled'),
    defaultValue: 'scheduled'
  }
}, {
  timestamps: true,
  tableName: 'schedules',
  freezeTableName: true,
  indexes: [
    {
      unique: true,
      fields: ['routeId', 'travelDate']
    }
  ]
});

module.exports = Schedule;
