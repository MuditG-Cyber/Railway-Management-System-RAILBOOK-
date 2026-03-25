import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FaTrain, FaExchangeAlt, FaSearch, FaTicketAlt, FaChartBar, FaShieldAlt, FaLock, FaClock } from 'react-icons/fa';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';

const STATIONS = [
  'New Delhi', 'Mumbai Central', 'Chennai Central', 'Howrah', 'Bangalore',
  'Varanasi', 'Lucknow', 'Agra', 'Sealdah', 'Trivandrum', 'Pune', 'Jaipur',
  'Ahmedabad', 'Hyderabad', 'Kolkata', 'Patna', 'Bhopal', 'Chandigarh',
];

const CLASSES = [
  { value: 'SL', label: 'Sleeper (SL)' },
  { value: '3A', label: 'AC 3 Tier (3A)' },
  { value: '2A', label: 'AC 2 Tier (2A)' },
  { value: '1A', label: 'AC First Class (1A)' },
];

const TRAIN_IMAGES = [
  "https://upload.wikimedia.org/wikipedia/commons/5/5a/Vande_Bharat_Express_around_Mumbai.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/2/2a/Trivandrm_Rajadhani.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/2/28/Amritsar_shatabdi_express.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/9/97/The_rake_of_the_TEJAS_Train%2C_being_inspected_by_the_Union_Minister_for_Railways%2C_Shri_Suresh_Prabhakar_Prabhu%2C_at_Safdarjung_Railway_Station%2C_in_New_Delhi_on_May_19%2C_2017.jpg"
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');
  const [trainClass, setTrainClass] = useState('SL');
  const [seatType, setSeatType] = useState('general');
  const [currentImageIdx, setCurrentImageIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIdx(prev => (prev + 1) % TRAIN_IMAGES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const swapStations = () => {
    setFrom(to);
    setTo(from);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!from || !to) return;
    navigate(`/search?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${date}&class=${trainClass}&seatType=${seatType}`);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', transition: 'background-color 0.3s ease' }}>
      <Navbar />

      {/* Hero Section */}
      <div style={{
        minHeight: 'calc(100vh - 64px)',
        position: 'relative', overflow: 'hidden',
        display: 'flex', alignItems: 'center',
      }}>
        {/* Animated background shapes */}
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', opacity: 0.15 }}>
          <div style={{
            position: 'absolute', width: 600, height: 600, borderRadius: '50%',
            background: 'radial-gradient(circle, var(--primary-light), transparent)',
            top: -200, right: -200,
          }} />
          <div style={{
            position: 'absolute', width: 400, height: 400, borderRadius: '50%',
            background: 'radial-gradient(circle, var(--accent-orange), transparent)',
            bottom: -100, left: -100,
          }} />
        </div>

        <div style={{
          maxWidth: 1280, margin: '0 auto', padding: '40px 24px',
          display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48,
          alignItems: 'center', position: 'relative', zIndex: 1,
          width: '100%',
        }}>
          {/* Left: Booking Widget */}
          <div className="animate-fade-in-up">
            {/* Tagline */}
            <div style={{ marginBottom: 32 }}>
              <h1 className="animate-gradient-glow" style={{
                fontSize: '3.2rem', fontWeight: 900, 
                background: 'linear-gradient(to right, var(--primary-light), var(--accent-purple), var(--accent-orange), var(--primary-light))',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                lineHeight: 1.1, marginBottom: 16, 
                letterSpacing: '-0.03em'
              }}>
                Indian Railways
              </h1>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 8 }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent-green)' }}>🛡️ Safety</span>
                <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent-orange)' }}>🔒 Security</span>
                <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary-light)' }}>⏱️ Punctuality</span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', transition: 'color 0.3s' }}>
                Book your train tickets instantly. Trusted by millions of travelers.
              </p>
            </div>

            {/* Booking Card */}
            <div className="glass-card" style={{ padding: 28, background: 'var(--bg-card)' }}>
              <form onSubmit={handleSearch}>
                {/* From / To with Swap */}
                <div style={{ display: 'flex', gap: 12, alignItems: 'end', marginBottom: 16 }}>
                  <div style={{ flex: 1 }}>
                    <label className="input-label" style={{ color: 'var(--text-secondary)' }}>From Station</label>
                    <select
                      value={from} onChange={e => setFrom(e.target.value)}
                      className="input-field"
                      style={{ background: 'var(--bg)', color: 'var(--text-primary)', border: '2px solid var(--border)' }}
                    >
                      <option value="">Select Station</option>
                      {STATIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>

                  <button
                    type="button" onClick={swapStations}
                    style={{
                      background: 'linear-gradient(135deg, var(--accent-orange), #fb923c)',
                      border: 'none', borderRadius: 12, width: 44, height: 44,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer', transition: 'transform 0.3s', flexShrink: 0,
                      boxShadow: '0 4px 14px rgba(249, 115, 22, 0.3)',
                    }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'rotate(180deg)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'rotate(0)'}
                  >
                    <FaExchangeAlt color="white" size={16} />
                  </button>

                  <div style={{ flex: 1 }}>
                    <label className="input-label" style={{ color: 'var(--text-secondary)' }}>To Station</label>
                    <select
                      value={to} onChange={e => setTo(e.target.value)}
                      className="input-field"
                      style={{ background: 'var(--bg)', color: 'var(--text-primary)', border: '2px solid var(--border)' }}
                    >
                      <option value="">Select Station</option>
                      {STATIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>

                {/* Date */}
                <div style={{ marginBottom: 16 }}>
                  <label className="input-label" style={{ color: 'var(--text-secondary)' }}>Journey Date</label>
                  <input
                    type="date" value={date} onChange={e => setDate(e.target.value)}
                    className="input-field"
                    style={{ background: 'var(--bg)', color: 'var(--text-primary)', border: '2px solid var(--border)' }}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                {/* Class & Seat Type */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                  <div>
                    <label className="input-label" style={{ color: 'var(--text-secondary)' }}>Class</label>
                    <select
                      value={trainClass} onChange={e => setTrainClass(e.target.value)}
                      className="input-field"
                      style={{ background: 'var(--bg)', color: 'var(--text-primary)', border: '2px solid var(--border)' }}
                    >
                      {CLASSES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="input-label" style={{ color: 'var(--text-secondary)' }}>Seat Type</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {['general', 'tatkal'].map(t => (
                        <button
                          key={t} type="button"
                          onClick={() => setSeatType(t)}
                          style={{
                            flex: 1, padding: '12px 8px', borderRadius: 12,
                            border: `2px solid ${seatType === t ? 'var(--primary-light)' : 'var(--border)'}`,
                            background: seatType === t ? 'var(--primary-50)' : 'var(--bg)',
                            color: seatType === t ? 'var(--primary)' : 'var(--text-secondary)',
                            fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer',
                            textTransform: 'capitalize', transition: 'all 0.3s',
                          }}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* CTA Buttons */}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center', minWidth: 140 }}>
                    <FaSearch size={14} /> Book Ticket
                  </button>
                  <Link to="/pnr" className="btn-secondary" style={{
                    flex: 1, textDecoration: 'none', textAlign: 'center', minWidth: 120,
                    padding: '10px 16px', color: 'var(--primary-light)', borderColor: 'var(--border)',
                  }}>
                    <FaTicketAlt style={{ marginRight: 6 }} /> PNR Status
                  </Link>
                  <button
                    type="button"
                    onClick={() => toast.success('Charts feature is coming soon!')}
                    className="btn-secondary"
                    style={{ flex: 1, minWidth: 120, color: 'var(--primary-light)', borderColor: 'var(--border)' }}
                  >
                    <FaChartBar style={{ marginRight: 6 }} /> Charts
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right: Train Visual */}
          <div className="animate-slide-in-right" style={{ position: 'relative' }}>
            <div style={{
              borderRadius: 24, overflow: 'hidden', position: 'relative', height: 480,
              boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
            }}>
              {TRAIN_IMAGES.map((src, i) => (
                <img
                  key={src}
                  src={src}
                  alt="Modern Indian Train"
                  style={{
                    position: 'absolute', top: 0, left: 0,
                    width: '100%', height: '100%', objectFit: 'cover',
                    opacity: currentImageIdx === i ? 1 : 0,
                    transition: 'opacity 1s ease-in-out',
                    zIndex: currentImageIdx === i ? 1 : 0,
                  }}
                />
              ))}

              {/* Overlay gradient */}
              <div style={{
                position: 'absolute', bottom: 0, left: 0, right: 0, height: 160,
                background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
                zIndex: 10,
              }} />
              {/* Stats overlay */}
              <div style={{
                position: 'absolute', bottom: 20, left: 20, right: 20,
                display: 'flex', gap: 16, zIndex: 20,
              }}>
                {[
                  { icon: '🚂', label: 'Trains Daily', value: '13,000+' },
                  { icon: '👥', label: 'Passengers/Day', value: '23 Million' },
                  { icon: '🌐', label: 'Stations', value: '7,000+' },
                ].map((stat, i) => (
                  <div key={i} className="stat-box-hover" style={{
                    flex: 1, background: 'rgba(255,255,255,0.15)',
                    backdropFilter: 'blur(8px)', borderRadius: 12, padding: '12px 14px',
                    border: '1px solid rgba(255,255,255,0.3)',
                  }}>
                    <div style={{ fontSize: '1.1rem', marginBottom: 2 }}>{stat.icon}</div>
                    <div style={{ color: 'white', fontWeight: 800, fontSize: '1rem' }}>{stat.value}</div>
                    <div style={{ color: '#e2e8f0', fontSize: '0.7rem', fontWeight: 600 }}>{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Responsive override */}
        <style>{`
          @media (max-width: 900px) {
            div[style*="gridTemplateColumns: '1fr 1fr'"],
            div[style*="grid-template-columns"] {
              grid-template-columns: 1fr !important;
            }
          }
        `}</style>
      </div>

      {/* Features Section */}
      <div style={{
        maxWidth: 1280, margin: '0 auto', padding: '80px 24px',
      }}>
        <h2 style={{
          textAlign: 'center', fontSize: '2rem', fontWeight: 800,
          color: 'var(--text-primary)', marginBottom: 48,
        }}>
          Why Travel with <span style={{ color: 'var(--primary)' }}>RailBook</span>?
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 24 }}>
          {[
            { icon: <FaShieldAlt size={28} color="var(--accent-green)" />, title: 'Secure Booking', desc: 'End-to-end encrypted transactions with advanced fraud protection.' },
            { icon: <FaLock size={28} color="var(--accent-orange)" />, title: 'Verified Identity', desc: 'Multi-factor authentication and identity verification for safe travel.' },
            { icon: <FaClock size={28} color="var(--primary-light)" />, title: 'Real-time Updates', desc: 'Live train status, PNR tracking, and instant booking confirmations.' },
            { icon: <FaTicketAlt size={28} color="var(--accent-purple)" />, title: 'Easy Cancellation', desc: 'Hassle-free cancellations with quick refund processing.' },
          ].map((f, i) => (
            <div key={i} className="glass-card" style={{
              padding: 28, textAlign: 'center', background: 'var(--bg-card)',
              animationDelay: `${i * 0.1}s`,
            }}>
              <div style={{
                width: 56, height: 56, borderRadius: 14,
                background: 'var(--primary-50)', display: 'flex',
                alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
              }}>
                {f.icon}
              </div>
              <h3 style={{ fontWeight: 700, marginBottom: 8, color: 'var(--text-primary)' }}>{f.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer style={{
        background: 'var(--bg-card)', color: 'var(--text-secondary)', padding: '40px 24px',
        textAlign: 'center', fontSize: '0.875rem', borderTop: '1px solid var(--border)', transition: 'background-color 0.3s'
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <p style={{ marginBottom: 8 }}>
            <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>RailBook</span> — Indian Railway Ticket Booking System
          </p>
          <p>© {new Date().getFullYear()} RailBook. All rights reserved. Built with ❤️ for Indian Railways.</p>
        </div>
      </footer>
    </div>
  );
}
