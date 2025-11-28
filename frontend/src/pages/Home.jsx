import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { format } from 'date-fns';
import citiesData from '../data/cities.json';
import './Home.css';

const Home = () => {
  const [searchData, setSearchData] = useState({
    origin: '',
    destination: '',
    date: format(new Date(), 'yyyy-MM-dd')
  });
  const [showOriginDropdown, setShowOriginDropdown] = useState(false);
  const [showDestinationDropdown, setShowDestinationDropdown] = useState(false);
  const { setSearchParams } = useBooking();
  const navigate = useNavigate();

  // Get cities list from the data (sorted alphabetically)
  const cities = Object.keys(citiesData).sort();

  const popularRoutes = [
    { from: 'Mumbai', to: 'Pune' },
    { from: 'Mumbai', to: 'Goa' },
    { from: 'Delhi', to: 'Jaipur' },
    { from: 'Bangalore', to: 'Chennai' },
    { from: 'Hyderabad', to: 'Vijayawada' },
    { from: 'Delhi', to: 'Shimla' }
  ];

  // Filter cities based on user input
  const filterCities = (input) => {
    if (!input) return cities;
    return cities.filter(city => 
      city.toLowerCase().includes(input.toLowerCase())
    );
  };

  const handleOriginChange = (e) => {
    const value = e.target.value;
    setSearchData({ ...searchData, origin: value });
    setShowOriginDropdown(true);
  };

  const handleDestinationChange = (e) => {
    const value = e.target.value;
    setSearchData({ ...searchData, destination: value });
    setShowDestinationDropdown(true);
  };

  const selectOrigin = (city) => {
    setSearchData({ ...searchData, origin: city });
    setShowOriginDropdown(false);
  };

  const selectDestination = (city) => {
    setSearchData({ ...searchData, destination: city });
    setShowDestinationDropdown(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams(searchData);
    navigate('/search-results');
  };

  const handleQuickSearch = (route) => {
    const quickSearch = {
      origin: route.from,
      destination: route.to,
      date: format(new Date(), 'yyyy-MM-dd')
    };
    setSearchParams(quickSearch);
    navigate('/search-results');
  };

  return (
    <div className="home-container">
      <div className="hero-section">
        <div className="hero-content">
          <h1>White Bus Booking</h1>
          <p>Book your bus tickets with ease and comfort</p>
          
          <div className="search-card">
            <form onSubmit={handleSearch}>
              <div className="search-grid">
                <div className="search-field autocomplete-field">
                  <label>From</label>
                  <input
                    type="text"
                    placeholder="Enter origin city"
                    value={searchData.origin}
                    onChange={handleOriginChange}
                    onFocus={() => setShowOriginDropdown(true)}
                    onBlur={() => setTimeout(() => setShowOriginDropdown(false), 200)}
                    required
                    autoComplete="off"
                  />
                  {showOriginDropdown && searchData.origin && (
                    <div className="autocomplete-dropdown">
                      {filterCities(searchData.origin).slice(0, 5).map((city, idx) => (
                        <div 
                          key={idx} 
                          className="autocomplete-item"
                          onClick={() => selectOrigin(city)}
                        >
                          {city}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="search-field autocomplete-field">
                  <label>To</label>
                  <input
                    type="text"
                    placeholder="Enter destination city"
                    value={searchData.destination}
                    onChange={handleDestinationChange}
                    onFocus={() => setShowDestinationDropdown(true)}
                    onBlur={() => setTimeout(() => setShowDestinationDropdown(false), 200)}
                    required
                    autoComplete="off"
                  />
                  {showDestinationDropdown && searchData.destination && (
                    <div className="autocomplete-dropdown">
                      {filterCities(searchData.destination).slice(0, 5).map((city, idx) => (
                        <div 
                          key={idx} 
                          className="autocomplete-item"
                          onClick={() => selectDestination(city)}
                        >
                          {city}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="search-field">
                  <label>Date</label>
                  <input
                    type="date"
                    value={searchData.date}
                    onChange={(e) => setSearchData({ ...searchData, date: e.target.value })}
                    min={format(new Date(), 'yyyy-MM-dd')}
                    required
                  />
                </div>
                <button type="submit" className="btn-search">
                  Search Buses
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="features-section">
        <h2>Why Choose White Bus?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🚌</div>
            <h3>Wide Network</h3>
            <p>Access to buses from multiple operators across India</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">💺</div>
            <h3>Seat Selection</h3>
            <p>Choose your preferred seat with our interactive seat map</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🎫</div>
            <h3>Instant Booking</h3>
            <p>Get instant confirmation with e-tickets and QR codes</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">💰</div>
            <h3>Best Prices</h3>
            <p>Exclusive deals and coupons for maximum savings</p>
          </div>
        </div>
      </div>

      <div className="popular-routes-section">
        <h2>Popular Routes</h2>
        <div className="routes-grid">
          {popularRoutes.map((route, index) => (
            <div key={index} className="route-card" onClick={() => handleQuickSearch(route)}>
              <div className="route-info">
                <span className="route-from">{route.from}</span>
                <span className="route-arrow">→</span>
                <span className="route-to">{route.to}</span>
              </div>
              <button className="btn-route">Book Now</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;
