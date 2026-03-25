import { useState, useEffect } from 'react';
import { FaUsers, FaSearch, FaEdit, FaTrash, FaSave, FaTimes, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['active', 'inactive', 'banned', 'suspended'];
const ROLE_OPTIONS = ['user', 'admin'];

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const load = () => {
    setLoading(true);
    api.get('/admin/users', { params: { status: filterStatus, page, limit: 8, search } })
      .then(res => {
        setUsers(res.data.users);
        setTotalPages(res.data.pages);
      })
      .catch(() => toast.error('Failed to load users.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filterStatus, page]);

  const startEdit = (user) => {
    setEditingId(user._id);
    setEditForm({ firstName: user.firstName, lastName: user.lastName, email: user.email, phone: user.phone, status: user.status, role: user.role });
  };

  const cancelEdit = () => { setEditingId(null); setEditForm({}); };

  const saveEdit = async (id) => {
    try {
      await api.patch(`/admin/users/${id}`, editForm);
      toast.success('User updated.');
      setEditingId(null);
      load();
    } catch { toast.error('Update failed.'); }
  };

  const deleteUser = async (id) => {
    if (!confirm('Delete this user and all their bookings?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('User deleted.');
      load();
    } catch { toast.error('Delete failed.'); }
  };

  const changeRole = async (id, role) => {
    try {
      await api.patch(`/admin/users/${id}`, { role });
      toast.success(`Role changed to ${role}.`);
      load();
    } catch { toast.error('Failed to change role.'); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <FaUsers color="var(--primary)" /> User Management
        </h1>
        <div style={{ position: 'relative' }}>
          <FaSearch style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={13} />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && load()}
            className="input-field" placeholder="Search users..."
            style={{ paddingLeft: 34, width: 220, padding: '8px 12px 8px 34px' }}
          />
        </div>
      </div>

      {/* Status Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {['all', ...STATUS_OPTIONS].map(s => (
          <button key={s} onClick={() => { setFilterStatus(s); setPage(1); }}
            style={{
              padding: '8px 18px', borderRadius: 50, fontWeight: 700, cursor: 'pointer',
              fontSize: '0.8rem', textTransform: 'capitalize', transition: 'all 0.2s',
              background: filterStatus === s ? 'var(--primary)' : 'var(--bg-card)',
              color: filterStatus === s ? 'white' : 'var(--text-secondary)',
              border: `2px solid ${filterStatus === s ? 'var(--primary)' : 'var(--border)'}`,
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
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No users found</td></tr>
              ) : users.map(u => (
                <tr key={u._id}>
                  <td>
                    {editingId === u._id ? (
                      <div style={{ display: 'flex', gap: 4 }}>
                        <input className="input-field" value={editForm.firstName}
                          onChange={e => setEditForm(p => ({ ...p, firstName: e.target.value }))}
                          style={{ padding: '6px 8px', fontSize: '0.8rem', width: 80 }} />
                        <input className="input-field" value={editForm.lastName}
                          onChange={e => setEditForm(p => ({ ...p, lastName: e.target.value }))}
                          style={{ padding: '6px 8px', fontSize: '0.8rem', width: 80 }} />
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: 8,
                          background: `linear-gradient(135deg, hsl(${u.firstName.charCodeAt(0) * 3}, 60%, 55%), hsl(${u.firstName.charCodeAt(0) * 3 + 40}, 60%, 65%))`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: 'white', fontWeight: 800, fontSize: '0.75rem', flexShrink: 0,
                        }}>
                          {u.firstName[0]}{u.lastName[0]}
                        </div>
                        <span style={{ fontWeight: 600 }}>{u.firstName} {u.lastName}</span>
                      </div>
                    )}
                  </td>
                  <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{u.email}</td>
                  <td style={{ fontSize: '0.85rem' }}>{u.phone}</td>
                  <td>
                    {editingId === u._id ? (
                      <select className="input-field" value={editForm.status}
                        onChange={e => setEditForm(p => ({ ...p, status: e.target.value }))}
                        style={{ padding: '6px 8px', fontSize: '0.8rem', width: 110 }}>
                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    ) : (
                      <span className={`badge badge-${u.status}`}>{u.status}</span>
                    )}
                  </td>
                  <td>
                    {editingId === u._id ? (
                      <select className="input-field" value={editForm.role}
                        onChange={e => setEditForm(p => ({ ...p, role: e.target.value }))}
                        style={{ padding: '6px 8px', fontSize: '0.8rem', width: 90 }}>
                        {ROLE_OPTIONS.map(r => <option key={r} value={r}>{r}</option>)}
                      </select>
                    ) : (
                      <span className={`badge badge-${u.role}`}>{u.role}</span>
                    )}
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {new Date(u.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {editingId === u._id ? (
                        <>
                          <button onClick={() => saveEdit(u._id)} title="Save"
                            style={{ background: '#dcfce7', border: 'none', borderRadius: 8, padding: '6px 8px', cursor: 'pointer', color: '#166534' }}>
                            <FaSave size={12} />
                          </button>
                          <button onClick={cancelEdit} title="Cancel"
                            style={{ background: '#fee2e2', border: 'none', borderRadius: 8, padding: '6px 8px', cursor: 'pointer', color: '#991b1b' }}>
                            <FaTimes size={12} />
                          </button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => startEdit(u)} title="Edit"
                            style={{ background: '#dbeafe', border: 'none', borderRadius: 8, padding: '6px 8px', cursor: 'pointer', color: '#1e40af' }}>
                            <FaEdit size={12} />
                          </button>
                          <button onClick={() => deleteUser(u._id)} title="Delete"
                            style={{ background: '#fee2e2', border: 'none', borderRadius: 8, padding: '6px 8px', cursor: 'pointer', color: '#dc2626' }}>
                            <FaTrash size={11} />
                          </button>
                        </>
                      )}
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
