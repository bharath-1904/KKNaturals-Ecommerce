import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import Navbar from './components/Navbar';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Profile from './pages/Profile';
import Wishlist from './pages/Wishlist';
import Contact from './pages/Contact';

// Admin pages
import Dashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import AdminUsers from './pages/admin/AdminUsers';
import AdminCategories from './pages/admin/AdminCategories';
import AdminHero from './pages/admin/AdminHero';
import AdminBanners from './pages/admin/AdminBanners';
import AdminMessages from './pages/admin/AdminMessages';
import './pages/admin/Admin.css';

// Protected Route
function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="spinner" style={{ marginTop: 80 }} />;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

// Admin Layout
function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navLinks = [
    { to: '/admin',            label: 'Dashboard',   end: true, color: '#50C878', bg: 'rgba(108,99,255,0.18)', icon: '🏠' },
    { to: '/admin/products',   label: 'Products',              color: '#FF6584', bg: 'rgba(255,101,132,0.18)', icon: '📦' },
    { to: '/admin/categories', label: 'Categories',            color: '#06B6D4', bg: 'rgba(6,182,212,0.18)',   icon: '🗂️' },
    { to: '/admin/orders',     label: 'Orders',                color: '#22C55E', bg: 'rgba(34,197,94,0.18)',   icon: '🛒' },
    { to: '/admin/users',      label: 'Users',                 color: '#F97316', bg: 'rgba(249,115,22,0.18)',  icon: '👥' },
    { to: '/admin/hero',       label: 'Hero Banner',           color: '#A78BFA', bg: 'rgba(167,139,250,0.18)', icon: '🖼️' },
    { to: '/admin/banners',    label: 'Promo Banners',         color: '#EC4899', bg: 'rgba(236,72,153,0.18)',  icon: '📢' },
    { to: '/admin/messages',   label: 'Messages',              color: '#F97316', bg: 'rgba(249,115,22,0.18)',  icon: '📬' },
    { to: '/contact',          label: 'Contact Page',          color: '#06B6D4', bg: 'rgba(6,182,212,0.18)',   icon: '📞' },
  ];

  const handleLogout = () => {
    logout();
    setSidebarOpen(false);
    navigate('/login');
  };

  const closeSidebar = () => setSidebarOpen(false);

  // Close sidebar on route change (mobile)
  useState(() => { setSidebarOpen(false); }, [location.pathname]);

  return (
    <div className="admin-layout">

      {/* ── Mobile Top Bar ── */}
      <header className="admin-mobile-topbar">
        <img src="/logo.png" alt="KKNaturals" className="admin-mobile-logo" />
        <div className="admin-mobile-topbar-right">
          <div className="admin-mobile-user-info">
            <span className="admin-mobile-user-name">{user?.name}</span>
            <span className="admin-mobile-user-role">Admin</span>
          </div>
          <button
            className="admin-hamburger"
            onClick={() => setSidebarOpen(prev => !prev)}
            aria-label="Open menu"
          >
            {sidebarOpen ? '✕' : '☰'}
          </button>
        </div>
      </header>

      {/* ── Overlay ── */}
      <div
        className={`admin-sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={closeSidebar}
      />

      {/* ── Sidebar ── */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>

        {/* Sidebar header */}
        <div className="admin-sidebar-head">
          <img src="/logo.png" alt="KKNaturals" className="admin-sidebar-logo" />
          <button className="admin-sidebar-close" onClick={closeSidebar}>✕</button>
        </div>

        {/* User strip */}
        <div className="admin-sidebar-user-strip">
          <div className="sidebar-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
          <div>
            <div className="sidebar-user-name">{user?.name}</div>
            <div className="sidebar-user-role">Administrator</div>
          </div>
        </div>

        {/* Main Nav */}
        <div className="nav-section-label">Main Menu</div>
        <nav className="admin-nav">
          {navLinks.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
              style={({ isActive }) => isActive
                ? { background: link.bg, color: link.color, borderLeftColor: link.color }
                : {}
              }
              onClick={closeSidebar}
            >
              <span className="nav-icon">{link.icon}</span>
              <span className="nav-dot" style={{ background: link.color }} />
              <span className="nav-label">{link.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Store link */}
        <div className="nav-section-label" style={{ marginTop: 8 }}>Store</div>
        <NavLink to="/" className="admin-nav-link nav-store-link" onClick={closeSidebar}>
          <span className="nav-icon">🏪</span>
          <span className="nav-dot" style={{ background: '#A78BFA' }} />
          <span className="nav-label">Back to Store</span>
        </NavLink>

        {/* Footer */}
        <div className="sidebar-footer">
          <button className="sidebar-logout-btn" onClick={handleLogout}>
            ⏻ Logout
          </button>
        </div>
      </aside>

      <main className="admin-content">
        <Routes>
          <Route index                element={<Dashboard />}        />
          <Route path="products"      element={<AdminProducts />}    />
          <Route path="categories"    element={<AdminCategories />}  />
          <Route path="orders"        element={<AdminOrders />}      />
          <Route path="users"         element={<AdminUsers />}       />
          <Route path="hero"          element={<AdminHero />}        />
          <Route path="banners"       element={<AdminBanners />}     />
          <Route path="messages"      element={<AdminMessages />}    />
        </Routes>
      </main>
    </div>
  );
}

// Footer
function Footer() {
  return (
    <footer style={{ background: 'linear-gradient(135deg,#0f2318 0%,#1a3a28 50%,#14291e 100%)', color: 'rgba(255,255,255,0.6)', padding: '44px 0 22px' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 28, marginBottom: 32 }}>
          <div>
            <img src="/logo.png" alt="KKNaturals" style={{ height: 64, width: 'auto', objectFit: 'contain', marginBottom: 12, display: 'block' }} />
            <p style={{ fontSize: 13, lineHeight: 1.7 }}>Your one-stop destination for 100% natural products.</p>
          </div>
          <div>
            <div style={{ color: '#fff', fontWeight: 700, marginBottom: 12, fontSize: 13 }}>Quick Links</div>
            {['Home', 'Products', 'Orders', 'Profile'].map(l => (
              <div key={l} style={{ fontSize: 13, marginBottom: 6 }}><a href={`/${l.toLowerCase()}`} style={{ color: 'rgba(255,255,255,0.6)' }}>{l}</a></div>
            ))}
          </div>
          <div>
            <div style={{ color: '#fff', fontWeight: 700, marginBottom: 12, fontSize: 13 }}>Support</div>
            {['Help Center', 'Returns', 'Track Order', 'Contact Us'].map(l => (
              <div key={l} style={{ fontSize: 13, marginBottom: 6, color: 'rgba(255,255,255,0.6)' }}>{l}</div>
            ))}
          </div>
          <div>
            <div style={{ color: '#fff', fontWeight: 700, marginBottom: 12, fontSize: 13 }}>Contact</div>
            <div style={{ fontSize: 13, marginBottom: 6 }}>📧 naturalproductskk@gmail.com</div>
            <div style={{ fontSize: 13, marginBottom: 6 }}>📞 8838648745</div>
            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              {['📘', '🐦', '📸', '▶️'].map(icon => (
                <div key={icon} style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, cursor: 'pointer' }}>{icon}</div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 16, textAlign: 'center', fontSize: 12 }}>
          © 2026 KKNaturals. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

// Main App
function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isAuthRoute = ['/login', '/register', '/forgot-password', '/reset-password'].includes(location.pathname) || location.pathname.startsWith('/reset-password');

  return (
    <>
      {!isAdminRoute && <Navbar />}
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Protected */}
        <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
        <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
        <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="/admin/*" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>} />

        {/* 404 */}
        <Route path="*" element={
          <div className="container page">
            <div className="empty-state">
              <div className="emoji">😕</div>
              <h3>Page Not Found</h3>
              <p>The page you're looking for doesn't exist.</p>
              <a href="/" className="btn btn-primary">Go Home</a>
            </div>
          </div>
        } />
      </Routes>
      {!isAdminRoute && !isAuthRoute && <Footer />}
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} closeOnClick pauseOnHover />
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <AppContent />
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}
