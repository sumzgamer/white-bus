const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Route = sequelize.define('Route', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  busId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Buses',
      key: 'id'
    }
  },
  origin: {
    type: DataTypes.STRING,
    allowNull: false
  },
  destination: {
    type: DataTypes.STRING,
    allowNull: false
  },
  departureTime: {
    type: DataTypes.TIME,
    allowNull: false
  },
  arrivalTime: {
    type: DataTypes.TIME,
    allowNull: false
  },
  duration: {
    type: DataTypes.INTEGER, // in minutes
    allowNull: false
  },
  baseFare: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  boardingPoints: {
    type: DataTypes.JSON,
    defaultValue: []
    // [{name: "Point A", time: "10:00", location: "Address"}]
  },
  droppingPoints: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  daysOfOperation: {
    type: DataTypes.JSON,
    defaultValue: [0, 1, 2, 3, 4, 5, 6] // 0=Sunday, 6=Saturday
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  timestamps: true,
  tableName: 'routes',
  freezeTableName: true
});

module.exports = Route;
