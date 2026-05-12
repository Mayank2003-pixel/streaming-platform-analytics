import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/',               label: 'Home' },
  { path: '/churn',          label: 'Churn Prediction' },
  { path: '/sentiment',      label: 'Sentiment Analysis' },
  { path: '/segmentation',   label: 'User Segmentation' },
  { path: '/recommendations',label: 'Recommendations' },
  { path: '/forecasting',    label: 'Forecasting' },
];

function Navbar() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav style={{
      backgroundColor: '#000000',
      borderBottom: '2px solid #e50914',
      padding: '0 30px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: '60px',
      position: 'sticky',
      top: 0,
      zIndex: 1000
    }}>
      {/* Logo */}
      <div style={{
        color: '#e50914',
        fontSize: '20px',
        fontWeight: '800',
        letterSpacing: '1px'
      }}>
        STREAMIQ
      </div>

      {/* Nav links */}
      <div style={{
        display: 'flex',
        gap: '6px',
        flexWrap: 'wrap'
      }}>
        {navItems.map(item => (
          <Link
            key={item.path}
            to={item.path}
            style={{
              color: location.pathname === item.path ? '#e50914' : '#cccccc',
              textDecoration: 'none',
              padding: '6px 12px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: location.pathname === item.path ? '700' : '400',
              backgroundColor: location.pathname === item.path ? '#1a0000' : 'transparent',
              transition: 'all 0.2s',
              borderBottom: location.pathname === item.path ? '2px solid #e50914' : '2px solid transparent'
            }}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

export default Navbar;