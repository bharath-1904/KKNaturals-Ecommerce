import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authAPI } from '../services/api';
import { toast } from 'react-toastify';
import './Auth.css';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [form, setForm] = useState({ newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [showPass, setShowPass] = useState(false);

  useEffect(() => {
    if (!token) {
      toast.error('Invalid or missing reset link.');
    }
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      toast.error('Passwords do not match!');
      return;
    }
    if (form.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      await authAPI.resetPassword({ token, newPassword: form.newPassword });
      setDone(true);
      toast.success('Password reset successful!');
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">❌</div>
            <h2>Invalid Link</h2>
            <p>This password reset link is invalid or has expired.</p>
          </div>
          <Link to="/forgot-password" className="btn btn-primary btn-full">Request New Link →</Link>
          <div className="auth-footer" style={{ marginTop: 16 }}>
            <Link to="/login">Back to Login</Link>
          </div>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">✅</div>
            <h2>Password Reset!</h2>
            <p>Your password has been changed successfully.</p>
          </div>
          <div className="forgot-success">
            <p style={{ textAlign: 'center', color: '#555', marginBottom: 20 }}>
              You will be redirected to login in a moment...
            </p>
            <Link to="/login" className="btn btn-primary btn-full">Login Now →</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <img src="/logo.png" alt="KKNaturals Logo" style={{ width: 120, height: 'auto', marginBottom: 20, display: 'block', margin: '0 auto' }} />
          <h2>Set New Password</h2>
          <p>Choose a strong new password for your account</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <div style={{ position: 'relative' }}>
              <input
                className="form-input"
                type={showPass ? 'text' : 'password'}
                placeholder="Minimum 6 characters"
                value={form.newPassword}
                onChange={e => setForm({ ...form, newPassword: e.target.value })}
                required
                style={{ paddingRight: 48 }}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 18 }}
              >
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>

            {/* Password strength indicator */}
            {form.newPassword && (
              <div style={{ marginTop: 6 }}>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[1,2,3,4].map(i => (
                    <div key={i} style={{
                      flex: 1, height: 4, borderRadius: 4,
                      background: form.newPassword.length >= i * 3
                        ? i <= 1 ? '#EF4444' : i === 2 ? '#F97316' : i === 3 ? '#EAB308' : '#22C55E'
                        : '#E5E7EB'
                    }} />
                  ))}
                </div>
                <p style={{ fontSize: 11, color: '#888', marginTop: 4 }}>
                  {form.newPassword.length < 4 ? 'Weak' : form.newPassword.length < 7 ? 'Fair' : form.newPassword.length < 10 ? 'Good' : 'Strong'} password
                </p>
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Confirm New Password</label>
            <input
              className="form-input"
              type={showPass ? 'text' : 'password'}
              placeholder="Re-enter your new password"
              value={form.confirmPassword}
              onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
              required
            />
            {form.confirmPassword && form.newPassword !== form.confirmPassword && (
              <p style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>⚠️ Passwords do not match</p>
            )}
            {form.confirmPassword && form.newPassword === form.confirmPassword && (
              <p style={{ color: '#22C55E', fontSize: 12, marginTop: 4 }}>✅ Passwords match</p>
            )}
          </div>

          <button
            className="btn btn-primary btn-full"
            type="submit"
            disabled={loading || !form.newPassword || form.newPassword !== form.confirmPassword}
          >
            {loading ? 'Resetting...' : '🔒 Reset Password'}
          </button>
        </form>

        <div className="auth-footer" style={{ marginTop: 16 }}>
          <Link to="/login">Back to Login</Link>
        </div>
      </div>
    </div>
  );
}
