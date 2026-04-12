import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './Auth.css';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form);
      setError('');
      toast.success(`Welcome back, ${user.name}! 👋`);
      navigate(user.role === 'admin' ? '/admin' : from, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <img src="/logo.png" alt="KKNaturals Logo" style={{ width: 120, height: 'auto', marginBottom: 20, display: 'block', margin: '0 auto' }} />
          <h2>Welcome Back!</h2>
          <p>Login to continue shopping</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{
            background: '#fff0f0',
            border: '1px solid #ffb3b3',
            color: '#cc0000',
            borderRadius: 8,
            padding: '10px 14px',
            marginBottom: 16,
            fontSize: 14,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            minHeight: 42,
            visibility: error ? 'visible' : 'hidden',
            opacity: error ? 1 : 0,
            transition: 'opacity 0.1s'
          }}>
            ⚠️ {error}
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" name="password" placeholder="Your password" value={form.password} onChange={handleChange} required />
          </div>

          <div style={{ textAlign: 'right', marginBottom: 12, marginTop: -4 }}>
            <Link to="/forgot-password" style={{ fontSize: 13, color: '#50C878', fontWeight: 600 }}>
              Forgot Password?
            </Link>
          </div>

          <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
            {loading ? 'Logging in...' : '🔐 Login'}
          </button>
        </form>

        <div className="auth-footer">
          Don't have an account? <Link to="/register">Register →</Link>
        </div>


      </div>
    </div>
  );
}
