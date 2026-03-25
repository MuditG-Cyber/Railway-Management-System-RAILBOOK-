import { useState } from 'react';
import { FaSearch, FaTrain, FaTicketAlt } from 'react-icons/fa';
import api from '../utils/api';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';

export default function PnrStatus() {
  const [pnr, setPnr] = useState('');
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!pnr.trim()) return toast.error('Enter a PNR number.');
    setLoading(true);
    setSearched(true);
    try {
      const res = await api.get(`/bookings/pnr/${pnr.trim()}`);
      setBooking(res.data.booking);
    } catch {
      setBooking(null);
      toast.error('No booking found for this PNR.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ maxWidth: 700, margin: '0 auto', padding: '48px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <FaTicketAlt size={40} color="var(--primary)" style={{ marginBottom: 16 }} />
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>PNR Status</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Track your booking status with PNR number</p>
        </div>

        <form onSubmit={handleSearch} className="glass-card" style={{
          padding: 24, display: 'flex', gap: 12, marginBottom: 28,
        }}>
          <input
            value={pnr} onChange={e => setPnr(e.target.value.toUpperCase())}
            className="input-field" placeholder="Enter PNR (e.g., PNR...)"
            style={{ flex: 1, fontFamily: 'monospace', letterSpacing: 2, fontWeight: 700 }}
          />
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <div className="spinner" style={{ width: 18, height: 18 }} /> : <><FaSearch size={14} /> Search</>}
          </button>
        </form>

        {loading && (
          <div className="loading-shimmer" style={{ height: 200, borderRadius: 16 }} />
        )}

        {!loading && searched && !booking && (
          <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', fontWeight: 600 }}>No booking found for this PNR.</p>
          </div>
        )}

        {booking && (
          <div className="glass-card animate-fade-in-up" style={{ padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--text-primary)', fontFamily: 'monospace' }}>{booking.pnr}</div>
                <span className={`badge badge-${booking.status}`}>{booking.status}</span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Fare</div>
                <div style={{ fontWeight: 800, fontSize: '1.4rem', color: 'var(--primary)' }}>₹{booking.totalFare?.toLocaleString('en-IN')}</div>
              </div>
            </div>

            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14,
              padding: 16, borderRadius: 12, background: 'var(--bg)', marginBottom: 16,
            }}>
              {[
                { label: 'Train', value: `${booking.train?.name} (${booking.train?.trainNumber})` },
                { label: 'Class', value: booking.class },
                { label: 'From', value: booking.from },
                { label: 'To', value: booking.to },
                { label: 'Journey', value: new Date(booking.journeyDate).toLocaleDateString('en-IN') },
                { label: 'Passengers', value: booking.passengers?.length },
              ].map((item, i) => (
                <div key={i}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{item.label}</div>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{item.value || 'N/A'}</div>
                </div>
              ))}
            </div>

            {booking.passengers?.length > 0 && (
              <>
                <h4 style={{ fontWeight: 700, marginBottom: 10, color: 'var(--text-primary)' }}>Passengers</h4>
                <div className="table-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Name</th>
                        <th>Age</th>
                        <th>Gender</th>
                      </tr>
                    </thead>
                    <tbody>
                      {booking.passengers.map((p, i) => (
                        <tr key={i}>
                          <td style={{ fontWeight: 700 }}>{i + 1}</td>
                          <td>{p.name}</td>
                          <td>{p.age}</td>
                          <td style={{ textTransform: 'capitalize' }}>{p.gender}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
