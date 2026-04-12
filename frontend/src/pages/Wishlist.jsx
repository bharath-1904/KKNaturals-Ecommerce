import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { wishlistAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { toast } from 'react-toastify';
import BackButton from '../components/BackButton';

export default function Wishlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  const fetchWishlist = () => {
    wishlistAPI.get().then(res => setItems(res.data.items)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchWishlist(); }, []);

  const handleRemove = async (productId) => {
    await wishlistAPI.remove(productId);
    setItems(items.filter(i => i.product_id !== productId));
    toast.info('Removed from wishlist');
  };

  const handleAddToCart = async (productId) => {
    try { await addToCart(productId); toast.success('Added to cart! 🛒'); }
    catch { toast.error('Failed to add to cart'); }
  };

  if (loading) return <div className="spinner" style={{ marginTop: 60 }} />;

  if (items.length === 0) return (
    <div className="container page">
      <div className="empty-state">
        <div className="emoji">❤️</div>
        <h3>Your wishlist is empty</h3>
        <p>Save your favourite products here!</p>
        <Link to="/products" className="btn btn-primary">Explore Products</Link>
      </div>
    </div>
  );

  return (
    <div className="container page">
      <BackButton />
      <h1 className="page-title">My Wishlist</h1>
      <div className="product-grid">
        {items.map(item => (
          <div key={item.id} className="card" style={{ padding: 16 }}>
            <div style={{ fontSize: 50, textAlign: 'center', background: '#F5F7FA', borderRadius: 12, padding: '20px 0', marginBottom: 12 }}>
              {item.emoji || '📦'}
            </div>
            <Link to={`/products/${item.product_id}`} style={{ fontWeight: 700, fontSize: 13, color: '#1A1D2E', display: 'block', marginBottom: 6 }}>
              {item.name}
            </Link>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={{ fontSize: 15, fontWeight: 800, color: '#50C878' }}>₹{Number(item.price).toLocaleString()}</span>
              {item.original_price && <span style={{ fontSize: 11, color: '#8E9AAB', textDecoration: 'line-through' }}>₹{Number(item.original_price).toLocaleString()}</span>}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => handleAddToCart(item.product_id)}>🛒 Add to Cart</button>
              <button className="btn btn-outline btn-sm" onClick={() => handleRemove(item.product_id)}>🗑️</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
