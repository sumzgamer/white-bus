import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { bookingService } from '../services';
import './Checkout.css';

const Checkout = () => {
  const { selectedBus, selectedSeats, passengerDetails, clearBooking } = useBooking();
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const totalAmount = selectedSeats.reduce((sum, seat) => sum + parseFloat(seat.price), 0);
  const finalAmount = totalAmount - discount;

  const handleApplyCoupon = async () => {
    try {
      const result = await bookingService.validateCoupon(couponCode, totalAmount);
      setDiscount(result.discount);
      setCouponApplied(true);
      alert(`Coupon applied! You saved ₹${result.discount}`);
    } catch (error) {
      alert(error.response?.data?.error || 'Invalid coupon');
    }
  };

  const handlePayment = async () => {
    setLoading(true);
    try {
      const bookingData = {
        scheduleId: selectedBus.scheduleId,
        seatIds: selectedSeats.map(s => s.id),
        ...passengerDetails,
        passengers: selectedSeats.map((seat, idx) => ({
          name: `${passengerDetails.passengerName} ${idx + 1}`,
          age: 25,
          gender: 'male'
        })),
        couponCode: couponApplied ? couponCode : null
      };

      const result = await bookingService.createBooking(bookingData);

      // Simulate payment completion
      await bookingService.updatePayment(result.booking.id, {
        paymentStatus: 'completed',
        paymentMethod: 'card',
        paymentId: `PAY_${Date.now()}`
      });

      clearBooking();
      navigate(`/booking-confirmation/${result.booking.pnr}`);
    } catch (error) {
      alert(error.response?.data?.error || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  if (!selectedBus || !selectedSeats.length) {
    navigate('/');
    return null;
  }

  return (
    <div className="checkout-container">
      <h2>Review Your Booking</h2>

      <div className="checkout-layout">
        <div className="booking-summary-section">
          <div className="summary-card">
            <h3>Journey Details</h3>
            <div className="detail-row">
              <span>Operator:</span>
              <strong>{selectedBus.operatorName}</strong>
            </div>
            <div className="detail-row">
              <span>Route:</span>
              <strong>{selectedBus.origin} → {selectedBus.destination}</strong>
            </div>
            <div className="detail-row">
              <span>Date:</span>
              <strong>{selectedBus.travelDate}</strong>
            </div>
            <div className="detail-row">
              <span>Departure:</span>
              <strong>{selectedBus.departureTime}</strong>
            </div>
            <div className="detail-row">
              <span>Boarding Point:</span>
              <strong>{passengerDetails.boardingPoint}</strong>
            </div>
            <div className="detail-row">
              <span>Dropping Point:</span>
              <strong>{passengerDetails.droppingPoint}</strong>
            </div>
          </div>

          <div className="summary-card">
            <h3>Passenger Details</h3>
            <div className="detail-row">
              <span>Name:</span>
              <strong>{passengerDetails.passengerName}</strong>
            </div>
            <div className="detail-row">
              <span>Email:</span>
              <strong>{passengerDetails.passengerEmail}</strong>
            </div>
            <div className="detail-row">
              <span>Phone:</span>
              <strong>{passengerDetails.passengerPhone}</strong>
            </div>
            <div className="detail-row">
              <span>Seats:</span>
              <strong>{selectedSeats.map(s => s.seatNumber).join(', ')}</strong>
            </div>
          </div>
        </div>

        <div className="payment-section">
          <div className="summary-card">
            <h3>Fare Details</h3>
            <div className="detail-row">
              <span>Base Fare ({selectedSeats.length} seats):</span>
              <span>₹{totalAmount.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="detail-row discount">
                <span>Discount:</span>
                <span>-₹{discount.toFixed(2)}</span>
              </div>
            )}
            <div className="detail-row total">
              <span>Total Amount:</span>
              <span>₹{finalAmount.toFixed(2)}</span>
            </div>
          </div>

          <div className="summary-card">
            <h3>Apply Coupon</h3>
            <div className="coupon-input">
              <input
                type="text"
                placeholder="Enter coupon code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                disabled={couponApplied}
              />
              <button 
                onClick={handleApplyCoupon}
                disabled={couponApplied || !couponCode}
                className="btn-apply-coupon"
              >
                {couponApplied ? 'Applied' : 'Apply'}
              </button>
            </div>
            <p className="coupon-hint">Try: WELCOME50 or SAVE10</p>
          </div>

          <div className="summary-card">
            <h3>Payment Method</h3>
            <div className="payment-methods">
              <div className="payment-option selected">
                <input type="radio" name="payment" checked readOnly />
                <label>💳 Credit/Debit Card</label>
              </div>
              <div className="payment-option">
                <input type="radio" name="payment" disabled />
                <label>🏦 UPI (Coming Soon)</label>
              </div>
              <div className="payment-option">
                <input type="radio" name="payment" disabled />
                <label>💰 Wallet (Coming Soon)</label>
              </div>
            </div>

            <button 
              className="btn-pay"
              onClick={handlePayment}
              disabled={loading}
            >
              {loading ? 'Processing...' : `Pay ₹${finalAmount.toFixed(2)}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
