const sequelize = require('../config/database');
const User = require('./User');
const Operator = require('./Operator');
const Bus = require('./Bus');
const Route = require('./Route');
const Schedule = require('./Schedule');
const Seat = require('./Seat');
const Booking = require('./Booking');
const BookingSeat = require('./BookingSeat');
const Coupon = require('./Coupon');

// Define associations
User.hasOne(Operator, { foreignKey: 'userId', as: 'operator' });
Operator.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Operator.hasMany(Bus, { foreignKey: 'operatorId', as: 'buses' });
Bus.belongsTo(Operator, { foreignKey: 'operatorId', as: 'operator' });

Bus.hasMany(Route, { foreignKey: 'busId', as: 'routes' });
Route.belongsTo(Bus, { foreignKey: 'busId', as: 'bus' });

Route.hasMany(Schedule, { foreignKey: 'routeId', as: 'schedules' });
Schedule.belongsTo(Route, { foreignKey: 'routeId', as: 'route' });

Bus.hasMany(Schedule, { foreignKey: 'busId', as: 'schedules' });
Schedule.belongsTo(Bus, { foreignKey: 'busId', as: 'bus' });

Schedule.hasMany(Seat, { foreignKey: 'scheduleId', as: 'seats' });
Seat.belongsTo(Schedule, { foreignKey: 'scheduleId', as: 'schedule' });

Schedule.hasMany(Booking, { foreignKey: 'scheduleId', as: 'bookings' });
Booking.belongsTo(Schedule, { foreignKey: 'scheduleId', as: 'schedule' });

User.hasMany(Booking, { foreignKey: 'userId', as: 'bookings' });
Booking.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Booking.belongsToMany(Seat, { through: BookingSeat, foreignKey: 'bookingId', as: 'seats' });
Seat.belongsToMany(Booking, { through: BookingSeat, foreignKey: 'seatId', as: 'bookings' });

module.exports = {
  sequelize,
  User,
  Operator,
  Bus,
  Route,
  Schedule,
  Seat,
  Booking,
  BookingSeat,
  Coupon
};
