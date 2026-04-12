import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productAPI, wishlistAPI, reviewAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import BackButton from '../components/BackButton';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [product,    setProduct]    = useState(null);
  const [reviews,    setReviews]    = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [qty,        setQty]        = useState(1);
  const [activeTab,  setActiveTab]  = useState('desc');
  const [wished,     setWished]     = useState(false);
  // Review form
  const [myRating,   setMyRating]   = useState(0);
  const [hoverStar,  setHoverStar]  = useState(0);
  const [myComment,  setMyComment]  = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadProduct = () => {
    productAPI.getOne(id).then(res => {
      setProduct(res.data.product);
      setReviews(res.data.reviews);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { loadProduct(); }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to write a review'); navigate('/login'); return; }
    if (!myRating) { toast.error('Please select a star rating'); return; }
    if (!myComment.trim()) { toast.error('Please write a comment'); return; }
    setSubmitting(true);
    try {
      await reviewAPI.add({ product_id: id, rating: myRating, comment: myComment.trim() });
      toast.success('Review submitted! ⭐');
      setMyRating(0);
      setMyComment('');
      loadProduct();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="spinner" style={{ marginTop: 80 }} />;
  if (!product) return <div className="container page"><div className="empty-state"><div className="emoji">😕</div><h3>Product not found</h3></div></div>;

  const discount = product.original_price
    ? Math.round((1 - product.price / product.original_price) * 100) : 0;

  const handleAddToCart = async () => {
    if (!user) { toast.error('Please login first'); navigate('/login'); return; }
    try { await addToCart(product.id, qty); toast.success('Added to cart! 🛒'); }
    catch (err) { toast.error(err?.response?.data?.message || 'Failed to add to cart'); }
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate('/cart');
  };

  const toggleWishlist = async () => {
    if (!user) { toast.error('Please login first'); return; }
    try {
      if (wished) { await wishlistAPI.remove(product.id); toast.info('Removed from wishlist'); }
      else { await wishlistAPI.add(product.id); toast.success('Added to wishlist ❤️'); }
      setWished(!wished);
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="container page">
      <BackButton />
      <div className="detail-layout">
        {/* Image */}
        <div className="detail-image-box">
          {product.badge && <span className="product-badge">{product.badge}</span>}
          {product.image_url
            ? <img src={product.image_url} alt={product.name} />
            : <span style={{ fontSize: 120 }}>{product.emoji || '📦'}</span>
          }
        </div>

        {/* Info */}
        <div className="detail-info">
          <div className="detail-category">{product.category_icon} {product.category_name}</div>
          <h1 className="detail-name">{product.name}</h1>

          <div className="detail-rating">
            <span className="stars">{'★'.repeat(Math.floor(product.rating || 0))}{'☆'.repeat(5 - Math.floor(product.rating || 0))}</span>
            <span className="rating-text">{Number(product.rating || 0).toFixed(1)} ({product.review_count} reviews)</span>
          </div>

          <div className="detail-price">
            <span className="detail-price-main">₹{Number(product.price).toLocaleString()}</span>
            {discount > 0 && (
              <>
                <span className="detail-price-orig">₹{Number(product.original_price).toLocaleString()}</span>
                <span className="badge badge-success">{discount}% off</span>
              </>
            )}
          </div>

          {product.stock > 0 ? (
            <div className="detail-stock in-stock">✅ In Stock ({product.stock} available)</div>
          ) : (
            <div className="detail-stock out-stock">❌ Out of Stock</div>
          )}

          {/* Qty */}
          <div className="detail-qty">
            <label className="filter-label">Quantity</label>
            <div className="qty-control">
              <button onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
              <span>{qty}</span>
              <button onClick={() => setQty(q => Math.min(product.stock, q + 1))}>+</button>
            </div>
          </div>

          {/* CTAs */}
          <div className="detail-ctas">
            <button className="btn btn-primary btn-full" onClick={handleAddToCart} disabled={product.stock !== null && product.stock === 0}>
              🛒 Add to Cart
            </button>
            <button className="btn btn-outline btn-full" onClick={handleBuyNow} disabled={product.stock !== null && product.stock === 0}>
              ⚡ Buy Now
            </button>
            <button className={`wish-toggle ${wished ? 'active' : ''}`} onClick={toggleWishlist}>
              {wished ? '❤️ Wishlisted' : '🤍 Add to Wishlist'}
            </button>
          </div>

          {/* Delivery Info */}
          <div className="detail-perks">
            {[['🚚', 'Free delivery above ₹499'], ['🔄', '7-day easy returns'], ['🔒', 'Secure payment']].map(([icon, text]) => (
              <div key={text} className="perk-item"><span>{icon}</span><span>{text}</span></div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="detail-tabs">
        <div className="tab-list">
          {['desc', 'specs', 'reviews'].map(t => (
            <button key={t} className={`tab-btn ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
              {t === 'desc' ? 'Description' : t === 'specs' ? 'Specifications' : `Reviews (${reviews.length})`}
            </button>
          ))}
        </div>
        <div className="tab-content">
          {activeTab === 'desc' && (
            <p style={{ color: '#8E9AAB', lineHeight: 1.8, fontSize: 14 }}>
              {product.description || 'No description available.'}
            </p>
          )}
          {activeTab === 'specs' && (() => {
            let specs = [];
            try { specs = product.specifications ? JSON.parse(product.specifications) : []; } catch {}
            return specs.length > 0 ? (
              <div className="specs-grid">
                {specs.filter(s => s.key && s.value).map((s, i) => (
                  <div key={i} className="spec-row"><strong>{s.key}</strong><span>{s.value}</span></div>
                ))}
              </div>
            ) : (
              <div style={{ color: '#8E9AAB', textAlign: 'center', padding: 30 }}>No specifications added yet.</div>
            );
          })()}

          {activeTab === 'reviews' && (
            <div>
              {/* ── Write a Review Form ── */}
              <div className="review-form">
                <h4>✍️ Write a Review</h4>
                <form onSubmit={handleReviewSubmit}>
                  {/* Star Rating Picker */}
                  <div className="review-star-picker">
                    <label style={{ fontSize: 13, fontWeight: 700, color: '#50C878', display: 'block', marginBottom: 8 }}>Your Rating *</label>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {[1,2,3,4,5].map(star => (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setHoverStar(star)}
                          onMouseLeave={() => setHoverStar(0)}
                          onClick={() => setMyRating(star)}
                          style={{
                            background: 'none', border: 'none', cursor: 'pointer', padding: 2,
                            fontSize: 30,
                            color: star <= (hoverStar || myRating) ? '#FBBF24' : '#D1D5DB',
                            transition: 'color 0.15s, transform 0.1s',
                            transform: star <= (hoverStar || myRating) ? 'scale(1.2)' : 'scale(1)',
                          }}
                        >★</button>
                      ))}
                      {myRating > 0 && (
                        <span style={{ fontSize: 13, color: '#50C878', fontWeight: 700, alignSelf: 'center', marginLeft: 6 }}>
                          {['','Poor','Fair','Good','Very Good','Excellent'][myRating]}
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ marginTop: 14 }}>
                    <label style={{ fontSize: 13, fontWeight: 700, color: '#50C878', display: 'block', marginBottom: 6 }}>Your Comment *</label>
                    <textarea
                      className="form-input"
                      rows={3}
                      placeholder="Share your experience with this product..."
                      value={myComment}
                      onChange={e => setMyComment(e.target.value)}
                      style={{ resize: 'vertical', width: '100%', fontSize: 14 }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-primary"
                    style={{ marginTop: 12, padding: '10px 24px' }}
                  >
                    {submitting ? 'Submitting...' : '⭐ Submit Review'}
                  </button>
                </form>
              </div>

              {/* ── Existing Reviews ── */}
              <div style={{ marginTop: 28 }}>
                {reviews.length === 0 ? (
                  <div style={{ color: '#8E9AAB', textAlign: 'center', padding: 20 }}>No reviews yet. Be the first!</div>
                ) : (
                  <>
                    <h4 style={{ fontSize: 15, fontWeight: 800, color: '#50C878', marginBottom: 14 }}>
                      Customer Reviews ({reviews.length})
                    </h4>
                    {reviews.map(r => (
                      <div key={r.id} className="review-item">
                        <div className="review-header">
                          <div className="review-avatar">{r.user_name?.charAt(0).toUpperCase()}</div>
                          <div style={{ flex: 1 }}>
                            <strong style={{ fontSize: 14 }}>{r.user_name}</strong>
                            <div style={{ display: 'flex', gap: 2, marginTop: 2 }}>
                              {[1,2,3,4,5].map(s => (
                                <span key={s} style={{ color: s <= r.rating ? '#FBBF24' : '#D1D5DB', fontSize: 16 }}>★</span>
                              ))}
                              <span style={{ fontSize: 12, color: '#8E9AAB', marginLeft: 6, alignSelf: 'center' }}>
                                {['','Poor','Fair','Good','Very Good','Excellent'][r.rating]}
                              </span>
                            </div>
                          </div>
                          <span className="review-date">{new Date(r.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</span>
                        </div>
                        <p className="review-comment">{r.comment}</p>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
