import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

const EMPTY_FORM = { name: '', email: '', phone: '', role: 'user' };

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');

  // Edit modal
  const [editUser,   setEditUser]   = useState(null);
  const [editForm,   setEditForm]   = useState(EMPTY_FORM);
  const [editSaving, setEditSaving] = useState(false);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    adminAPI.getUsers()
      .then(res => setUsers(res.data.users))
      .finally(() => setLoading(false));
  }, []);

  /* ── Filtered list ── */
  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  /* ── Role toggle ── */
  const toggleRole = async (u) => {
    const newRole = u.role === 'admin' ? 'user' : 'admin';
    try {
      await adminAPI.updateUserRole(u.id, newRole);
      setUsers(prev => prev.map(x => x.id === u.id ? { ...x, role: newRole } : x));
      toast.success(`${u.name} is now ${newRole}`);
    } catch { toast.error('Failed to update role'); }
  };

  /* ── Open edit modal ── */
  const openEdit = (u) => {
    setEditUser(u);
    setEditForm({ name: u.name, email: u.email, phone: u.phone || '', role: u.role });
  };

  /* ── Save edit ── */
  const handleEditSave = async (e) => {
    e.preventDefault();
    if (!editForm.name.trim() || !editForm.email.trim()) {
      toast.error('Name and email are required');
      return;
    }
    setEditSaving(true);
    try {
      const res = await adminAPI.updateUser(editUser.id, editForm);
      setUsers(prev => prev.map(x => x.id === editUser.id ? res.data.user : x));
      toast.success('User updated successfully!');
      setEditUser(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user');
    } finally {
      setEditSaving(false);
    }
  };

  /* ── Delete ── */
  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await adminAPI.deleteUser(deleteTarget.id);
      setUsers(prev => prev.filter(x => x.id !== deleteTarget.id));
      toast.success(`${deleteTarget.name} deleted successfully`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    } finally {
      setDeleteLoading(false);
    }
  };

  const avatarColor = (name) => {
    const colors = ['#1a6e38','#2563eb','#7c3aed','#db2777','#d97706','#0891b2'];
    return colors[name.charCodeAt(0) % colors.length];
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Users 👥</h1>
          <p className="admin-page-subtitle">Manage all registered users</p>
        </div>
        <div style={{ fontSize: 13, color: '#8E9AAB', alignSelf: 'center' }}>{filtered.length} users</div>
      </div>

      {/* Search */}
      <div className="admin-toolbar">
        <div className="admin-search">
          <span>🔍</span>
          <input
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      {loading ? <div className="spinner" /> : (
        <div className="card">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: 32, color: '#aaa' }}>No users found</td></tr>
                )}
                {filtered.map(u => (
                  <tr key={u.id}>
                    {/* User info */}
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 36, height: 36, borderRadius: '50%',
                          background: avatarColor(u.name),
                          color: '#fff', display: 'flex', alignItems: 'center',
                          justifyContent: 'center', fontWeight: 800, fontSize: 15, flexShrink: 0,
                        }}>
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 13 }}>{u.name}</div>
                          <div style={{ fontSize: 11, color: '#8E9AAB' }}>{u.email}</div>
                        </div>
                      </div>
                    </td>

                    <td style={{ fontSize: 12, color: '#8E9AAB' }}>{u.phone || '—'}</td>

                    <td>
                      <span className={`badge ${u.role === 'admin' ? 'badge-primary' : 'badge-success'}`}>
                        {u.role}
                      </span>
                    </td>

                    <td style={{ fontSize: 12, color: '#8E9AAB' }}>
                      {new Date(u.created_at).toLocaleDateString('en-IN')}
                    </td>

                    {/* Actions */}
                    <td>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        {/* Edit */}
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => openEdit(u)}
                          style={{ padding: '5px 14px', fontSize: 12 }}
                        >
                          ✏️ Edit
                        </button>

                        {/* Role toggle */}
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => toggleRole(u)}
                          style={{ padding: '5px 14px', fontSize: 12 }}
                          disabled={u.id === currentUser?.id}
                          title={u.id === currentUser?.id ? 'Cannot change your own role' : ''}
                        >
                          {u.role === 'admin' ? '👤 Make User' : '🛠️ Make Admin'}
                        </button>

                        {/* Delete */}
                        {u.id !== currentUser?.id && u.role !== 'admin' && (
                          <button
                            onClick={() => setDeleteTarget(u)}
                            style={{
                              padding: '5px 12px', fontSize: 12, fontWeight: 600,
                              background: '#fff1f2', color: '#e11d48', border: '1px solid #fca5a5',
                              borderRadius: 8, cursor: 'pointer',
                            }}
                          >
                            🗑️ Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Edit Modal ── */}
      {editUser && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, padding: 16,
        }}>
          <div style={{
            background: '#fff', borderRadius: 18, padding: 32,
            width: '100%', maxWidth: 480, boxShadow: '0 24px 60px rgba(0,0,0,0.18)',
          }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#1a1d2e' }}>✏️ Edit User</div>
                <div style={{ fontSize: 12, color: '#aaa', marginTop: 2 }}>Update user information</div>
              </div>
              <button onClick={() => setEditUser(null)}
                style={{ background: '#f3f4f6', border: 'none', borderRadius: 8, width: 34, height: 34, cursor: 'pointer', fontSize: 16, color: '#666' }}>
                ✕
              </button>
            </div>

            <form onSubmit={handleEditSave}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" value={editForm.name}
                    onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))}
                    placeholder="Enter full name" required />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input className="form-input" type="email" value={editForm.email}
                    onChange={e => setEditForm(p => ({ ...p, email: e.target.value }))}
                    placeholder="Enter email" required />
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input className="form-input" value={editForm.phone}
                    onChange={e => setEditForm(p => ({ ...p, phone: e.target.value }))}
                    placeholder="Enter phone number" />
                </div>

                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select className="form-input" value={editForm.role}
                    onChange={e => setEditForm(p => ({ ...p, role: e.target.value }))}>
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                  <button type="button" onClick={() => setEditUser(null)}
                    style={{ flex: 1, padding: '11px 0', background: '#f3f4f6', border: 'none', borderRadius: 10, fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>
                    Cancel
                  </button>
                  <button type="submit" disabled={editSaving}
                    style={{ flex: 2, padding: '11px 0', background: '#1a6e38', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 800, cursor: 'pointer', fontSize: 14 }}>
                    {editSaving ? 'Saving...' : '💾 Save Changes'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirm Modal ── */}
      {deleteTarget && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, padding: 16,
        }}>
          <div style={{
            background: '#fff', borderRadius: 18, padding: 32,
            width: '100%', maxWidth: 400, boxShadow: '0 24px 60px rgba(0,0,0,0.18)',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🗑️</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#1a1d2e', marginBottom: 8 }}>Delete User?</div>
            <div style={{ fontSize: 14, color: '#666', marginBottom: 6 }}>
              You are about to permanently delete:
            </div>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#e11d48', marginBottom: 4 }}>{deleteTarget.name}</div>
            <div style={{ fontSize: 12, color: '#aaa', marginBottom: 22 }}>{deleteTarget.email}</div>
            <div style={{
              background: '#fff1f2', border: '1px solid #fca5a5', borderRadius: 10,
              padding: '10px 16px', fontSize: 13, color: '#b91c1c', marginBottom: 24,
            }}>
              ⚠️ This action cannot be undone. All data for this user will be removed.
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setDeleteTarget(null)}
                style={{ flex: 1, padding: '11px 0', background: '#f3f4f6', border: 'none', borderRadius: 10, fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>
                Cancel
              </button>
              <button onClick={handleDelete} disabled={deleteLoading}
                style={{ flex: 1, padding: '11px 0', background: '#e11d48', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 800, cursor: 'pointer', fontSize: 14 }}>
                {deleteLoading ? 'Deleting...' : '🗑️ Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
