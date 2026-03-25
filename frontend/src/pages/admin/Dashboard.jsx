import { useState, useEffect } from 'react';
import { FaChartLine, FaRupeeSign, FaUsers, FaTimesCircle, FaTicketAlt } from 'react-icons/fa';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats')
      .then(res => setStats(res.data))
      .catch(() => toast.error('Failed to load stats.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 28, color: 'var(--text-primary)' }}>Dashboard</h1>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, marginBottom: 28 }}>
          {[1,2,3,4].map(i => <div key={i} className="loading-shimmer" style={{ height: 120, borderRadius: 16 }} />)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {[1,2].map(i => <div key={i} className="loading-shimmer" style={{ height: 300, borderRadius: 16 }} />)}
        </div>
      </div>
    );
  }

  const cards = [
    { icon: <FaTicketAlt size={22} />, label: 'Total Bookings', value: stats?.totalBookings || 0, color: '#3b82f6', bgGrad: 'linear-gradient(135deg, #3b82f6, #60a5fa)' },
    { icon: <FaRupeeSign size={22} />, label: 'Revenue', value: `₹${(stats?.revenue || 0).toLocaleString('en-IN')}`, color: '#22c55e', bgGrad: 'linear-gradient(135deg, #22c55e, #4ade80)' },
    { icon: <FaUsers size={22} />, label: 'Active Users', value: stats?.activeUsers || 0, color: '#a855f7', bgGrad: 'linear-gradient(135deg, #a855f7, #c084fc)' },
    { icon: <FaTimesCircle size={22} />, label: 'Cancelled', value: stats?.cancelledBookings || 0, color: '#ef4444', bgGrad: 'linear-gradient(135deg, #ef4444, #f87171)' },
  ];

  const chartData = stats?.monthlyBookings?.map(m => ({
    month: m._id,
    bookings: m.count,
    revenue: m.revenue,
  })) || [];

  return (
    <div>
      <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 28, color: 'var(--text-primary)' }}>
        <FaChartLine style={{ marginRight: 10, color: 'var(--primary)' }} /> Dashboard
      </h1>

      {/* Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, marginBottom: 32 }}>
        {cards.map((card, i) => (
          <div key={i} className="glass-card animate-fade-in-up" style={{
            padding: 24, animationDelay: `${i * 0.1}s`, position: 'relative', overflow: 'hidden',
          }}>
            <div style={{ position: 'absolute', top: -10, right: -10, width: 80, height: 80, borderRadius: '50%', background: card.bgGrad, opacity: 0.12 }} />
            <div style={{
              width: 48, height: 48, borderRadius: 14, background: card.bgGrad,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', marginBottom: 14,
            }}>
              {card.icon}
            </div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
              {card.label}
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--text-primary)' }}>
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Bookings Trend */}
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20, color: 'var(--text-primary)' }}>Booking Trends</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
              <YAxis stroke="var(--text-muted)" fontSize={12} />
              <Tooltip
                contentStyle={{
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                }}
              />
              <Area type="monotone" dataKey="bookings" stroke="#3b82f6" fillOpacity={1} fill="url(#colorBookings)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue Chart */}
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20, color: 'var(--text-primary)' }}>Revenue Overview</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
              <YAxis stroke="var(--text-muted)" fontSize={12} />
              <Tooltip
                contentStyle={{
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                }}
                formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']}
              />
              <Bar dataKey="revenue" fill="url(#colorRevenue)" radius={[8, 8, 0, 0]} />
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22c55e" />
                  <stop offset="100%" stopColor="#4ade80" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          div[style*="grid-template-columns: 1fr 1fr"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
