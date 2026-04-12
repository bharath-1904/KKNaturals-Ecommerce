import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { toast } from 'react-toastify';
import BackButton from '../components/BackButton';
import './Cart.css';

export default function Cart() {
  const { cartItems, cartTotal, updateQty, removeItem, loading } = useCart();
  const navigate = useNavigate();

  const discount = 200;
  const finalTotal = Math.max(0, parseFloat(cartTotal) - discount);
  const freeDelivery = parseFloat(cartTotal) >= 499;

  if (loading) return <div className="spinner" style={{ marginTop: 60 }} />;

  if (cartItems.length === 0) {
    return (
      <div className="container page">
        <div className="empty-state">
          <div className="emoji">🛒</div>
          <h3>Your cart is empty</h3>
          <p>Add some products to get started!</p>
          <Link to="/products" className="btn btn-primary">Browse Products</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page">
      <BackButton />
      <h1 className="page-title">My Cart</h1>
      <div className="cart-layout">
        {/* Items */}
        <div className="cart-items">
          {cartItems.map(item => (
            <div key={item.id} className="cart-item">
              <div className="cart-item-image">
                {item.image_url
                  ? <img src={item.image_url} alt={item.name} />
                  : <span>{item.emoji || '📦'}</span>
                }
              </div>
              <div className="cart-item-info">
                <Link to={`/products/${item.product_id}`} className="cart-item-name">{item.name}</Link>
                <div className="cart-item-price">₹{Number(item.price).toLocaleString()}</div>
              </div>
              <div className="cart-item-actions">
                <div className="qty-control">
                  <button onClick={() => { if (item.quantity === 1) removeItem(item.id); else updateQty(item.id, item.quantity - 1); }}>−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQty(item.id, item.quantity + 1)}>+</button>
                </div>
                <div className="cart-item-subtotal">₹{(item.price * item.quantity).toLocaleString()}</div>
                <button className="remove-btn" onClick={() => { removeItem(item.id); toast.info('Removed from cart'); }}>🗑️</button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="cart-summary">
          <h3 className="summary-title">Order Summary</h3>
          <div className="summary-row"><span>Subtotal ({cartItems.length} items)</span><span>₹{parseFloat(cartTotal).toLocaleString()}</span></div>
          <div className="summary-row"><span>Delivery</span><span className={freeDelivery ? 'text-success' : ''}>{freeDelivery ? 'FREE' : '₹49'}</span></div>
          <div className="summary-row discount"><span>Discount</span><span className="text-success">−₹{discount}</span></div>
          {!freeDelivery && <div className="free-delivery-note">Add ₹{499 - parseFloat(cartTotal)} more for FREE delivery!</div>}
          <div className="summary-divider" />
          <div className="summary-total"><span>Total</span><strong>₹{(finalTotal + (freeDelivery ? 0 : 49)).toLocaleString()}</strong></div>
          <button className="btn btn-primary btn-full" style={{ marginTop: 16 }} onClick={() => navigate('/checkout')}>
            Proceed to Checkout →
          </button>
          <div className="payment-icons">🔒 UPI · Card · COD · Secure Payment</div>
        </div>
      </div>
    </div>
  );
}
