const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Operator = sequelize.define('Operator', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  companyName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  gstNumber: {
    type: DataTypes.STRING,
    unique: true
  },
  address: {
    type: DataTypes.TEXT
  },
  contactEmail: {
    type: DataTypes.STRING
  },
  contactPhone: {
    type: DataTypes.STRING
  },
  commission: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 10.00 // 10% commission
  },
  isVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  timestamps: true,
  tableName: 'operators',
  freezeTableName: true
});

module.exports = Operator;
