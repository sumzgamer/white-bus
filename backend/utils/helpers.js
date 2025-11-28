const crypto = require('crypto');

const generatePNR = () => {
  return 'BB' + Date.now().toString().slice(-8) + crypto.randomBytes(2).toString('hex').toUpperCase();
};

const generateToken = (user, JWT_SECRET) => {
  const jwt = require('jsonwebtoken');
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const calculateRefund = (booking, cancellationHours) => {
  const totalAmount = parseFloat(booking.finalAmount);
  
  if (cancellationHours >= 24) {
    return totalAmount * 0.9; // 90% refund
  } else if (cancellationHours >= 12) {
    return totalAmount * 0.75; // 75% refund
  } else if (cancellationHours >= 6) {
    return totalAmount * 0.50; // 50% refund
  } else if (cancellationHours >= 2) {
    return totalAmount * 0.25; // 25% refund
  }
  
  return 0; // No refund if less than 2 hours
};

const applyCoupon = (coupon, amount) => {
  if (coupon.discountType === 'percentage') {
    const discount = (amount * coupon.discountValue) / 100;
    return coupon.maxDiscount ? Math.min(discount, coupon.maxDiscount) : discount;
  } else {
    return Math.min(coupon.discountValue, amount);
  }
};

module.exports = {
  generatePNR,
  generateToken,
  calculateRefund,
  applyCoupon
};
