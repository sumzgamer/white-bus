import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { useAuth } from '../context/AuthContext';
import { bookingService } from '../services';
import './SeatSelection.css';

const SeatSelection = () => {
  const { selectedBus, selectedSeats, setSelectedSeats, setPassengerDetails } = useBooking();
  const { user } = useAuth();
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    passengerName: user ? `${user.firstName} ${user.lastName}` : '',
    passengerEmail: user ? user.email : '',
    passengerPhone: user ? user.phone : '',
    boardingPoint: '',
    droppingPoint: ''
  });
  const navigate = useNavigate();

  // Helper function to parse JSON fields safely
  const parseJsonField = (field) => {
    if (!field) return [];
    if (Array.isArray(field)) return field;
    try {
      return typeof field === 'string' ? JSON.parse(field) : [];
    } catch (error) {
      console.error('Error parsing JSON field:', error);
      return [];
    }
  };

  useEffect(() => {
    if (!selectedBus) {
      navigate('/');
      return;
    }
    fetchSeats();
  }, [selectedBus]);

  const fetchSeats = async () => {
    try {
      setLoading(true);
      const data = await bookingService.getSeats(selectedBus.scheduleId);
      setSeats(data);
    } catch (error) {
      console.error('Error fetching seats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSeatClick = (seat) => {
    if (seat.status !== 'available') return;

    const isSelected = selectedSeats.find(s => s.id === seat.id);
    if (isSelected) {
      setSelectedSeats(selectedSeats.filter(s => s.id !== seat.id));
    } else {
      if (selectedSeats.length < 6) {
        setSelectedSeats([...selectedSeats, seat]);
      } else {
        alert('You can select maximum 6 seats');
      }
    }
  };

  const getSeatClass = (seat) => {
    if (seat.status === 'booked') return 'seat booked';
    if (selectedSeats.find(s => s.id === seat.id)) return 'seat selected';
    return 'seat available';
  };

  const handleContinue = () => {
    if (selectedSeats.length === 0) {
      alert('Please select at least one seat');
      return;
    }
    if (!formData.passengerName || !formData.passengerEmail || !formData.passengerPhone) {
      alert('Please fill all passenger details');
      return;
    }
    if (!formData.boardingPoint || !formData.droppingPoint) {
      alert('Please select boarding and dropping points');
      return;
    }

    setPassengerDetails(formData);
    navigate('/checkout');
  };

  const totalAmount = selectedSeats.reduce((sum, seat) => sum + parseFloat(seat.price), 0);

  if (loading) {
    return <div className="loading">Loading seats...</div>;
  }

  // Group seats by row
  const seatsByRow = seats.reduce((acc, seat) => {
    if (!acc[seat.row]) acc[seat.row] = [];
    acc[seat.row].push(seat);
    return acc;
  }, {});

  return (
    <div className="seat-selection-container">
      <div className="bus-info-banner">
        <h2>{selectedBus.operatorName}</h2>
        <p>{selectedBus.origin} → {selectedBus.destination} • {selectedBus.travelDate}</p>
      </div>

      <div className="selection-layout">
        <div className="seat-map-container">
          <h3>Select Your Seats</h3>
          <div className="seat-legend">
            <div className="legend-item"><span className="seat available"></span> Available</div>
            <div className="legend-item"><span className="seat selected"></span> Selected</div>
            <div className="legend-item"><span className="seat booked"></span> Booked</div>
          </div>

          <div className="bus-layout">
            <div className="driver-section">
              <div className="driver-icon">🚗</div>
            </div>
            <div className="seats-grid">
              {Object.keys(seatsByRow).sort((a, b) => a - b).map(row => (
                <div key={row} className="seat-row">
                  {seatsByRow[row].sort((a, b) => a.column - b.column).map(seat => (
                    <div
                      key={seat.id}
                      className={getSeatClass(seat)}
                      onClick={() => handleSeatClick(seat)}
                      title={`Seat ${seat.seatNumber} - ₹${seat.price}`}
                    >
                      {seat.seatNumber}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="booking-details">
          <h3>Passenger Details</h3>
          <form className="passenger-form">
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                value={formData.passengerName}
                onChange={(e) => setFormData({ ...formData, passengerName: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={formData.passengerEmail}
                onChange={(e) => setFormData({ ...formData, passengerEmail: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input
                type="tel"
                value={formData.passengerPhone}
                onChange={(e) => setFormData({ ...formData, passengerPhone: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Boarding Point</label>
              <select
                value={formData.boardingPoint}
                onChange={(e) => setFormData({ ...formData, boardingPoint: e.target.value })}
                required
              >
                <option value="">Select boarding point</option>
                {parseJsonField(selectedBus?.boardingPoints).map((point, idx) => (
                  <option key={idx} value={point.name}>
                    {point.name} - {point.time}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Dropping Point</label>
              <select
                value={formData.droppingPoint}
                onChange={(e) => setFormData({ ...formData, droppingPoint: e.target.value })}
                required
              >
                <option value="">Select dropping point</option>
                {parseJsonField(selectedBus?.droppingPoints).map((point, idx) => (
                  <option key={idx} value={point.name}>
                    {point.name} - {point.time}
                  </option>
                ))}
              </select>
            </div>
          </form>

          <div className="price-summary">
            <h3>Booking Summary</h3>
            <div className="summary-row">
              <span>Selected Seats:</span>
              <span>{selectedSeats.map(s => s.seatNumber).join(', ') || 'None'}</span>
            </div>
            <div className="summary-row">
              <span>Number of Seats:</span>
              <span>{selectedSeats.length}</span>
            </div>
            <div className="summary-row total">
              <span>Total Amount:</span>
              <span>₹{totalAmount.toFixed(2)}</span>
            </div>
            <button className="btn-continue" onClick={handleContinue}>
              Continue to Payment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatSelection;
