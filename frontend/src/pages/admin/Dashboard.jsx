import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import './Admin.css';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.dashboard().then(res => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner" style={{ marginTop: 60 }} />;

  const { stats, recentOrders, topProducts } = data;

  const statCards = [
    { icon: '👥', label: 'Total Users',   value: stats.totalUsers,   color: '#EEF2FF', textColor: '#50C878', change: '+12%', up: true  },
    { icon: '📦', label: 'Total Orders',  value: stats.totalOrders,  color: '#F0FFF4', textColor: '#22C55E', change: '+8%',  up: true  },
    { icon: '💰', label: 'Revenue',       value: `₹${Number(stats.totalRevenue).toLocaleString()}`, color: '#FFF7ED', textColor: '#F97316', change: '+23%', up: true },
    { icon: '🛍️', label: 'Products',      value: stats.totalProducts, color: '#FFF0F3', textColor: '#FF6584', change: '+5%',  up: true  },
  ];

  const STATUS_COLOR = { pending: 'warning', confirmed: 'primary', shipped: 'primary', delivered: 'success', cancelled: 'danger' };

  return (
    <div>
      <h2 className="admin-page-title">Dashboard 📊</h2>

      {/* Stat Cards */}
      <div className="stats-grid">
        {statCards.map(s => (
          <div key={s.label} className="stat-card" style={{ background: s.color }} data-emoji={s.icon}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value" style={{ color: s.textColor }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
            <div className={`stat-change ${s.up ? 'up' : 'down'}`}>
              {s.up ? '↑' : '↓'} {s.change} this month
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        {/* Recent Orders */}
        <div className="card" style={{ padding: 20 }}>
          <div className="section-header">
            <h3 className="section-title" style={{ fontSize: 15 }}>Recent Orders</h3>
            <Link to="/admin/orders" className="section-link">View all</Link>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Order ID</th><th>Customer</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {recentOrders.map(o => (
                  <tr key={o.id}>
                    <td><strong>#{o.id}</strong></td>
                    <td>{o.customer_name}</td>
                    <td>₹{Number(o.total_amount).toLocaleString()}</td>
                    <td><span className={`badge badge-${STATUS_COLOR[o.status]}`}>{o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Products */}
        <div className="card" style={{ padding: 20 }}>
          <h3 className="section-title" style={{ fontSize: 15, marginBottom: 16 }}>🔥 Top Selling Products</h3>
          <div className="top-products-list">
            {topProducts.map((p, i) => (
              <div key={i} className="top-product-item">
                <div className="top-rank">{i + 1}</div>
                <span className="top-emoji">{p.emoji}</span>
                <span className="top-name">{p.name}</span>
                <span className="top-sold">{p.sold} sold</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
