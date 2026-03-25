import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { FaTrain, FaClock, FaRupeeSign, FaArrowRight } from 'react-icons/fa';
import api from '../utils/api';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);

  const from = searchParams.get('from') || '';
  const to = searchParams.get('to') || '';
  const date = searchParams.get('date') || '';
  const travelClass = searchParams.get('class') || '';

  useEffect(() => {
    setLoading(true);
    api.get('/trains/search', { params: { from, to, date, trainClass: travelClass } })
      .then(res => setTrains(res.data.trains))
      .catch(() => toast.error('Failed to search trains.'))
      .finally(() => setLoading(false));
  }, [from, to, date, travelClass]);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
        {/* Search summary */}
        <div className="glass-card" style={{ padding: '20px 28px', marginBottom: 28, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <FaTrain size={22} color="var(--primary)" />
          <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)' }}>{from}</span>
          <FaArrowRight color="var(--accent-orange)" />
          <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)' }}>{to}</span>
          {date && <span className="badge badge-completed">{new Date(date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</span>}
          <span style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontWeight: 600 }}>
            {trains.length} train{trains.length !== 1 ? 's' : ''} found
          </span>
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[1,2,3].map(i => (
              <div key={i} className="loading-shimmer" style={{ height: 140, borderRadius: 16 }} />
            ))}
          </div>
        ) : trains.length === 0 ? (
          <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
            <FaTrain size={48} color="var(--text-muted)" style={{ marginBottom: 16 }} />
            <h3 style={{ color: 'var(--text-primary)', fontWeight: 700, marginBottom: 8 }}>No Trains Found</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Try different stations or dates.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {trains.map((train, idx) => (
              <div key={train._id} className="glass-card animate-fade-in-up" style={{
                padding: 24, animationDelay: `${idx * 0.05}s`,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: 16 }}>
                  {/* Train info */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                      <span style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-primary)' }}>{train.name}</span>
                      <span className="badge badge-completed">#{train.trainNumber}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--text-primary)' }}>{train.departure}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>{train.from}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 40, height: 2, background: 'var(--border)' }} />
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                          <FaClock size={10} /> {train.duration}
                        </div>
                        <div style={{ width: 40, height: 2, background: 'var(--border)' }} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--text-primary)' }}>{train.arrival}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>{train.to}</div>
                      </div>
                    </div>
                  </div>

                  {/* Classes & fares */}
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    {train.classes.map(cls => (
                      <div key={cls.type} style={{
                        padding: '10px 16px', borderRadius: 12, textAlign: 'center',
                        border: '2px solid var(--border)', background: 'var(--bg)',
                        minWidth: 80, transition: 'all 0.3s', cursor: 'pointer',
                      }}
                        onClick={() => navigate(`/book?trainId=${train._id}&class=${cls.type}&from=${from}&to=${to}&date=${date}`)}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary-light)'; e.currentTarget.style.background = 'var(--primary-50)'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg)'; }}
                      >
                        <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--primary)' }}>{cls.type}</div>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                          <FaRupeeSign size={11} />{cls.fare}
                        </div>
                        <div style={{
                          fontSize: '0.7rem', fontWeight: 700, marginTop: 2,
                          color: cls.available > 20 ? 'var(--accent-green)' : cls.available > 0 ? 'var(--accent-orange)' : 'var(--accent-red)',
                        }}>
                          {cls.available > 0 ? `${cls.available} left` : 'WL'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ marginTop: 12, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {train.daysOfWeek?.map(d => (
                    <span key={d} style={{
                      padding: '2px 10px', borderRadius: 6, fontSize: '0.7rem', fontWeight: 700,
                      background: 'var(--primary-50)', color: 'var(--primary)',
                    }}>{d}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
