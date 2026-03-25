import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaTrain, FaUser, FaEnvelope, FaPhone, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { firstName, lastName, email, phone, password, confirmPassword } = form;

    if (!firstName || !lastName || !email || !phone || !password) return toast.error('All fields are required.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast.error('Invalid email.');
    if (!/^\d{10}$/.test(phone)) return toast.error('Phone must be 10 digits.');
    if (password.length < 6) return toast.error('Password must be 6+ characters.');
    if (password !== confirmPassword) return toast.error('Passwords do not match.');

    setLoading(true);
    try {
      await register({ firstName, lastName, email, phone, password });
      toast.success('Account created! Welcome to RailBook.');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: 'firstName', icon: <FaUser />, label: 'First Name', type: 'text', placeholder: 'Rahul', half: true },
    { key: 'lastName', icon: <FaUser />, label: 'Last Name', type: 'text', placeholder: 'Sharma', half: true },
    { key: 'email', icon: <FaEnvelope />, label: 'Email', type: 'email', placeholder: 'rahul@example.com' },
    { key: 'phone', icon: <FaPhone />, label: 'Phone Number', type: 'tel', placeholder: '9876543210' },
    { key: 'password', icon: <FaLock />, label: 'Password', type: 'password', placeholder: '••••••' },
    { key: 'confirmPassword', icon: <FaLock />, label: 'Confirm Password', type: 'password', placeholder: '••••••' },
  ];

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <div style={{
        minHeight: 'calc(100vh - 64px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg)',
        padding: 24,
      }}>
        <div className="glass-card animate-fade-in-up" style={{
          padding: 40, width: '100%', maxWidth: 520,
          background: 'var(--bg-card)',
        }}>
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{
              width: 64, height: 64, borderRadius: 16, margin: '0 auto 16px',
              background: 'linear-gradient(135deg, var(--primary), var(--primary-light))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <FaTrain size={28} color="white" />
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>Create Account</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Join RailBook and start booking</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {fields.map(f => (
                <div key={f.key} style={{ marginBottom: 12, gridColumn: f.half ? 'auto' : '1 / -1' }}>
                  <label className="input-label" style={{ color: 'var(--text-secondary)' }}>{f.label}</label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b', fontSize: 13 }}>
                      {f.icon}
                    </span>
                    <input
                      type={f.type === 'password' ? (showPass ? 'text' : 'password') : f.type}
                      value={form[f.key]}
                      onChange={e => update(f.key, e.target.value)}
                      placeholder={f.placeholder}
                      className="input-field"
                      style={{ paddingLeft: 38, background: 'var(--bg)', color: 'var(--text-primary)', border: '2px solid var(--border)' }}
                    />
                    {f.key === 'password' && (
                      <button type="button" onClick={() => setShowPass(!showPass)} style={{
                        position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                        background: 'none', border: 'none', color: '#64748b', cursor: 'pointer',
                      }}>
                        {showPass ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button type="submit" className="btn-primary" disabled={loading} style={{
              width: '100%', justifyContent: 'center', padding: '14px 24px', fontSize: '1rem', marginTop: 8,
            }}>
              {loading ? <div className="spinner" style={{ width: 20, height: 20 }} /> : 'Create Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 20, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#60a5fa', fontWeight: 700, textDecoration: 'none' }}>Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
