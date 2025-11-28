import React, { useState, useEffect } from 'react';
import { userService, ticketService } from '../services';
import { useAuth } from '../context/AuthContext';
import './MyBookings.css';

const MyBookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchBookings();
    }
  }, [user]);

  const fetchBookings = async () => {
    try {
      const data = await userService.getBookings();
      setBookings(data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (pnr) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;

    const reason = prompt('Please enter cancellation reason:');
    if (!reason) return;

    try {
      await ticketService.cancelBooking(pnr, reason);
      alert('Booking cancelled successfully');
      fetchBookings();
    } catch (error) {
      alert(error.response?.data?.error || 'Cancellation failed');
    }
  };

  if (loading) return <div className="loading">Loading your bookings...</div>;

  return (
    <div className="my-bookings-container">
      <h1>My Bookings</h1>

      {bookings.length === 0 ? (
        <div className="no-bookings">
          <p>You haven't made any bookings yet</p>
          <a href="/" className="btn-primary">Book Now</a>
        </div>
      ) : (
        <div className="bookings-list">
          {bookings.map(booking => {
            const route = booking.schedule?.route;
            const bus = route?.bus;
            
            return (
              <div key={booking.id} className="booking-card">
                <div className="booking-header">
                  <div>
                    <h3>{bus?.operator?.companyName || 'N/A'}</h3>
                    <p className="pnr">PNR: {booking.pnr}</p>
                  </div>
                  <span className={`status-badge ${booking.bookingStatus}`}>
                    {booking.bookingStatus}
                  </span>
                </div>

                <div className="booking-details">
                  <div className="detail-group">
                    <label>Route</label>
                    <value>{route?.origin} → {route?.destination}</value>
                  </div>
                  <div className="detail-group">
                    <label>Date</label>
                    <value>{booking.schedule?.travelDate}</value>
                  </div>
                  <div className="detail-group">
                    <label>Seats</label>
                    <value>{booking.seats?.map(s => s.seatNumber).join(', ')}</value>
                  </div>
                  <div className="detail-group">
                    <label>Amount</label>
                    <value>₹{parseFloat(booking.finalAmount).toFixed(2)}</value>
                  </div>
                </div>

                <div className="booking-actions">
                  <a href={`/booking-confirmation/${booking.pnr}`} className="btn-view">
                    View Ticket
                  </a>
                  {booking.bookingStatus === 'confirmed' && (
                    <button
                      onClick={() => handleCancelBooking(booking.pnr)}
                      className="btn-cancel"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyBookings;
