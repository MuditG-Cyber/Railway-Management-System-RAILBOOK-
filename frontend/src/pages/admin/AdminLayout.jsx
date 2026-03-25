import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { FaChartLine, FaTicketAlt, FaUsers, FaTrain, FaMoon, FaSun, FaSignOutAlt, FaArrowLeft } from 'react-icons/fa';

const NAV_ITEMS = [
  { path: '/admin', icon: <FaChartLine />, label: 'Dashboard', end: true },
  { path: '/admin/tickets', icon: <FaTicketAlt />, label: 'Tickets' },
  { path: '/admin/users', icon: <FaUsers />, label: 'Users' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { dark, toggleDark } = useTheme();
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: 260, background: 'var(--bg-sidebar)', color: '#e2e8f0',
        display: 'flex', flexDirection: 'column', flexShrink: 0,
        borderRight: '1px solid rgba(255,255,255,0.06)',
        position: 'sticky', top: 0, height: '100vh',
      }}>
        {/* Logo */}
        <div style={{
          padding: '24px 20px', display: 'flex', alignItems: 'center', gap: 12,
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #a855f7, #3b82f6)',
            borderRadius: 12, padding: 8, display: 'flex',
            boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)',
            transform: 'rotate(-5deg) skewX(-5deg)'
          }}>
            <FaTrain size={20} color="white" />
          </div>
          <div style={{ transform: 'skewX(-5deg)' }}>
            <div style={{ 
              fontWeight: 900, fontSize: '1.3rem', letterSpacing: '-1px', 
              textTransform: 'uppercase', fontStyle: 'italic',
              background: 'linear-gradient(to right, #f1f5f9, #3b82f6)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
            }}>
              RAIL<span style={{ color: '#f97316', WebkitTextFillColor: '#f97316' }}>BOOK</span>
            </div>
            <div style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>Admin Dashboard</div>
          </div>
        </div>

        {/* Nav Items */}
        <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 16px', borderRadius: 12, textDecoration: 'none',
                fontWeight: 600, fontSize: '0.9rem', transition: 'all 0.2s',
                background: isActive ? 'rgba(59,130,246,0.15)' : 'transparent',
                color: isActive ? '#60a5fa' : '#94a3b8',
                borderLeft: isActive ? '3px solid #3b82f6' : '3px solid transparent',
              })}
            >
              {item.icon} {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Bottom */}
        <div style={{ padding: '16px 12px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <button onClick={() => navigate('/')} style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 16px', borderRadius: 10, background: 'none',
            border: '1px solid rgba(255,255,255,0.1)', color: '#94a3b8',
            cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8,
            transition: 'all 0.2s',
          }}>
            <FaArrowLeft size={12} /> Back to Site
          </button>

          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '10px 12px', borderRadius: 10, background: 'rgba(255,255,255,0.03)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8,
                background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, fontSize: '0.8rem', color: 'white',
              }}>
                {user?.firstName?.[0]}
              </div>
              <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{user?.firstName}</span>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={toggleDark} style={{
                background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: 4,
              }}>
                {dark ? <FaSun size={14} /> : <FaMoon size={14} />}
              </button>
              <button onClick={() => { logout(); navigate('/'); }} style={{
                background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 4,
              }}>
                <FaSignOutAlt size={14} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, background: 'var(--bg)', minHeight: '100vh', overflow: 'auto' }}>
        <div style={{ padding: '28px 32px' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
