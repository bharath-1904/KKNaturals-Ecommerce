import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { productAPI, categoryAPI, heroAPI, bannerAPI } from '../services/api';
import ProductCard from '../components/ProductCard';
import './Home.css';

const BANNER_COLOR_MAP = {
  pink:   'banner-pink',
  green:  'banner-green',
  purple: 'banner-purple',
  blue:   'banner-blue',
  orange: 'banner-orange',
  yellow: 'banner-yellow',
};

export default function Home() {
  const [products,   setProducts]   = useState([]);
  const [categories, setCategories] = useState([]);
  const [hero,       setHero]       = useState({});
  const [banners,    setBanners]    = useState([]);
  const [loading,    setLoading]    = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      productAPI.getAll({ limit: 8 }),
      categoryAPI.getAll(),
      heroAPI.get(),
      bannerAPI.getActive(),
    ]).then(([pRes, cRes, hRes, bRes]) => {
      setProducts(pRes.data?.products || []);
      setCategories(cRes.data?.categories || []);
      setHero(hRes.data?.settings || {});
      setBanners(bRes.data?.banners || []);
    }).catch(err => {
      console.error('API Error:', err);
    }).finally(() => setLoading(false));
  }, []);

  const h = hero;

  // Build CSS-media-query-based background switch for hero
  // Desktop uses hero_bg_image, mobile uses hero_mobile_bg_image if set
  const heroDesktopBg = h.hero_bg_image
    ? `url(${h.hero_bg_image})`
    : h.hero_color1
      ? `linear-gradient(135deg, ${h.hero_color1} 0%, ${h.hero_color2 || h.hero_color1} 100%)`
      : 'linear-gradient(135deg,#50C878 0%,#3aa860 100%)';

  const heroMobileBg = h.hero_mobile_bg_image
    ? `url(${h.hero_mobile_bg_image})`
    : heroDesktopBg; // fallback to desktop

  return (
    <div>
      {/* Inject responsive hero CSS vars */}
      {h.hero_mobile_bg_image && (
        <style>{`
          @media (max-width: 767px) {
            .hero { background-image: url('${h.hero_mobile_bg_image}') !important; background-size: cover !important; background-position: center !important; }
          }
        `}</style>
      )}

      {/* Hero Banner — editable from admin */}
      <section className="hero" style={
        h.hero_bg_image
          ? { backgroundImage: `url(${h.hero_bg_image})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }
          : h.hero_color1
            ? { background: `linear-gradient(135deg, ${h.hero_color1} 0%, ${h.hero_color2 || h.hero_color1} 100%)` }
            : undefined
      }>
        <div className="container hero-inner">
          <div className="hero-text">
            <div className="hero-tag">{h.hero_tag || 'Summer Sale 2026'}</div>
            <h1 style={{ color: h.hero_text_color || '#ffffff' }}>
              {h.hero_h1 || 'Shop Smarter,'}<br />
              <span style={{ color: h.hero_sub_color || '#FFD700' }}>{h.hero_h1_sub || 'Live Better'}</span>
            </h1>
            <p style={{ color: h.hero_desc_color || 'rgba(255,255,255,0.85)' }}>{h.hero_desc || 'Discover thousands of products at unbeatable prices. Free delivery on orders above ₹499.'}</p>
            <div className="hero-actions">
              <button className="btn btn-white" onClick={() => navigate(h.hero_btn1_link || '/products')}>
                {h.hero_btn1 || 'Shop Now'} →
              </button>
              <button className="btn btn-ghost" onClick={() => navigate(h.hero_btn2_link || '/products?sort=newest')}>
                {h.hero_btn2 || 'New Arrivals'}
              </button>
            </div>
            <div className="hero-stats">
              <div><strong>{h.hero_stat1_num || '50K+'}</strong><span>{h.hero_stat1_label || 'Products'}</span></div>
              <div><strong>{h.hero_stat2_num || '10K+'}</strong><span>{h.hero_stat2_label || 'Brands'}</span></div>
              <div><strong>{h.hero_stat3_num || 'Free'}</strong><span>{h.hero_stat3_label || 'Delivery'}</span></div>
            </div>
          </div>
          <div className="hero-visual">
            {h.hero_image
              ? <img src={h.hero_image} alt="Hero Banner" style={{ width: '100%', maxWidth: 420, height: 280, objectFit: 'cover', borderRadius: 20, boxShadow: '0 12px 40px rgba(0,0,0,0.18)' }} />
              : '🛍️'
            }
          </div>
        </div>
      </section>

      {/* Promo Banner Cards — editable from admin */}
      {banners.length > 0 && (
        <section className="feature-banners container">
          {banners.map(b => (
            <Link
              key={b.id}
              to={b.link_url || '/products'}
              className={`banner-card ${BANNER_COLOR_MAP[b.color] || 'banner-pink'}`}
              style={{ textDecoration: 'none' }}
            >
              <div>
                <div className="banner-tag">{b.tag}</div>
                <div className="banner-title">{b.title}</div>
                {b.subtitle && <div className="banner-sub">{b.subtitle}</div>}
              </div>
              <span className="banner-emoji">{b.emoji}</span>
            </Link>
          ))}
        </section>
      )}

      {/* Categories */}
      <section className="container page-section">
        <div className="section-header">
          <h2 className="section-title">Shop by Category</h2>
          <Link to="/products" className="section-link">See all →</Link>
        </div>
        <div className="categories-grid">
          {(categories || []).slice(0, 8).map((cat, idx) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.id}`}
              className={`category-chip cat-chip-${idx % 8}`}
            >
              <div className="cat-chip-img-wrap">
                {cat.image_url
                  ? <img src={cat.image_url} alt={cat.name} className="cat-chip-img" />
                  : cat.icon
                    ? <span className="cat-chip-icon">{cat.icon}</span>
                    : <div className="cat-chip-placeholder">{cat.name.charAt(0).toUpperCase()}</div>
                }
              </div>
              <span>{cat.name}</span>
              {cat.icon && cat.image_url && (
                <span className="cat-chip-icon-badge">{cat.icon}</span>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="container page-section" style={{ paddingTop: 0 }}>
        <div className="section-header">
          <h2 className="section-title">Featured Products</h2>
          <Link to="/products" className="section-link">View all →</Link>
        </div>
        {loading ? (
          <div className="spinner" />
        ) : (
          <div className="product-grid">
            {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        )}
      </section>

      {/* Why Us */}
      <section className="why-us">
        <div className="container">
          <h2 className="section-title" style={{ textAlign: 'center', marginBottom: 32 }}>Why KKNaturals?</h2>
          <div className="why-grid">
            {[
              ['🚚', 'Free Delivery', 'On all orders, absolutely free!'],
              ['🌿', '100% Natural', 'Pure & certified natural products'],
              ['🔒', 'Secure Payment', 'Cash on Delivery only'],
              ['⭐', 'Best Quality', 'Verified products only'],
            ].map(([icon, title, desc]) => (
              <div key={title} className="why-card">
                <div className="why-icon">{icon}</div>
                <div className="why-title">{title}</div>
                <div className="why-desc">{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
