import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FaTrain, FaMoon, FaSun, FaUserShield, FaBars, FaTimes } from 'react-icons/fa';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { dark, toggleDark } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="glass" style={{
      position: 'sticky', top: 0, zIndex: 100,
      padding: '0 24px', height: 64,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    }}>
      {/* Logo */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', transform: 'skewX(-5deg)' }}>
        <div style={{
          background: 'linear-gradient(135deg, #a855f7, #3b82f6)',
          borderRadius: 12, padding: '8px 10px', display: 'flex', alignItems: 'center',
          boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)',
          transform: 'rotate(-5deg)'
        }}>
          <FaTrain size={22} color="white" />
        </div>
        <span style={{
          fontSize: '1.5rem', fontWeight: 900, textTransform: 'uppercase',
          fontStyle: 'italic', letterSpacing: '-1px',
          background: 'linear-gradient(to right, var(--text-primary), var(--primary-light))',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          RAIL<span style={{ color: 'var(--accent-orange)', WebkitTextFillColor: 'var(--accent-orange)' }}>BOOK</span>
        </span>
      </Link>

      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        style={{
          display: 'none', background: 'none', border: 'none',
          color: 'var(--text-primary)', cursor: 'pointer', fontSize: '1.3rem',
        }}
        className="mobile-nav-toggle"
      >
        {mobileOpen ? <FaTimes /> : <FaBars />}
      </button>

      {/* Nav links */}
      <div className={`nav-links ${mobileOpen ? 'open' : ''}`} style={{
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        {/* Dark mode toggle */}
        <button
          onClick={toggleDark}
          style={{
            background: 'none', border: '2px solid var(--border)', borderRadius: 10,
            padding: '8px 10px', cursor: 'pointer', color: 'var(--text-secondary)',
            display: 'flex', alignItems: 'center', transition: 'all 0.3s',
          }}
          title={dark ? 'Light mode' : 'Dark mode'}
        >
          {dark ? <FaSun size={16} /> : <FaMoon size={16} />}
        </button>

        {user ? (
          <>
            <Link to="/my-bookings" className="btn-secondary" style={{ padding: '8px 16px', textDecoration: 'none', fontSize: '0.85rem' }}>
              My Bookings
            </Link>
            {user.role === 'admin' && (
              <Link to="/admin" className="btn-primary" style={{ padding: '8px 16px', textDecoration: 'none', fontSize: '0.85rem', gap: 6 }}>
                <FaUserShield size={14} /> Admin
              </Link>
            )}
            <span style={{
              padding: '6px 14px', borderRadius: 50, fontSize: '0.8rem', fontWeight: 700,
              background: 'var(--primary-50)', color: 'var(--primary)',
            }}>
              {user.firstName}
            </span>
            <button onClick={handleLogout} className="btn-danger" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn-secondary" style={{ padding: '8px 16px', textDecoration: 'none', fontSize: '0.85rem' }}>
              Login
            </Link>
            <Link to="/register" className="btn-primary" style={{ padding: '8px 16px', textDecoration: 'none', fontSize: '0.85rem' }}>
              Register
            </Link>
            <button className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              <FaUserShield size={13} /> Agent Login
            </button>
          </>
        )}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .mobile-nav-toggle { display: flex !important; }
          .nav-links {
            display: none !important;
            position: absolute; top: 64px; left: 0; right: 0;
            flex-direction: column; padding: 16px;
            background: var(--bg-card); border-bottom: 1px solid var(--border);
            box-shadow: 0 8px 24px rgba(0,0,0,0.1);
          }
          .nav-links.open { display: flex !important; }
        }
      `}</style>
    </nav>
  );
}
