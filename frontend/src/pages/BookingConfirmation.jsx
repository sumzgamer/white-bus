import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { bookingService } from '../services';
import './BookingConfirmation.css';

const BookingConfirmation = () => {
  const { pnr } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBooking();
  }, [pnr]);

  const fetchBooking = async () => {
    try {
      const data = await bookingService.getBookingByPNR(pnr);
      setBooking(data);
    } catch (error) {
      console.error('Error fetching booking:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) return <div className="loading">Loading booking details...</div>;
  if (!booking) return <div className="error">Booking not found</div>;

  const route = booking.schedule.route;
  const bus = route.bus;

  return (
    <div className="confirmation-container">
      <div className="success-banner">
        <div className="success-icon">✓</div>
        <h1>Booking Confirmed!</h1>
        <p>Your ticket has been booked successfully</p>
      </div>

      <div className="ticket-container">
        <div className="ticket-header">
          <div>
            <h2>E-Ticket</h2>
            <p className="pnr">PNR: {booking.pnr}</p>
          </div>
          <div className="qr-code">
            <QRCodeSVG value={booking.pnr} size={100} />
          </div>
        </div>

        <div className="ticket-body">
          <div className="section">
            <h3>Journey Details</h3>
            <div className="details-grid">
              <div className="detail-item">
                <label>Operator</label>
                <value>{bus.operator.companyName}</value>
              </div>
              <div className="detail-item">
                <label>Bus Number</label>
                <value>{bus.busNumber}</value>
              </div>
              <div className="detail-item">
                <label>Bus Type</label>
                <value>{bus.busType}</value>
              </div>
              <div className="detail-item">
                <label>From</label>
                <value>{route.origin}</value>
              </div>
              <div className="detail-item">
                <label>To</label>
                <value>{route.destination}</value>
              </div>
              <div className="detail-item">
                <label>Date</label>
                <value>{booking.schedule.travelDate}</value>
              </div>
              <div className="detail-item">
                <label>Departure</label>
                <value>{route.departureTime}</value>
              </div>
              <div className="detail-item">
                <label>Arrival</label>
                <value>{route.arrivalTime}</value>
              </div>
            </div>
          </div>

          <div className="section">
            <h3>Passenger Details</h3>
            <div className="details-grid">
              <div className="detail-item">
                <label>Name</label>
                <value>{booking.passengerName}</value>
              </div>
              <div className="detail-item">
                <label>Email</label>
                <value>{booking.passengerEmail}</value>
              </div>
              <div className="detail-item">
                <label>Phone</label>
                <value>{booking.passengerPhone}</value>
              </div>
              <div className="detail-item">
                <label>Seats</label>
                <value>{booking.seats.map(s => s.seatNumber).join(', ')}</value>
              </div>
              <div className="detail-item">
                <label>Boarding Point</label>
                <value>{booking.boardingPoint}</value>
              </div>
              <div className="detail-item">
                <label>Dropping Point</label>
                <value>{booking.droppingPoint}</value>
              </div>
            </div>
          </div>

          <div className="section">
            <h3>Payment Details</h3>
            <div className="payment-summary">
              <div className="payment-row">
                <span>Total Amount:</span>
                <span>₹{parseFloat(booking.totalAmount).toFixed(2)}</span>
              </div>
              {booking.discount > 0 && (
                <div className="payment-row discount">
                  <span>Discount:</span>
                  <span>-₹{parseFloat(booking.discount).toFixed(2)}</span>
                </div>
              )}
              <div className="payment-row final">
                <span>Amount Paid:</span>
                <span>₹{parseFloat(booking.finalAmount).toFixed(2)}</span>
              </div>
              <div className="payment-status">
                Status: <span className="status-badge">{booking.paymentStatus}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="ticket-footer">
          <button onClick={handlePrint} className="btn-print">
            🖨️ Print Ticket
          </button>
          <p className="footer-note">
            Please show this QR code to the conductor during boarding
          </p>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmation;
