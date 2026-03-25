import { useState, useEffect } from 'react';
import { FaTicketAlt, FaTrain } from 'react-icons/fa';
import api from '../utils/api';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/bookings/my')
      .then(res => setBookings(res.data.bookings))
      .catch(() => toast.error('Failed to load bookings.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 24, color: 'var(--text-primary)' }}>
          <FaTicketAlt style={{ marginRight: 10, color: 'var(--primary)' }} />
          My Bookings
        </h1>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[1,2,3].map(i => <div key={i} className="loading-shimmer" style={{ height: 120, borderRadius: 16 }} />)}
          </div>
        ) : bookings.length === 0 ? (
          <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
            <FaTrain size={48} color="var(--text-muted)" style={{ marginBottom: 16 }} />
            <h3 style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>No Bookings Yet</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Book your first train ticket to see it here!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {bookings.map((b, idx) => (
              <div key={b._id} className="glass-card animate-fade-in-up" style={{
                padding: 22, animationDelay: `${idx * 0.05}s`,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                      <span style={{ fontWeight: 800, color: 'var(--text-primary)' }}>{b.train?.name || 'Train'}</span>
                      <span className={`badge badge-${b.status}`}>{b.status}</span>
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      {b.from} → {b.to} • {b.class} • {b.passengers?.length} pax
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 4 }}>
                      Journey: {new Date(b.journeyDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'monospace', fontWeight: 800, color: 'var(--primary)', marginBottom: 4, fontSize: '0.9rem' }}>{b.pnr}</div>
                    <div style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--text-primary)' }}>₹{b.totalFare?.toLocaleString('en-IN')}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
