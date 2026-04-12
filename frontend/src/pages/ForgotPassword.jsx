import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import { toast } from 'react-toastify';
import './Auth.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.forgotPassword({ email });
      setSent(true);
      toast.success('Reset link sent! Check your email.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <img src="/logo.png" alt="KKNaturals Logo" style={{ width: 120, height: 'auto', marginBottom: 20, display: 'block', margin: '0 auto' }} />
          <h2>Forgot Password?</h2>
          <p>Enter your email to receive a reset link</p>
        </div>

        {sent ? (
          <div className="forgot-success">
            <div className="forgot-success-icon">📧</div>
            <h3>Check Your Email!</h3>
            <p>
              We've sent a password reset link to <strong>{email}</strong>.
              The link is valid for <strong>15 minutes</strong>.
            </p>
            <p style={{ fontSize: 13, color: '#888', marginTop: 8 }}>
              Didn't receive the email? Check your spam folder or try again.
            </p>
            <button
              className="btn btn-outline btn-full"
              style={{ marginTop: 16 }}
              onClick={() => setSent(false)}
            >
              Try Again
            </button>
            <Link to="/login" className="btn btn-primary btn-full" style={{ marginTop: 10 }}>
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                className="form-input"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
            <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
              {loading ? 'Sending...' : '📧 Send Reset Link'}
            </button>
          </form>
        )}

        <div className="auth-footer" style={{ marginTop: 20 }}>
          Remember your password? <Link to="/login">Login →</Link>
        </div>
      </div>
    </div>
  );
}
