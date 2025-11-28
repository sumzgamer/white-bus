import React, { createContext, useContext, useState } from 'react';

const BookingContext = createContext(null);

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used within BookingProvider');
  }
  return context;
};

export const BookingProvider = ({ children }) => {
  const [searchParams, setSearchParams] = useState(null);
  const [selectedBus, setSelectedBus] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [passengerDetails, setPassengerDetails] = useState({
    name: '',
    email: '',
    phone: '',
    boardingPoint: '',
    droppingPoint: ''
  });

  const clearBooking = () => {
    setSearchParams(null);
    setSelectedBus(null);
    setSelectedSeats([]);
    setPassengerDetails({
      name: '',
      email: '',
      phone: '',
      boardingPoint: '',
      droppingPoint: ''
    });
  };

  const value = {
    searchParams,
    setSearchParams,
    selectedBus,
    setSelectedBus,
    selectedSeats,
    setSelectedSeats,
    passengerDetails,
    setPassengerDetails,
    clearBooking
  };

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
};
