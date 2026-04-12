import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { toast } from 'react-toastify';

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const STATUS_COLOR = { pending: 'warning', confirmed: 'primary', shipped: 'primary', delivered: 'success', cancelled: 'danger' };

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [shippingOrder, setShippingOrder] = useState(null);
  const [shippingData, setShippingData] = useState({ courier_name: '', docket_number: '' });

  const fetchOrders = () => {
    adminAPI.getOrders(filter ? { status: filter } : {}).then(res => setOrders(res.data.orders)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, [filter]);

  const updateStatus = async (id, status, extra = {}) => {
    try {
      await adminAPI.updateOrderStatus(id, { status, ...extra });
      toast.success('Order status updated!');
      fetchOrders();
    } catch { toast.error('Update failed'); }
  };

  const handleStatusChange = (order, newStatus) => {
    if (newStatus === 'shipped') {
      setShippingOrder(order);
      setShippingData({ 
        courier_name: order.courier_name || '', 
        docket_number: order.docket_number || '' 
      });
    } else {
      updateStatus(order.id, newStatus);
    }
  };

  const handleShippingSubmit = async (e) => {
    e.preventDefault();
    if (!shippingData.courier_name || !shippingData.docket_number) {
      toast.warning('Please enter courier name and docket number');
      return;
    }
    try {
      await adminAPI.updateOrderStatus(shippingOrder.id, { 
        status: 'shipped', 
        courier_name: shippingData.courier_name, 
        docket_number: shippingData.docket_number 
      });
      toast.success('Order shipped and details updated!');
      setShippingOrder(null);
      fetchOrders();
    } catch { toast.error('Update failed'); }
  };

  return (
    <div>
      <h2 className="admin-page-title">Orders 📦</h2>
      <div className="admin-toolbar">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className={`btn btn-sm ${!filter ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter('')}>All</button>
          {STATUSES.map(s => (
            <button key={s} className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter(s)}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? <div className="spinner" /> : (
        <div className="card">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Tracking Info</th>
                  <th>Update Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td><strong>#{o.id}</strong></td>
                    <td>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{o.customer_name}</div>
                      <div style={{ fontSize: 11, color: '#8E9AAB' }}>{o.email}</div>
                    </td>
                    <td style={{ fontSize: 12, color: '#8E9AAB' }}>{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                    <td><strong style={{ color: '#50C878' }}>₹{Number(o.total_amount).toLocaleString()}</strong></td>
                    <td><span className={`badge badge-${STATUS_COLOR[o.status]}`}>{o.status}</span></td>
                    <td style={{ fontSize: 11 }}>
                      {['shipped', 'delivered'].includes(o.status) ? (
                        o.courier_name ? (
                          <div 
                            style={{ cursor: 'pointer', background: '#f8fafc', padding: '4px 8px', borderRadius: 8, border: '1px solid #e2e8f0' }}
                            onClick={() => handleStatusChange(o, 'shipped')}
                            title="Click to edit tracking info"
                          >
                            <div style={{ fontWeight: 700, color: '#1A1D2E' }}>{o.courier_name}</div>
                            <div style={{ color: '#8E9AAB' }}>{o.docket_number}</div>
                          </div>
                        ) : (
                          <button 
                            className="btn-table-success" 
                            style={{ fontSize: 10, padding: '4px 10px', borderRadius: 6 }}
                            onClick={() => handleStatusChange(o, 'shipped')}
                          >
                            + Add Tracking
                          </button>
                        )
                      ) : <span style={{ color: '#ccc' }}>N/A</span>}
                    </td>
                    <td>
                      <select
                        className="form-input form-select"
                        style={{ padding: '6px 28px 6px 10px', fontSize: 12 }}
                        value={o.status}
                        onChange={e => handleStatusChange(o, e.target.value)}
                      >
                        {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {orders.length === 0 && (
            <div style={{ textAlign: 'center', padding: 40, color: '#8E9AAB' }}>No orders found</div>
          )}
        </div>
      )}

      {/* Shipping Details Modal */}
      {shippingOrder && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 400 }}>
            <div className="modal-header">
              <h3>Shipping Details — #{shippingOrder.id}</h3>
              <button className="modal-close" onClick={() => setShippingOrder(null)}>×</button>
            </div>
            <form onSubmit={handleShippingSubmit}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#1A1D2E', marginBottom: 6, display: 'block' }}>Courier Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. DTDC, BlueDart"
                  value={shippingData.courier_name}
                  onChange={e => setShippingData({ ...shippingData, courier_name: e.target.value })}
                  autoFocus
                  required
                />
              </div>
              <div style={{ marginBottom: 24 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#1A1D2E', marginBottom: 6, display: 'block' }}>Docket / Tracking Number</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Enter tracking ID"
                  value={shippingData.docket_number}
                  onChange={e => setShippingData({ ...shippingData, docket_number: e.target.value })}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShippingOrder(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Confirm & Ship</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
