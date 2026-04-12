import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderAPI } from '../services/api';
import { toast } from 'react-toastify';
import BackButton from '../components/BackButton';
import './Orders.css';

const STATUS_COLOR = { pending: 'warning', confirmed: 'primary', shipped: 'primary', delivered: 'success', cancelled: 'danger' };
const STATUS_STEPS = ['pending', 'confirmed', 'shipped', 'delivered'];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [cancelling, setCancelling] = useState(null);

  useEffect(() => {
    orderAPI.getAll().then(res => setOrders(res.data.orders)).finally(() => setLoading(false));
  }, []);

  const handleCancel = async (e, orderId) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(orderId);
    try {
      await orderAPI.cancel(orderId);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'cancelled' } : o));
      toast.success('Order cancelled successfully. A confirmation email has been sent.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel order');
    } finally {
      setCancelling(null);
    }
  };

  if (loading) return <div className="spinner" style={{ marginTop: 60 }} />;

  if (orders.length === 0) return (
    <div className="container page">
      <div className="empty-state">
        <div className="emoji">📦</div>
        <h3>No orders yet</h3>
        <p>Start shopping to see your orders here!</p>
        <Link to="/products" className="btn btn-primary">Browse Products</Link>
      </div>
    </div>
  );

  return (
    <div className="container page">
      <BackButton />
      <h1 className="page-title">My Orders</h1>
      <div className="orders-list">
        {orders.map(order => {
          const stepIdx = order.status === 'cancelled' ? -1 : STATUS_STEPS.indexOf(order.status);
          const canCancel = ['pending', 'confirmed'].includes(order.status);
          return (
            <div key={order.id} className="order-card">
              <div className="order-header" onClick={() => setExpanded(expanded === order.id ? null : order.id)}>
                <div className="order-id">
                  <strong>Order #{order.id}</strong>
                  <span className="order-date">{new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </div>
                <div className="order-meta">
                  <span className={`badge badge-${STATUS_COLOR[order.status]}`}>{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
                  <strong className="order-total">₹{Number(order.total_amount).toLocaleString()}</strong>
                  {canCancel && (
                    <button
                      className="cancel-order-btn"
                      onClick={(e) => handleCancel(e, order.id)}
                      disabled={cancelling === order.id}
                    >
                      {cancelling === order.id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  )}
                  <span className="expand-icon">{expanded === order.id ? '▲' : '▼'}</span>
                </div>
              </div>

              {/* Progress bar */}
              {order.status !== 'cancelled' && (
                <div className="order-progress">
                  {STATUS_STEPS.map((step, i) => (
                    <div key={step} className="progress-step">
                      <div className={`step-dot ${i <= stepIdx ? 'done' : ''}`}>
                        {i <= stepIdx ? '✓' : i + 1}
                      </div>
                      <div className={`step-label ${i <= stepIdx ? 'done' : ''}`}>
                        {step.charAt(0).toUpperCase() + step.slice(1)}
                      </div>
                      {i < STATUS_STEPS.length - 1 && (
                        <div className={`step-line ${i < stepIdx ? 'done' : ''}`} />
                      )}
                    </div>
                  ))}
                </div>
              )}

              {order.status === 'cancelled' && (
                <div style={{ padding: '10px 20px', background: '#FFF5F5', color: '#e74c3c', fontSize: 13, fontWeight: 600, borderTop: '1px solid #FFE0E0' }}>
                  ❌ This order has been cancelled.
                </div>
              )}

              {/* Shipping info */}
              {order.status === 'shipped' && order.courier_name && (
                <div className="shipping-info-box">
                  <div className="shipping-info-label">🚚 SHIPPING DETAILS</div>
                  <div className="shipping-info-content">
                    <strong>Courier:</strong> {order.courier_name} <br/>
                    <strong>Docket No:</strong> {order.docket_number}
                  </div>
                </div>
              )}

              {/* Expanded items */}
              {expanded === order.id && order.items && (
                <div className="order-items">
                  {order.items.map(item => (
                    <div key={item.id} className="order-item">
                      <span style={{ width: 32, height: 32, borderRadius: 8, overflow: 'hidden', flexShrink: 0, background: 'linear-gradient(135deg,#50C878,#FF6584)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 13 }}>
                        {item.image_url
                          ? <img src={item.image_url} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          : item.name?.charAt(0)}
                      </span>
                      <span className="order-item-name">{item.name}</span>
                      <span className="order-item-qty">x{item.quantity}</span>
                      <span className="order-item-price">₹{Number(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="order-summary-row">
                    <span>Payment: <strong>Cash on Delivery</strong></span>
                    <span>Total: <strong style={{ color: '#50C878' }}>₹{Number(order.total_amount).toLocaleString()}</strong></span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
