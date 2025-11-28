const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Bus = sequelize.define('Bus', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  operatorId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Operators',
      key: 'id'
    }
  },
  busNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  busType: {
    type: DataTypes.ENUM('AC', 'Non-AC', 'Sleeper', 'Semi-Sleeper', 'Seater'),
    allowNull: false
  },
  totalSeats: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  amenities: {
    type: DataTypes.JSON,
    defaultValue: {
      wifi: false,
      chargingPoint: false,
      waterBottle: false,
      blanket: false,
      tv: false,
      toilet: false
    }
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  timestamps: true,
  tableName: 'buses',
  freezeTableName: true
});

module.exports = Bus;
