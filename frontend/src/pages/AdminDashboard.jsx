import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminService } from '../services';
import citiesData from '../data/cities.json';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [operators, setOperators] = useState([]);
  const [manifestData, setManifestData] = useState(null);

  // Pagination and filters
  const [schedulePage, setSchedulePage] = useState(1);
  const [scheduleSearch, setScheduleSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [scheduleFilters, setScheduleFilters] = useState({
    date: '',
    routeId: ''
  });
  const [manifestFilters, setManifestFilters] = useState({
    date: '',
    routeId: ''
  });

  const [busForm, setBusForm] = useState({
    busNumber: '',
    operatorId: '',
    busType: 'AC Sleeper',
    totalSeats: '',
    amenities: {
      wifi: false,
      chargingPoint: false,
      waterBottle: false,
      blanket: false,
      tv: false,
      toilet: false
    }
  });

  const [routeForm, setRouteForm] = useState({
    busId: '',
    origin: '',
    destination: '',
    departureTime: '',
    arrivalTime: '',
    duration: '',
    baseFare: '',
    boardingPoints: [{ name: '', time: '', location: '' }],
    droppingPoints: [{ name: '', time: '', location: '' }],
    daysOfOperation: [0, 1, 2, 3, 4, 5, 6] // All days by default
  });

  const [scheduleForm, setScheduleForm] = useState({
    busId: '',
    routeId: '',
    departureDate: '',
    departureTime: '',
    arrivalDate: '',
    arrivalTime: '',
    priceMultiplier: '1.0',
    status: 'scheduled'
  });

  const [couponForm, setCouponForm] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: '',
    maxDiscount: '',
    minAmount: '',
    validFrom: '',
    validUntil: '',
    usageLimit: '',
    description: ''
  });

  const amenitiesList = [
    { key: 'wifi', label: 'WiFi' },
    { key: 'chargingPoint', label: 'Charging Point' },
    { key: 'waterBottle', label: 'Water Bottle' },
    { key: 'blanket', label: 'Blanket' },
    { key: 'tv', label: 'TV/Entertainment' },
    { key: 'toilet', label: 'Toilet' }
  ];

  // Get cities and their boarding/dropping points from shared JSON
  const cities = Object.keys(citiesData).sort();

  // Helper function to render amenities as tags
  const renderAmenities = (amenities) => {
    if (!amenities) return <span style={{color: '#999'}}>None</span>;
    
    let activeTags = [];
    
    // Handle object format: {wifi: true, chargingPoint: false, ...}
    if (typeof amenities === 'object' && !Array.isArray(amenities)) {
      activeTags = Object.keys(amenities)
        .filter(key => amenities[key] === true)
        .map(key => {
          const amenity = amenitiesList.find(a => a.key === key);
          return amenity ? amenity.label : key;
        });
    }
    // Handle array format: ["WiFi", "Charging Point", ...]
    else if (Array.isArray(amenities)) {
      activeTags = amenities;
    }
    // Handle string format
    else if (typeof amenities === 'string') {
      try {
        const parsed = JSON.parse(amenities);
        return renderAmenities(parsed);
      } catch {
        return <span style={{color: '#999'}}>None</span>;
      }
    }
    
    if (activeTags.length === 0) return <span style={{color: '#999'}}>None</span>;
    
    return (
      <div style={{display: 'flex', flexWrap: 'wrap', gap: '4px'}}>
        {activeTags.map((tag, i) => (
          <span key={i} style={{
            backgroundColor: '#e0e7ff',
            color: '#4338ca',
            padding: '2px 8px',
            borderRadius: '12px',
            fontSize: '11px',
            fontWeight: '500',
            whiteSpace: 'nowrap'
          }}>
            {tag}
          </span>
        ))}
      </div>
    );
  };

  // Debounce search input with 2 second delay
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearch(scheduleSearch);
    }, 600);

    return () => clearTimeout(timeoutId);
  }, [scheduleSearch]);

  useEffect(() => {
    loadTabData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, schedulePage, debouncedSearch, scheduleFilters]);

  const loadTabData = async () => {
    setLoading(true);
    try {
      switch (activeTab) {
        case 'overview': {
          setStats(await adminService.getStats());
          break;
        }
        case 'buses': {
          setBuses(await adminService.getBuses());
          break;
        }
        case 'routes': {
          setRoutes(await adminService.getRoutes());
          setBuses(await adminService.getBuses());
          break;
        }
        case 'schedules': {
          const scheduleParams = { limit: 20, offset: (schedulePage - 1) * 20 };
          if (debouncedSearch) scheduleParams.search = debouncedSearch;
          if (scheduleFilters.date) scheduleParams.date = scheduleFilters.date;
          if (scheduleFilters.routeId) scheduleParams.routeId = scheduleFilters.routeId;
          setSchedules(await adminService.getSchedules(scheduleParams));
          setBuses(await adminService.getBuses());
          setRoutes(await adminService.getRoutes());
          break;
        }
        case 'coupons': {
          setCoupons(await adminService.getCoupons());
          break;
        }
        case 'manifests': {
          if (!routes.length) setRoutes(await adminService.getRoutes());
          break;
        }
        default:
          break;
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to load data: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleBusSubmit = async (e) => {
    e.preventDefault();
    try {
      await adminService.createBus(busForm);
      alert('Bus created successfully!');
      setBusForm({ 
        busNumber: '', 
        operatorId: '', 
        busType: 'AC Sleeper', 
        totalSeats: '', 
        amenities: {
          wifi: false,
          chargingPoint: false,
          waterBottle: false,
          blanket: false,
          tv: false,
          toilet: false
        }
      });
      loadTabData();
    } catch (error) {
      alert('Error: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleDeleteBus = async (busId) => {
    if (!window.confirm('Delete this bus?')) return;
    try {
      await adminService.deleteBus(busId);
      alert('Bus deleted!');
      loadTabData();
    } catch (error) {
      alert('Error: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleRouteSubmit = async (e) => {
    e.preventDefault();
    try {
      await adminService.createRoute(routeForm);
      alert('Route created successfully!');
      setRouteForm({
        busId: '',
        origin: '',
        destination: '',
        departureTime: '',
        arrivalTime: '',
        duration: '',
        baseFare: '',
        boardingPoints: [{ name: '', time: '', location: '' }],
        droppingPoints: [{ name: '', time: '', location: '' }],
        daysOfOperation: [0, 1, 2, 3, 4, 5, 6]
      });
      loadTabData();
    } catch (error) {
      alert('Error: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleDeleteRoute = async (routeId) => {
    if (!window.confirm('Delete this route?')) return;
    try {
      await adminService.deleteRoute(routeId);
      alert('Route deleted!');
      loadTabData();
    } catch (error) {
      alert('Error: ' + (error.response?.data?.error || error.message));
    }
  };

  const addBoardingPoint = () => setRouteForm({ ...routeForm, boardingPoints: [...routeForm.boardingPoints, { name: '', time: '', location: '' }] });
  const removeBoardingPoint = (idx) => setRouteForm({ ...routeForm, boardingPoints: routeForm.boardingPoints.filter((_, i) => i !== idx) });
  const updateBoardingPoint = (idx, field, value) => {
    const updated = [...routeForm.boardingPoints];
    updated[idx][field] = value;
    setRouteForm({ ...routeForm, boardingPoints: updated });
  };

  const addDroppingPoint = () => setRouteForm({ ...routeForm, droppingPoints: [...routeForm.droppingPoints, { name: '', time: '', location: '' }] });
  const removeDroppingPoint = (idx) => setRouteForm({ ...routeForm, droppingPoints: routeForm.droppingPoints.filter((_, i) => i !== idx) });
  const updateDroppingPoint = (idx, field, value) => {
    const updated = [...routeForm.droppingPoints];
    updated[idx][field] = value;
    setRouteForm({ ...routeForm, droppingPoints: updated });
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Transform form data to match backend expectations
      const scheduleData = {
        routeId: scheduleForm.routeId,
        travelDate: scheduleForm.departureDate,
        fare: null, // Let backend calculate from route baseFare
        status: scheduleForm.status
      };
      
      await adminService.createSchedule(scheduleData);
      alert('Schedule created!');
      setScheduleForm({ busId: '', routeId: '', departureDate: '', departureTime: '', arrivalDate: '', arrivalTime: '', priceMultiplier: '1.0', status: 'scheduled' });
      loadTabData();
    } catch (error) {
      alert('Error: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleUpdateScheduleStatus = async (scheduleId, newStatus) => {
    try {
      await adminService.updateSchedule(scheduleId, { status: newStatus });
      alert('Status updated!');
      loadTabData();
    } catch (error) {
      alert('Error: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleCouponSubmit = async (e) => {
    e.preventDefault();
    try {
      await adminService.createCoupon(couponForm);
      alert('Coupon created!');
      setCouponForm({ code: '', discountType: 'percentage', discountValue: '', maxDiscount: '', minAmount: '', validFrom: '', validUntil: '', usageLimit: '', description: '' });
      loadTabData();
    } catch (error) {
      alert('Error: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleDeleteCoupon = async (couponId) => {
    if (!window.confirm('Delete this coupon?')) return;
    try {
      await adminService.deleteCoupon(couponId);
      alert('Coupon deleted!');
      loadTabData();
    } catch (error) {
      alert('Error: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleLoadManifests = async () => {
    if (!manifestFilters.date || !manifestFilters.routeId) {
      alert('Please select both date and route');
      return;
    }
    try {
      setLoading(true);
      const params = {
        routeId: manifestFilters.routeId,
        date: manifestFilters.date,
        status: 'scheduled,running'
      };
      const schedulesList = await adminService.getSchedules(params);
      if (schedulesList.length > 0) {
        setManifestData(await adminService.getManifest(schedulesList[0].id));
      } else {
        alert('No schedules found for the selected date and route');
      }
    } catch (error) {
      alert('Error: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>🚌 {user?.role === 'admin' ? 'Admin' : 'Operator'} Dashboard</h1>
        <div className="header-actions">
          <span className="user-name">Welcome, {user?.firstName}!</span>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </div>

      <div className="admin-tabs">
        <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>📊 Overview</button>
        <button className={activeTab === 'buses' ? 'active' : ''} onClick={() => setActiveTab('buses')}>🚌 Buses</button>
        <button className={activeTab === 'routes' ? 'active' : ''} onClick={() => setActiveTab('routes')}>🛣️ Routes</button>
        <button className={activeTab === 'schedules' ? 'active' : ''} onClick={() => setActiveTab('schedules')}>📅 Schedules</button>
        {user?.role === 'admin' && (
          <button className={activeTab === 'coupons' ? 'active' : ''} onClick={() => setActiveTab('coupons')}>🎫 Coupons</button>
        )}
        <button className={activeTab === 'manifests' ? 'active' : ''} onClick={() => setActiveTab('manifests')}>📋 Manifests</button>
      </div>

      <div className="admin-content">
        {loading && <div className="loading">Loading...</div>}

        {activeTab === 'overview' && !loading && (
          <div className="overview">
            <div className="stats-grid">
              <div className="stat-card"><h3>Total Buses</h3><p className="stat-number">{stats?.totalBuses || 0}</p></div>
              <div className="stat-card"><h3>Active Routes</h3><p className="stat-number">{stats?.totalRoutes || 0}</p></div>
              <div className="stat-card"><h3>Schedules</h3><p className="stat-number">{stats?.totalSchedules || 0}</p></div>
              <div className="stat-card"><h3>Total Bookings</h3><p className="stat-number">{stats?.totalBookings || 0}</p></div>
            </div>
          </div>
        )}

        {activeTab === 'buses' && !loading && (
          <div className="buses-section">
            <div className="form-card">
              <h3>Add New Bus</h3>
              <form onSubmit={handleBusSubmit}>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Bus Number *</label>
                    <input type="text" value={busForm.busNumber} onChange={(e) => setBusForm({ ...busForm, busNumber: e.target.value })} required placeholder="MH-01-AB-1234" />
                  </div>
                  <div className="form-group">
                    <label>Bus Type *</label>
                    <select value={busForm.busType} onChange={(e) => setBusForm({ ...busForm, busType: e.target.value })} required>
                      <option>AC</option>
                      <option>Non-AC</option>
                      <option>Sleeper</option>
                      <option>Semi-Sleeper</option>
                      <option>Seater</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Total Seats *</label>
                    <input type="number" value={busForm.totalSeats} onChange={(e) => setBusForm({ ...busForm, totalSeats: e.target.value })} required min="1" max="60" placeholder="40" />
                  </div>
                </div>
                <div className="amenities-section">
                  <label>Amenities</label>
                  <div className="checkbox-grid">
                    {amenitiesList.map((amenity) => (
                      <label key={amenity.key} className="checkbox-label">
                        <input 
                          type="checkbox" 
                          checked={busForm.amenities[amenity.key]} 
                          onChange={(e) => {
                            setBusForm({ 
                              ...busForm, 
                              amenities: { ...busForm.amenities, [amenity.key]: e.target.checked }
                            });
                          }} 
                        />
                        {amenity.label}
                      </label>
                    ))}
                  </div>
                </div>
                <button type="submit" className="btn-primary">Add Bus</button>
              </form>
            </div>
            <div className="table-container">
              <table className="data-table">
                <thead><tr><th>Bus Number</th><th>Operator</th><th>Type</th><th>Seats</th><th>Amenities</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {buses.length === 0 ? <tr><td colSpan="7" style={{textAlign:'center',padding:'30px'}}>No buses found</td></tr> : buses.map(bus => (
                    <tr key={bus.id}>
                      <td><strong>{bus.busNumber}</strong></td>
                      <td>{bus.operator?.companyName || 'N/A'}</td>
                      <td>{bus.busType}</td>
                      <td>{bus.totalSeats}</td>
                      <td style={{maxWidth: '250px'}}>{renderAmenities(bus.amenities)}</td>
                      <td><span className={`status-badge ${bus.isActive ? 'active' : 'inactive'}`}>{bus.isActive ? 'Active' : 'Inactive'}</span></td>
                      <td><button onClick={() => handleDeleteBus(bus.id)} className="btn-danger-small">Delete</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'routes' && !loading && (
          <div className="routes-section">
            <div className="form-card">
              <h3>Add New Route</h3>
              <form onSubmit={handleRouteSubmit}>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Bus *</label>
                    <select value={routeForm.busId} onChange={(e) => setRouteForm({ ...routeForm, busId: e.target.value })} required>
                      <option value="">Select Bus</option>
                      {buses.map(bus => <option key={bus.id} value={bus.id}>{bus.busNumber} ({bus.busType})</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Origin *</label>
                    <select value={routeForm.origin} onChange={(e) => setRouteForm({ ...routeForm, origin: e.target.value, boardingPoints: [{ name: '', time: '', location: '' }] })} required>
                      <option value="">Select Origin City</option>
                      {cities.map(city => <option key={city} value={city}>{city}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Destination *</label>
                    <select value={routeForm.destination} onChange={(e) => setRouteForm({ ...routeForm, destination: e.target.value, droppingPoints: [{ name: '', time: '', location: '' }] })} required>
                      <option value="">Select Destination City</option>
                      {cities.map(city => <option key={city} value={city}>{city}</option>)}
                    </select>
                  </div>
                  <div className="form-group"><label>Departure Time *</label><input type="time" value={routeForm.departureTime} onChange={(e) => setRouteForm({ ...routeForm, departureTime: e.target.value })} required /></div>
                  <div className="form-group"><label>Arrival Time *</label><input type="time" value={routeForm.arrivalTime} onChange={(e) => setRouteForm({ ...routeForm, arrivalTime: e.target.value })} required /></div>
                  <div className="form-group"><label>Duration (minutes) *</label><input type="number" value={routeForm.duration} onChange={(e) => setRouteForm({ ...routeForm, duration: e.target.value })} required min="1" placeholder="210" /></div>
                  <div className="form-group"><label>Base Fare (₹) *</label><input type="number" value={routeForm.baseFare} onChange={(e) => setRouteForm({ ...routeForm, baseFare: e.target.value })} required min="1" placeholder="500" /></div>
                </div>
                <div className="points-section">
                  <h4>Boarding Points {routeForm.origin && `(${routeForm.origin})`}</h4>
                  {routeForm.boardingPoints.map((pt, i) => (
                    <div key={i} className="point-row">
                      <select 
                        className="point-select"
                        value={pt.name} 
                        onChange={(e) => {
                          const selected = citiesData[routeForm.origin]?.boardingPoints.find(p => p.name === e.target.value);
                          updateBoardingPoint(i, 'name', e.target.value);
                          if (selected) updateBoardingPoint(i, 'location', selected.location);
                        }} 
                        required 
                        disabled={!routeForm.origin}
                      >
                        <option value="">Select Boarding Point</option>
                        {routeForm.origin && citiesData[routeForm.origin]?.boardingPoints.map(point => (
                          <option key={point.name} value={point.name}>{point.name} - {point.location}</option>
                        ))}
                      </select>
                      <input type="time" value={pt.time} onChange={(e) => updateBoardingPoint(i, 'time', e.target.value)} required />
                      {routeForm.boardingPoints.length > 1 && <button type="button" onClick={() => removeBoardingPoint(i)} className="btn-remove">×</button>}
                    </div>
                  ))}
                  <button type="button" onClick={addBoardingPoint} className="btn-secondary-small" disabled={!routeForm.origin}>+ Add Boarding Point</button>
                </div>
                <div className="points-section">
                  <h4>Dropping Points {routeForm.destination && `(${routeForm.destination})`}</h4>
                  {routeForm.droppingPoints.map((pt, i) => (
                    <div key={i} className="point-row">
                      <select 
                        className="point-select"
                        value={pt.name} 
                        onChange={(e) => {
                          const selected = citiesData[routeForm.destination]?.boardingPoints.find(p => p.name === e.target.value);
                          updateDroppingPoint(i, 'name', e.target.value);
                          if (selected) updateDroppingPoint(i, 'location', selected.location);
                        }} 
                        required 
                        disabled={!routeForm.destination}
                      >
                        <option value="">Select Dropping Point</option>
                        {routeForm.destination && citiesData[routeForm.destination]?.boardingPoints.map(point => (
                          <option key={point.name} value={point.name}>{point.name} - {point.location}</option>
                        ))}
                      </select>
                      <input type="time" value={pt.time} onChange={(e) => updateDroppingPoint(i, 'time', e.target.value)} required />
                      {routeForm.droppingPoints.length > 1 && <button type="button" onClick={() => removeDroppingPoint(i)} className="btn-remove">×</button>}
                    </div>
                  ))}
                  <button type="button" onClick={addDroppingPoint} className="btn-secondary-small" disabled={!routeForm.destination}>+ Add Dropping Point</button>
                </div>
                <button type="submit" className="btn-primary" style={{marginTop:'20px'}}>Create Route</button>
              </form>
            </div>
            <div className="table-container">
              <table className="data-table">
                <thead><tr><th>Bus</th><th>Route</th><th>Departure</th><th>Arrival</th><th>Duration</th><th>Base Fare</th><th>Boarding Points</th><th>Dropping Points</th><th>Actions</th></tr></thead>
                <tbody>
                  {routes.length === 0 ? <tr><td colSpan="9" style={{textAlign:'center',padding:'30px'}}>No routes found</td></tr> : routes.map(route => {
                    const boardingPts = Array.isArray(route.boardingPoints) ? route.boardingPoints : (typeof route.boardingPoints === 'string' ? JSON.parse(route.boardingPoints) : []);
                    const droppingPts = Array.isArray(route.droppingPoints) ? route.droppingPoints : (typeof route.droppingPoints === 'string' ? JSON.parse(route.droppingPoints) : []);
                    
                    return (
                    <tr key={route.id}>
                      <td>{route.bus?.busNumber || 'N/A'}</td>
                      <td><strong>{route.origin} → {route.destination}</strong></td>
                      <td>{route.departureTime}</td>
                      <td>{route.arrivalTime}</td>
                      <td>{route.duration} min</td>
                      <td>₹{route.baseFare}</td>
                      <td>
                        <div style={{fontSize: '0.85em'}}>
                          {boardingPts.map((pt, i) => (
                            <div key={i} style={{marginBottom: '4px'}}>
                              • {pt.name} ({pt.time})
                            </div>
                          ))}
                        </div>
                      </td>
                      <td>
                        <div style={{fontSize: '0.85em'}}>
                          {droppingPts.map((pt, i) => (
                            <div key={i} style={{marginBottom: '4px'}}>
                              • {pt.name} ({pt.time})
                            </div>
                          ))}
                        </div>
                      </td>
                      <td><button onClick={() => handleDeleteRoute(route.id)} className="btn-danger-small">Delete</button></td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'schedules' && !loading && (
          <div className="schedules-section">
            <div className="form-card">
              <h3>Create Schedule</h3>
              <form onSubmit={handleScheduleSubmit}>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Bus *</label>
                    <select value={scheduleForm.busId} onChange={(e) => setScheduleForm({ ...scheduleForm, busId: e.target.value })} required>
                      <option value="">-- Choose Bus --</option>
                      {buses.map(b => <option key={b.id} value={b.id}>{b.busNumber} - {b.operatorName}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Route *</label>
                    <select value={scheduleForm.routeId} onChange={(e) => setScheduleForm({ ...scheduleForm, routeId: e.target.value })} required>
                      <option value="">-- Choose Route --</option>
                      {routes.map(r => <option key={r.id} value={r.id}>{r.origin} → {r.destination}</option>)}
                    </select>
                  </div>
                  <div className="form-group"><label>Departure Date *</label><input type="date" value={scheduleForm.departureDate} onChange={(e) => setScheduleForm({ ...scheduleForm, departureDate: e.target.value })} required min={new Date().toISOString().split('T')[0]} /></div>
                  <div className="form-group"><label>Departure Time *</label><input type="time" value={scheduleForm.departureTime} onChange={(e) => setScheduleForm({ ...scheduleForm, departureTime: e.target.value })} required /></div>
                  <div className="form-group"><label>Arrival Date *</label><input type="date" value={scheduleForm.arrivalDate} onChange={(e) => setScheduleForm({ ...scheduleForm, arrivalDate: e.target.value })} required /></div>
                  <div className="form-group"><label>Arrival Time *</label><input type="time" value={scheduleForm.arrivalTime} onChange={(e) => setScheduleForm({ ...scheduleForm, arrivalTime: e.target.value })} required /></div>
                  <div className="form-group"><label>Price Multiplier</label><input type="number" step="0.1" value={scheduleForm.priceMultiplier} onChange={(e) => setScheduleForm({ ...scheduleForm, priceMultiplier: e.target.value })} min="0.5" max="3" /><small>1.0 = Base, 1.5 = 50% more</small></div>
                  <div className="form-group">
                    <label>Status</label>
                    <select value={scheduleForm.status} onChange={(e) => setScheduleForm({ ...scheduleForm, status: e.target.value })}>
                      <option>scheduled</option>
                      <option>running</option>
                      <option>completed</option>
                      <option>cancelled</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="btn-primary">Create Schedule</button>
              </form>
            </div>
            
            {/* Search Filter */}
            <div className="form-card">
              <h3>Filter Schedules</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label>Search (Bus Number)</label>
                  <input 
                    type="text" 
                    value={scheduleSearch} 
                    onChange={(e) => {
                      setScheduleSearch(e.target.value);
                      setSchedulePage(1);
                    }} 
                    placeholder="Search by bus number..." 
                  />
                </div>
                <div className="form-group">
                  <label>Travel Date</label>
                  <input 
                    type="date" 
                    value={scheduleFilters.date} 
                    onChange={(e) => {
                      setScheduleFilters({ ...scheduleFilters, date: e.target.value });
                      setSchedulePage(1);
                    }} 
                  />
                </div>
                <div className="form-group">
                  <label>Route</label>
                  <select 
                    value={scheduleFilters.routeId} 
                    onChange={(e) => {
                      setScheduleFilters({ ...scheduleFilters, routeId: e.target.value });
                      setSchedulePage(1);
                    }}
                  >
                    <option value="">All Routes</option>
                    {routes.map(r => (
                      <option key={r.id} value={r.id}>{r.origin} → {r.destination}</option>
                    ))}
                  </select>
                </div>
              </div>
              <button 
                onClick={() => {
                  setScheduleSearch('');
                  setScheduleFilters({ date: '', routeId: '' });
                  setSchedulePage(1);
                }} 
                className="btn-secondary"
                style={{ marginTop: '10px' }}
              >
                Clear Filters
              </button>
            </div>

            <div className="table-container">
              <table className="data-table">
                <thead><tr><th>Bus</th><th>Route</th><th>Travel Date</th><th>Departure</th><th>Arrival</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {schedules.length === 0 ? <tr><td colSpan="8" style={{textAlign:'center',padding:'30px'}}>No schedules found</td></tr> : schedules.map(sch => (
                    <tr key={sch.id}>
                      <td><strong>{sch.route?.bus?.busNumber || 'N/A'}</strong><br/><small>{sch.route?.bus?.busType || ''}</small></td>
                      <td>{sch.route?.origin || 'N/A'} → {sch.route?.destination || 'N/A'}</td>
                      <td>{sch.travelDate ? new Date(sch.travelDate).toLocaleDateString() : 'N/A'}</td>
                      <td>{sch.route?.departureTime || 'N/A'}</td>
                      <td>{sch.route?.arrivalTime || 'N/A'}</td>
                      <td>₹{sch.fare || 0}</td>
                      <td><span className={`status-badge ${sch.status}`}>{sch.status}</span></td>
                      <td>
                        <select value={sch.status} onChange={(e) => handleUpdateScheduleStatus(sch.id, e.target.value)} style={{padding:'6px',borderRadius:'4px',border:'1px solid #e2e8f0'}}>
                          <option>scheduled</option>
                          <option>running</option>
                          <option>completed</option>
                          <option>cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Pagination */}
            <div style={{ marginTop: '20px', textAlign: 'center' }}>
              <button 
                onClick={() => setSchedulePage(p => Math.max(1, p - 1))} 
                className="btn-secondary" 
                disabled={schedulePage === 1}
                style={{ marginRight: '10px' }}
              >
                ← Previous
              </button>
              <span style={{ margin: '0 15px', fontWeight: 'bold' }}>Page {schedulePage}</span>
              <button 
                onClick={() => setSchedulePage(p => p + 1)} 
                className="btn-secondary"
                disabled={schedules.length < 20}
                style={{ marginLeft: '10px' }}
              >
                Next →
              </button>
            </div>
          </div>
        )}

        {activeTab === 'coupons' && !loading && (
          <div className="coupons-section">
            <div className="form-card">
              <h3>Create Coupon</h3>
              <form onSubmit={handleCouponSubmit}>
                <div className="form-grid">
                  <div className="form-group"><label>Code *</label><input type="text" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} required placeholder="WELCOME50" style={{textTransform:'uppercase'}} /></div>
                  <div className="form-group">
                    <label>Type *</label>
                    <select value={couponForm.discountType} onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })} required>
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed (₹)</option>
                    </select>
                  </div>
                  <div className="form-group"><label>Value * <small>({couponForm.discountType === 'percentage' ? '%' : '₹'})</small></label><input type="number" value={couponForm.discountValue} onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })} required min="1" /></div>
                  <div className="form-group"><label>Max Discount (₹)</label><input type="number" value={couponForm.maxDiscount} onChange={(e) => setCouponForm({ ...couponForm, maxDiscount: e.target.value })} min="0" /></div>
                  <div className="form-group"><label>Min Amount (₹)</label><input type="number" value={couponForm.minAmount} onChange={(e) => setCouponForm({ ...couponForm, minAmount: e.target.value })} min="0" /></div>
                  <div className="form-group"><label>Valid From *</label><input type="date" value={couponForm.validFrom} onChange={(e) => setCouponForm({ ...couponForm, validFrom: e.target.value })} required /></div>
                  <div className="form-group"><label>Valid Until *</label><input type="date" value={couponForm.validUntil} onChange={(e) => setCouponForm({ ...couponForm, validUntil: e.target.value })} required /></div>
                  <div className="form-group"><label>Usage Limit</label><input type="number" value={couponForm.usageLimit} onChange={(e) => setCouponForm({ ...couponForm, usageLimit: e.target.value })} min="1" placeholder="100" /></div>
                </div>
                <div className="form-group" style={{marginTop:'15px'}}><label>Description</label><textarea value={couponForm.description} onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })} rows="3" placeholder="Describe coupon..." /></div>
                <button type="submit" className="btn-primary" style={{marginTop:'15px'}}>Create Coupon</button>
              </form>
            </div>
            <div className="table-container">
              <table className="data-table">
                <thead><tr><th>Code</th><th>Discount</th><th>Min Amount</th><th>Valid Period</th><th>Usage</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {coupons.length === 0 ? <tr><td colSpan="7" style={{textAlign:'center',padding:'30px'}}>No coupons found</td></tr> : coupons.map(cp => (
                    <tr key={cp.id}>
                      <td><strong>{cp.code}</strong></td>
                      <td>{cp.discountType === 'percentage' ? `${cp.discountValue}%` : `₹${cp.discountValue}`}{cp.maxDiscount && ` (max ₹${cp.maxDiscount})`}</td>
                      <td>₹{cp.minAmount || 0}</td>
                      <td>{new Date(cp.validFrom).toLocaleDateString()}<br/><small>to {new Date(cp.validUntil).toLocaleDateString()}</small></td>
                      <td>{cp.usedCount || 0} / {cp.usageLimit || '∞'}</td>
                      <td><span className={`status-badge ${new Date(cp.validUntil) < new Date() ? 'inactive' : 'active'}`}>{new Date(cp.validUntil) < new Date() ? 'Expired' : 'Active'}</span></td>
                      <td><button onClick={() => handleDeleteCoupon(cp.id)} className="btn-danger-small">Delete</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'manifests' && !loading && (
          <div className="manifests-section">
            <div className="form-card">
              <h3>Filter Schedule</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label>Travel Date *</label>
                  <input 
                    type="date" 
                    value={manifestFilters.date} 
                    onChange={(e) => setManifestFilters({ ...manifestFilters, date: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className="form-group">
                  <label>Route *</label>
                  <select 
                    value={manifestFilters.routeId} 
                    onChange={(e) => setManifestFilters({ ...manifestFilters, routeId: e.target.value })}
                  >
                    <option value="">-- Select Route --</option>
                    {routes.map(r => (
                      <option key={r.id} value={r.id}>{r.origin} → {r.destination}</option>
                    ))}
                  </select>
                </div>
              </div>
              <button onClick={handleLoadManifests} className="btn-primary" disabled={!manifestFilters.date || !manifestFilters.routeId}>
                Load Manifest
              </button>
            </div>
            {manifestData && (
              <div className="manifest-card">
                <div className="manifest-header">
                  <h3>Passenger Manifest</h3>
                  <button onClick={() => window.print()} className="btn-secondary">🖨️ Print</button>
                </div>
                <div className="manifest-info">
                  <p><strong>Bus:</strong> {manifestData.schedule?.route?.bus?.busNumber} - {manifestData.schedule?.route?.bus?.busType}</p>
                  <p><strong>Route:</strong> {manifestData.schedule?.route?.origin} → {manifestData.schedule?.route?.destination}</p>
                  <p><strong>Travel Date:</strong> {manifestData.schedule?.travelDate ? new Date(manifestData.schedule.travelDate).toLocaleDateString() : 'N/A'}</p>
                  <p><strong>Departure Time:</strong> {manifestData.schedule?.route?.departureTime || 'N/A'}</p>
                  <p><strong>Passengers:</strong> {manifestData.passengers?.length || 0} / {manifestData.schedule?.route?.bus?.totalSeats}</p>
                  <p><strong>Available:</strong> {manifestData.availableSeats || 0}</p>
                </div>
                <div className="table-container">
                  <table className="data-table">
                    <thead><tr><th>Seat</th><th>Name</th><th>Age</th><th>Gender</th><th>Contact</th><th>Boarding</th><th>Dropping</th><th>Status</th></tr></thead>
                    <tbody>
                      {!manifestData.passengers || manifestData.passengers.length === 0 ? <tr><td colSpan="8" style={{textAlign:'center',padding:'30px'}}>No passengers</td></tr> : manifestData.passengers.map((p, i) => (
                        <tr key={i}>
                          <td><strong>{p.seatNumber}</strong></td>
                          <td>{p.passengerName}</td>
                          <td>{p.age}</td>
                          <td>{p.gender}</td>
                          <td>{p.contactNumber}</td>
                          <td>{p.boardingPoint}</td>
                          <td>{p.droppingPoint}</td>
                          <td><span className={`status-badge ${p.bookingStatus}`}>{p.bookingStatus}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
