import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { wishlistAPI } from '../services/api';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import './ProductCard.css';

const CARD_GRADIENTS = [
  'linear-gradient(135deg,#50C87822,#3aa86044)',
  'linear-gradient(135deg,#FF658422,#FF9BAE44)',
  'linear-gradient(135deg,#06B6D422,#67E8F944)',
  'linear-gradient(135deg,#22C55E22,#4ADE8044)',
  'linear-gradient(135deg,#F9731622,#FBA94C44)',
  'linear-gradient(135deg,#8B5CF622,#A78BFA44)',
  'linear-gradient(135deg,#EC489922,#F9A8D444)',
  'linear-gradient(135deg,#14B8A622,#5EEAD444)',
];

export default function ProductCard({ product, index = 0 }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [wished, setWished] = useState(false);
  const [adding, setAdding] = useState(false);

  const discount = product.original_price && product.original_price > product.price
    ? Math.round((1 - product.price / product.original_price) * 100)
    : 0;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to add to cart'); return; }
    try {
      setAdding(true);
      await addToCart(product.id);
      toast.success('Added to cart!');
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to add to cart';
      toast.error(msg);
    }
    finally { setAdding(false); }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login'); return; }
    try {
      if (wished) {
        await wishlistAPI.remove(product.id);
        toast.info('Removed from wishlist');
      } else {
        await wishlistAPI.add(product.id);
        toast.success('Added to wishlist!');
      }
      setWished(!wished);
    } catch { toast.error('Failed'); }
  };

  const gradientBg = CARD_GRADIENTS[index % CARD_GRADIENTS.length];

  return (
    <Link to={`/products/${product.id}`} className="product-card">
      {product.badge && <span className="product-badge">{product.badge}</span>}
      <button className={`wish-btn ${wished ? 'wished' : ''}`} onClick={handleWishlist}>
        {wished ? '❤️' : '🤍'}
      </button>

      <div className="product-image" style={{ background: (product.image_url || product.category_image_url) ? '#F5F7FA' : gradientBg }}>
        {product.image_url
          ? <img src={product.image_url} alt={product.name} />
          : product.category_image_url
            ? <img src={product.category_image_url} alt={product.category_name} className="cat-fallback-img" />
            : <div className="product-placeholder">
                {product.category_icon
                  ? <span className="product-cat-icon">{product.category_icon}</span>
                  : <span className="product-initial">{product.name.charAt(0).toUpperCase()}</span>
                }
              </div>
        }
      </div>

      <div className="product-info">
        <p className="product-name">{product.name}</p>
        {product.category_name && (
          <Link
            to={`/products?category=${product.category_id}`}
            className="product-category"
            onClick={e => e.stopPropagation()}
          >
            {product.category_icon && <span style={{ marginRight: 4 }}>{product.category_icon}</span>}
            {product.category_name}
          </Link>
        )}
        <div className="product-rating">
          <span className="stars">{'★'.repeat(Math.floor(product.rating || 0))}{'☆'.repeat(5 - Math.floor(product.rating || 0))}</span>
          <span className="rating-count">({product.review_count || 0})</span>
        </div>
        <div className="product-price">
          <span className="price-current">₹{Number(product.price).toLocaleString()}</span>
          {discount > 0 && (
            <>
              <span className="price-original">₹{Number(product.original_price).toLocaleString()}</span>
              <span className="price-discount">{discount}% off</span>
            </>
          )}
        </div>
        <button className="add-cart-btn" onClick={handleAddToCart} disabled={adding}>
          {adding ? 'Adding...' : 'Add to Cart'}
        </button>
      </div>
    </Link>
  );
}
