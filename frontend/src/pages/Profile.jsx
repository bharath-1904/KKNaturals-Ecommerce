import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { profileAPI } from '../services/api';
import { toast } from 'react-toastify';
import BackButton from '../components/BackButton';
import './Profile.css';

export default function Profile() {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [saving, setSaving] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await profileAPI.update(form);
      toast.success('Profile updated!');
    } catch { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passForm.newPassword !== passForm.confirm) { toast.error('Passwords do not match'); return; }
    setSaving(true);
    try {
      await profileAPI.changePassword({ currentPassword: passForm.currentPassword, newPassword: passForm.newPassword });
      toast.success('Password changed!');
      setPassForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  return (
    <div className="container page">
      <BackButton />
      <div className="profile-layout">
        {/* Sidebar */}
        <div className="profile-sidebar">
          <div className="profile-avatar-section">
            <div className="profile-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
            <div className="profile-name">{user?.name}</div>
            <div className="profile-email">{user?.email}</div>
            {user?.role === 'admin' && <span className="badge badge-primary">Admin</span>}
          </div>
          <nav className="profile-nav">
            {[['profile','👤','My Profile'],['password','🔒','Change Password'],['addresses','📍','Addresses']].map(([key, icon, label]) => (
              <button key={key} className={`profile-nav-btn ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>
                {icon} {label}
              </button>
            ))}
            <button className="profile-nav-btn danger" onClick={logout}>🚪 Logout</button>
          </nav>
        </div>

        {/* Content */}
        <div className="profile-content">
          {tab === 'profile' && (
            <div className="card" style={{ padding: 24 }}>
              <h3 className="section-title" style={{ marginBottom: 20 }}>My Profile</h3>
              <form onSubmit={handleUpdateProfile}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Email (cannot be changed)</label>
                  <input className="form-input" value={user?.email} disabled style={{ opacity: 0.6 }} />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input className="form-input" type="tel" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
                </div>
                <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
              </form>
            </div>
          )}

          {tab === 'password' && (
            <div className="card" style={{ padding: 24 }}>
              <h3 className="section-title" style={{ marginBottom: 20 }}>Change Password</h3>
              <form onSubmit={handleChangePassword}>
                {[['currentPassword','Current Password'],['newPassword','New Password'],['confirm','Confirm New Password']].map(([key, label]) => (
                  <div key={key} className="form-group">
                    <label className="form-label">{label}</label>
                    <input className="form-input" type="password" value={passForm[key]} onChange={e => setPassForm({...passForm, [key]: e.target.value})} required />
                  </div>
                ))}
                <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Changing...' : 'Change Password'}</button>
              </form>
            </div>
          )}

          {tab === 'addresses' && (
            <div className="card" style={{ padding: 24 }}>
              <h3 className="section-title" style={{ marginBottom: 16 }}>My Addresses</h3>
              <p style={{ color: '#8E9AAB', fontSize: 13 }}>Manage your delivery addresses from the Checkout page when placing an order.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
