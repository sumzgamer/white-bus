import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { searchService } from '../services';
import './SearchResults.css';

const SearchResults = () => {
  const { searchParams, setSelectedBus } = useBooking();
  const [buses, setBuses] = useState([]);
  const [filteredBuses, setFilteredBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    busType: '',
    minPrice: '',
    maxPrice: '',
    amenities: []
  });
  const navigate = useNavigate();

  // Helper function to parse JSON fields safely
  const parseJsonField = (field, defaultValue = {}) => {
    if (!field) return defaultValue;
    if (typeof field === 'object') return field;
    try {
      return typeof field === 'string' ? JSON.parse(field) : defaultValue;
    } catch (error) {
      console.error('Error parsing JSON field:', error);
      return defaultValue;
    }
  };

  useEffect(() => {
    if (!searchParams) {
      navigate('/');
      return;
    }
    fetchBuses();
  }, [searchParams]);

  useEffect(() => {
    applyFilters();
  }, [filters, buses]);

  const fetchBuses = async () => {
    try {
      setLoading(true);
      const data = await searchService.searchRoutes(searchParams);
      setBuses(data.results || []);
      setFilteredBuses(data.results || []);
    } catch (error) {
      console.error('Error fetching buses:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...buses];

    if (filters.busType) {
      filtered = filtered.filter(bus => bus.busType === filters.busType);
    }

    if (filters.minPrice) {
      filtered = filtered.filter(bus => bus.fare >= parseFloat(filters.minPrice));
    }

    if (filters.maxPrice) {
      filtered = filtered.filter(bus => bus.fare <= parseFloat(filters.maxPrice));
    }

    if (filters.amenities.length > 0) {
      filtered = filtered.filter(bus => {
        const amenities = parseJsonField(bus.amenities, {});
        return filters.amenities.every(amenity => amenities[amenity]);
      });
    }

    setFilteredBuses(filtered);
  };

  const handleSelectBus = (bus) => {
    setSelectedBus(bus);
    navigate('/seat-selection');
  };

  const toggleAmenity = (amenity) => {
    setFilters(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  if (loading) {
    return <div className="loading">Searching for buses...</div>;
  }

  return (
    <div className="search-results-container">
      <div className="search-header">
        <h2>{searchParams.origin} → {searchParams.destination}</h2>
        <p>{searchParams.date} • {filteredBuses.length} buses found</p>
      </div>

      <div className="results-layout">
        <aside className="filters-sidebar">
          <h3>Filters</h3>
          
          <div className="filter-section">
            <h4>Bus Type</h4>
            <select 
              value={filters.busType}
              onChange={(e) => setFilters({ ...filters, busType: e.target.value })}
            >
              <option value="">All Types</option>
              <option value="AC">AC</option>
              <option value="Non-AC">Non-AC</option>
              <option value="Sleeper">Sleeper</option>
              <option value="Semi-Sleeper">Semi-Sleeper</option>
            </select>
          </div>

          <div className="filter-section">
            <h4>Price Range</h4>
            <input
              type="number"
              placeholder="Min Price"
              value={filters.minPrice}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
            />
            <input
              type="number"
              placeholder="Max Price"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
            />
          </div>

          <div className="filter-section">
            <h4>Amenities</h4>
            {['wifi', 'chargingPoint', 'waterBottle', 'toilet'].map(amenity => (
              <label key={amenity} className="amenity-checkbox">
                <input
                  type="checkbox"
                  checked={filters.amenities.includes(amenity)}
                  onChange={() => toggleAmenity(amenity)}
                />
                {amenity.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
              </label>
            ))}
          </div>
        </aside>

        <main className="buses-list">
          {filteredBuses.length === 0 ? (
            <div className="no-results">No buses found matching your criteria</div>
          ) : (
            filteredBuses.map(bus => (
              <div key={bus.scheduleId} className="bus-card">
                <div className="bus-header">
                  <div className="bus-info">
                    <h3>{bus.operatorName}</h3>
                    <p className="bus-type">{bus.busType} • {bus.busNumber}</p>
                  </div>
                  <div className="bus-price">
                    <span className="price">₹{bus.fare}</span>
                    <p>per seat</p>
                  </div>
                </div>
                
                <div className="bus-details">
                  <div className="time-info">
                    <div className="time-block">
                      <span className="time">{bus.departureTime}</span>
                      <span className="location">{bus.origin}</span>
                    </div>
                    <div className="duration">{Math.floor(bus.duration / 60)}h {bus.duration % 60}m</div>
                    <div className="time-block">
                      <span className="time">{bus.arrivalTime}</span>
                      <span className="location">{bus.destination}</span>
                    </div>
                  </div>

                  <div className="bus-amenities">
                    {Object.entries(parseJsonField(bus.amenities, {})).map(([key, value]) => 
                      value && <span key={key} className="amenity-badge">{key}</span>
                    )}
                  </div>

                  <div className="bus-footer">
                    <span className="seats-available">
                      {bus.availableSeats} seats available
                    </span>
                    <button 
                      className="btn-select-bus"
                      onClick={() => handleSelectBus(bus)}
                    >
                      Select Seats
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </main>
      </div>
    </div>
  );
};

export default SearchResults;
