import { useState, useEffect } from 'react';
import { FaTicketAlt, FaSearch, FaCheck, FaTimes, FaTrash, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const STATUS_FILTERS = ['all', 'confirmed', 'waiting', 'cancelled', 'completed'];

export default function TicketManagement() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');

  const load = () => {
    setLoading(true);
    api.get('/admin/bookings', { params: { status: filter, page, limit: 8, search } })
      .then(res => {
        setBookings(res.data.bookings);
        setTotalPages(res.data.pages);
      })
      .catch(() => toast.error('Failed to load bookings.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter, page]);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/admin/bookings/${id}`, { status });
      toast.success(`Booking ${status}`);
      load();
    } catch { toast.error('Update failed.'); }
  };

  const deleteBooking = async (id) => {
    if (!confirm('Delete this booking permanently?')) return;
    try {
      await api.delete(`/admin/bookings/${id}`);
      toast.success('Booking deleted.');
      load();
    } catch { toast.error('Delete failed.'); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <FaTicketAlt color="var(--primary)" /> Ticket Management
        </h1>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <FaSearch style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={13} />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && load()}
              className="input-field" placeholder="Search..."
              style={{ paddingLeft: 34, width: 200, padding: '8px 12px 8px 34px' }}
            />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {STATUS_FILTERS.map(s => (
          <button key={s} onClick={() => { setFilter(s); setPage(1); }}
            style={{
              padding: '8px 18px', borderRadius: 50, border: 'none', fontWeight: 700,
              fontSize: '0.8rem', cursor: 'pointer', textTransform: 'capitalize',
              background: filter === s ? 'var(--primary)' : 'var(--bg-card)',
              color: filter === s ? 'white' : 'var(--text-secondary)',
              border: `2px solid ${filter === s ? 'var(--primary)' : 'var(--border)'}`,
              transition: 'all 0.2s',
            }}>
            {s}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div className="loading-shimmer" style={{ height: 400, borderRadius: 16 }} />
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>PNR</th>
                <th>Passenger</th>
                <th>Train</th>
                <th>Route</th>
                <th>Class</th>
                <th>Fare</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length === 0 ? (
                <tr><td colSpan="8" style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No bookings found</td></tr>
              ) : bookings.map(b => (
                <tr key={b._id}>
                  <td style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.8rem' }}>{b.pnr}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{b.user?.firstName} {b.user?.lastName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{b.user?.email}</div>
                  </td>
                  <td style={{ fontSize: '0.85rem' }}>{b.train?.name}</td>
                  <td style={{ fontSize: '0.85rem' }}>{b.from} → {b.to}</td>
                  <td><span className="badge badge-completed">{b.class}</span></td>
                  <td style={{ fontWeight: 700 }}>₹{b.totalFare?.toLocaleString('en-IN')}</td>
                  <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {b.status !== 'confirmed' && b.status !== 'completed' && (
                        <button onClick={() => updateStatus(b._id, 'confirmed')} title="Approve"
                          style={{ background: '#dcfce7', border: 'none', borderRadius: 8, padding: '6px 8px', cursor: 'pointer', color: '#166534' }}>
                          <FaCheck size={12} />
                        </button>
                      )}
                      {b.status !== 'cancelled' && (
                        <button onClick={() => updateStatus(b._id, 'cancelled')} title="Cancel"
                          style={{ background: '#fee2e2', border: 'none', borderRadius: 8, padding: '6px 8px', cursor: 'pointer', color: '#991b1b' }}>
                          <FaTimes size={12} />
                        </button>
                      )}
                      <button onClick={() => deleteBooking(b._id)} title="Delete"
                        style={{ background: '#fef2f2', border: 'none', borderRadius: 8, padding: '6px 8px', cursor: 'pointer', color: '#dc2626' }}>
                        <FaTrash size={11} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 20, alignItems: 'center' }}>
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="btn-secondary" style={{ padding: '8px 14px' }}>
            <FaChevronLeft size={12} />
          </button>
          <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
            Page {page} of {totalPages}
          </span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
            className="btn-secondary" style={{ padding: '8px 14px' }}>
            <FaChevronRight size={12} />
          </button>
        </div>
      )}
    </div>
  );
}
