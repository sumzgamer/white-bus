import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          🚌 White Bus
        </Link>

        <div className="nav-menu">
          {user ? (
            <>
              <span className="nav-user">Hello, {user.firstName}</span>
              {user.role === 'user' && (
                <Link to="/my-bookings" className="nav-link">My Bookings</Link>
              )}
              {(user.role === 'admin' || user.role === 'operator') && (
                <Link to="/admin" className="nav-link">Dashboard</Link>
              )}
              <button onClick={handleLogout} className="nav-btn">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="nav-btn">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
