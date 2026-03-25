import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { FaUser, FaPlus, FaMinus, FaRupeeSign } from 'react-icons/fa';
import api from '../utils/api';
import Navbar from '../components/Navbar';
import StarRating from '../components/StarRating';
import Captcha from '../components/Captcha';
import toast from 'react-hot-toast';

export default function BookingForm() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const trainId = searchParams.get('trainId');
  const travelClass = searchParams.get('class') || 'SL';
  const from = searchParams.get('from') || '';
  const to = searchParams.get('to') || '';
  const date = searchParams.get('date') || '';

  const [train, setTrain] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [rating, setRating] = useState(0);

  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    departureDate: date, returnDate: '', pickupAddress: '', destAddress: '',
  });

  const [passengers, setPassengers] = useState([{ name: '', age: '', gender: 'male' }]);

  useEffect(() => {
    if (trainId) {
      api.get(`/trains/${trainId}`)
        .then(res => setTrain(res.data.train))
        .catch(() => toast.error('Failed to load train.'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [trainId]);

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const addPassenger = () => {
    if (passengers.length < 6) {
      setPassengers(prev => [...prev, { name: '', age: '', gender: 'male' }]);
    }
  };

  const removePassenger = () => {
    if (passengers.length > 1) {
      setPassengers(prev => prev.slice(0, -1));
    }
  };

  const updatePassenger = (idx, field, value) => {
    setPassengers(prev => prev.map((p, i) => i === idx ? { ...p, [field]: value } : p));
  };

  const classInfo = train?.classes?.find(c => c.type === travelClass);
  const totalFare = classInfo ? classInfo.fare * passengers.length : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!captchaVerified) return toast.error('Please verify the CAPTCHA.');
    if (!form.firstName || !form.email || !form.phone) return toast.error('Fill in contact details.');
    if (passengers.some(p => !p.name || !p.age)) return toast.error('Fill in all passenger details.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return toast.error('Invalid email.');
    if (!/^\d{10}$/.test(form.phone)) return toast.error('Phone must be 10 digits.');

    setSubmitting(true);
    try {
      const res = await api.post('/bookings', {
        trainId,
        passengers: passengers.map(p => ({ ...p, age: parseInt(p.age) })),
        class: travelClass,
        seatType: 'general',
        journeyDate: form.departureDate || new Date().toISOString(),
        from, to,
        email: form.email,
        phone: form.phone,
        rating,
      });
      toast.success(`Booking confirmed! PNR: ${res.data.booking.pnr}`);
      navigate('/my-bookings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
        <Navbar />
        <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
          <div className="spinner" style={{ width: 48, height: 48 }} />
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 8, color: 'var(--text-primary)' }}>
          Complete Your Booking
        </h1>
        {train && (
          <p style={{ color: 'var(--text-secondary)', marginBottom: 28 }}>
            {train.name} ({train.trainNumber}) • {from} → {to} • Class: {travelClass}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {/* Contact Details */}
            <div className="glass-card" style={{ padding: 24, gridColumn: '1 / -1' }}>
              <h3 style={{ fontWeight: 700, marginBottom: 16, color: 'var(--text-primary)' }}>Contact Details</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label className="input-label">First Name</label>
                  <input className="input-field" value={form.firstName} onChange={e => update('firstName', e.target.value)} placeholder="Rahul" />
                </div>
                <div>
                  <label className="input-label">Last Name</label>
                  <input className="input-field" value={form.lastName} onChange={e => update('lastName', e.target.value)} placeholder="Sharma" />
                </div>
                <div>
                  <label className="input-label">Email</label>
                  <input type="email" className="input-field" value={form.email} onChange={e => update('email', e.target.value)} placeholder="rahul@example.com" />
                </div>
                <div>
                  <label className="input-label">Phone</label>
                  <input type="tel" className="input-field" value={form.phone} onChange={e => update('phone', e.target.value)} placeholder="9876543210" />
                </div>
              </div>
            </div>

            {/* Journey Details */}
            <div className="glass-card" style={{ padding: 24 }}>
              <h3 style={{ fontWeight: 700, marginBottom: 16, color: 'var(--text-primary)' }}>Journey Details</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label className="input-label">Departure Date</label>
                  <input type="date" className="input-field" value={form.departureDate} onChange={e => update('departureDate', e.target.value)} />
                </div>
                <div>
                  <label className="input-label">Return Date (Optional)</label>
                  <input type="date" className="input-field" value={form.returnDate} onChange={e => update('returnDate', e.target.value)} />
                </div>
                <div>
                  <label className="input-label">Pickup Address</label>
                  <input className="input-field" value={form.pickupAddress} onChange={e => update('pickupAddress', e.target.value)} placeholder="Home address" />
                </div>
                <div>
                  <label className="input-label">Destination Address</label>
                  <input className="input-field" value={form.destAddress} onChange={e => update('destAddress', e.target.value)} placeholder="Hotel address" />
                </div>
              </div>
            </div>

            {/* Passenger Details */}
            <div className="glass-card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Passengers ({passengers.length})</h3>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" onClick={removePassenger} disabled={passengers.length <= 1}
                    style={{
                      width: 36, height: 36, borderRadius: 10, border: '2px solid var(--border)',
                      background: 'var(--bg)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'var(--text-secondary)', transition: 'all 0.2s',
                      opacity: passengers.length <= 1 ? 0.4 : 1,
                    }}>
                    <FaMinus size={12} />
                  </button>
                  <span style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--primary-50)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: 'var(--primary)' }}>
                    {passengers.length}
                  </span>
                  <button type="button" onClick={addPassenger} disabled={passengers.length >= 6}
                    style={{
                      width: 36, height: 36, borderRadius: 10, border: 'none',
                      background: 'linear-gradient(135deg, var(--primary), var(--primary-light))',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'white', transition: 'all 0.2s',
                      opacity: passengers.length >= 6 ? 0.4 : 1,
                    }}>
                    <FaPlus size={12} />
                  </button>
                </div>
              </div>

              {passengers.map((p, idx) => (
                <div key={idx} style={{
                  padding: 14, borderRadius: 12, border: '1px solid var(--border)',
                  marginBottom: 10, background: 'var(--bg)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                    <FaUser size={12} color="var(--primary)" />
                    <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)' }}>Passenger {idx + 1}</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 8 }}>
                    <input className="input-field" value={p.name} onChange={e => updatePassenger(idx, 'name', e.target.value)}
                      placeholder="Full Name" style={{ padding: '10px 12px', fontSize: '0.85rem' }} />
                    <input type="number" className="input-field" value={p.age} onChange={e => updatePassenger(idx, 'age', e.target.value)}
                      placeholder="Age" min="1" max="120" style={{ padding: '10px 12px', fontSize: '0.85rem' }} />
                    <select className="input-field" value={p.gender} onChange={e => updatePassenger(idx, 'gender', e.target.value)}
                      style={{ padding: '10px 12px', fontSize: '0.85rem' }}>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>

            {/* CAPTCHA + Rating + Summary */}
            <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* CAPTCHA */}
              <div className="glass-card" style={{ padding: 24 }}>
                <h3 style={{ fontWeight: 700, marginBottom: 14, color: 'var(--text-primary)' }}>Security Verification</h3>
                <Captcha onVerify={setCaptchaVerified} />
              </div>

              {/* Star Rating */}
              <div className="glass-card" style={{ padding: 24 }}>
                <h3 style={{ fontWeight: 700, marginBottom: 14, color: 'var(--text-primary)' }}>Rate Your Experience</h3>
                <StarRating rating={rating} onRate={setRating} size={32} />
              </div>

              {/* Summary & Submit */}
              <div className="glass-card" style={{
                padding: 24, background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
                color: 'white',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
                  <div>
                    <div style={{ fontSize: '0.85rem', opacity: 0.8, marginBottom: 4 }}>Total Fare</div>
                    <div style={{ fontSize: '2rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <FaRupeeSign size={20} />{totalFare.toLocaleString('en-IN')}
                    </div>
                    <div style={{ fontSize: '0.8rem', opacity: 0.7, marginTop: 2 }}>
                      {passengers.length} passenger{passengers.length > 1 ? 's' : ''} × ₹{classInfo?.fare || 0}
                    </div>
                  </div>
                  <button type="submit" className="btn-primary" disabled={submitting} style={{
                    background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)',
                    border: '2px solid rgba(255,255,255,0.3)',
                    padding: '16px 40px', fontSize: '1.05rem',
                  }}>
                    {submitting ? <div className="spinner" style={{ width: 22, height: 22, borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }} /> : 'Confirm & Pay'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
