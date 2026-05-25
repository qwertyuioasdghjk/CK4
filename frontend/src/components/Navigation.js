import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Navigation.css';

function Navigation({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          🪙 Crypto Planet
        </Link>
        
        <div className="navbar-menu">
          <Link to="/dashboard" className="nav-link">Dashboard</Link>
          <Link to="/market" className="nav-link">Market</Link>
          {user?.role !== 'Viewer' && <Link to="/portfolio" className="nav-link">Portfolio</Link>}
          {user?.role === 'Admin' && <Link to="/admin" className="nav-link admin">Admin</Link>}
        </div>

        <div className="navbar-user">
          <span className="user-info">
            {user?.username} <span className="user-role">{user?.role}</span>
          </span>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </nav>
  );
}

export default Navigation;
