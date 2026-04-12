import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen]       = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm]   = useState('');

  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close dropdown on route change
  useEffect(() => {
    setDropdownOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchTerm.trim())}`);
      setMenuOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">

        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <img src="/logo.png" alt="KKNaturals" className="navbar-logo-img" />
        </Link>

        {/* Search Bar */}
        <form className="navbar-search" onSubmit={handleSearch}>
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
          <button type="submit" className="search-btn">Search</button>
        </form>

        {/* Desktop Nav */}
        <div className="navbar-actions">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
            Home
          </Link>
          <Link to="/products" className={`nav-link ${location.pathname === '/products' ? 'active' : ''}`}>
            Products
          </Link>
          <Link to="/contact" className={`nav-link ${location.pathname === '/contact' ? 'active' : ''}`}>
            Contact
          </Link>

          {user ? (
            <>
              <Link to="/wishlist" className="nav-icon-btn" title="Wishlist">❤️</Link>

              <Link to="/cart" className="nav-icon-btn cart-btn" title="Cart">
                🛒
                {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
              </Link>

              {/* Click-based Dropdown */}
              <div className="nav-dropdown" ref={dropdownRef}>
                <button
                  className="nav-avatar"
                  onClick={() => setDropdownOpen(prev => !prev)}
                  aria-expanded={dropdownOpen}
                >
                  {user.name.charAt(0).toUpperCase()}
                </button>

                {dropdownOpen && (
                  <div className="dropdown-menu open">
                    <div className="dropdown-header">
                      <strong>{user.name}</strong>
                      <small>{user.email}</small>
                    </div>
                    <Link to="/profile" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                      👤 Profile
                    </Link>
                    <Link to="/orders" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                      📦 My Orders
                    </Link>
                    <Link to="/wishlist" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                      ❤️ Wishlist
                    </Link>
                    {isAdmin && (
                      <Link to="/admin" className="dropdown-item admin-link" onClick={() => setDropdownOpen(false)}>
                        🛠️ Admin Panel
                      </Link>
                    )}
                    <div className="dropdown-divider" />
                    <button className="dropdown-item danger" onClick={handleLogout}>
                      🚪 Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login"    className="btn btn-outline btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
            </>
          )}
        </div>

        {/* Mobile: Login/Register OR User Avatar — always visible */}
        <div className="mobile-header-right">
          {user ? (
            <>
              {/* Cart icon with badge */}
              <Link to="/cart" className="mobile-cart-icon" onClick={() => setMenuOpen(false)}>
                🛒
                {cartCount > 0 && <span className="mobile-header-badge">{cartCount}</span>}
              </Link>
              {/* User avatar — opens mobile menu */}
              <button
                className="mobile-user-avatar"
                onClick={() => setMenuOpen(prev => !prev)}
                aria-label="Open menu"
              >
                {user.name.charAt(0).toUpperCase()}
              </button>
            </>
          ) : (
            <>
              <Link to="/login"    className="mobile-btn-login"    onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" className="mobile-btn-register" onClick={() => setMenuOpen(false)}>Register</Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button className="hamburger" onClick={() => setMenuOpen(prev => !prev)}>
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile Sidebar Overlay */}
      <div
        className={`mobile-sidebar-overlay ${menuOpen ? 'open' : ''}`}
        onClick={() => setMenuOpen(false)}
      />

      {/* Mobile Left Sidebar */}
      <div className={`mobile-sidebar ${menuOpen ? 'open' : ''}`}>

        {/* Sidebar Header */}
        <div className="sidebar-header">
          <img src="/logo.png" alt="KKNaturals" className="sidebar-logo" />
          <button className="sidebar-close" onClick={() => setMenuOpen(false)}>✕</button>
        </div>

        {/* User info strip (if logged in) */}
        {user && (
          <div className="sidebar-user-strip">
            <div className="sidebar-avatar">{user.name.charAt(0).toUpperCase()}</div>
            <div>
              <div className="sidebar-user-name">{user.name}</div>
              <div className="sidebar-user-email">{user.email}</div>
            </div>
          </div>
        )}

        {/* Search */}
        <form className="sidebar-search" onSubmit={handleSearch}>
          <span>🔍</span>
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
          <button type="submit">Go</button>
        </form>

        {/* Nav Links */}
        <div className="sidebar-nav">
          <Link to="/"        className="sidebar-link" onClick={() => setMenuOpen(false)}>🏠 Home</Link>
          <Link to="/products" className="sidebar-link" onClick={() => setMenuOpen(false)}>🏪 Products</Link>
          <Link to="/contact"  className="sidebar-link" onClick={() => setMenuOpen(false)}>📞 Contact</Link>
        </div>

        {user ? (
          <>
            <div className="sidebar-divider" />
            <div className="sidebar-nav">
              <Link to="/cart"     className="sidebar-link" onClick={() => setMenuOpen(false)}>
                🛒 Cart {cartCount > 0 && <span className="sidebar-badge">{cartCount}</span>}
              </Link>
              <Link to="/wishlist" className="sidebar-link" onClick={() => setMenuOpen(false)}>❤️ Wishlist</Link>
              <Link to="/orders"   className="sidebar-link" onClick={() => setMenuOpen(false)}>📦 My Orders</Link>
              <Link to="/profile"  className="sidebar-link" onClick={() => setMenuOpen(false)}>👤 Profile</Link>
              {isAdmin && (
                <Link to="/admin"  className="sidebar-link sidebar-admin" onClick={() => setMenuOpen(false)}>🛠️ Admin Panel</Link>
              )}
            </div>
            <div className="sidebar-divider" />
            <button className="sidebar-link sidebar-logout" onClick={handleLogout}>🚪 Logout</button>
          </>
        ) : (
          <>
            <div className="sidebar-divider" />
            <div className="sidebar-auth-btns">
              <Link to="/login"    className="sidebar-btn-login"    onClick={() => setMenuOpen(false)}>🔐 Login</Link>
              <Link to="/register" className="sidebar-btn-register" onClick={() => setMenuOpen(false)}>✨ Register</Link>
            </div>
          </>
        )}
      </div>
    </nav>
  );
}
