import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { orderAPI, profileAPI } from '../services/api';
import { toast } from 'react-toastify';
import BackButton from '../components/BackButton';
import './Checkout.css';

export default function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [couponCode, setCouponCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => {
    profileAPI.getAddresses().then(res => {
      setAddresses(res.data.addresses);
      const def = res.data.addresses.find(a => a.is_default);
      if (def) setSelectedAddress(def.id);
    });
  }, []);

  const [newAddress, setNewAddress] = useState({ full_name: '', street: '', city: '', state: '', pincode: '', phone: '' });
  const handleAddAddress = async (e) => {
    e.preventDefault();
    const res = await profileAPI.addAddress({ ...newAddress, is_default: addresses.length === 0 });
    setAddresses(prev => [...prev, { ...newAddress, id: res.data.id }]);
    setSelectedAddress(res.data.id);
    toast.success('Address added!');
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) { toast.error('Please select a delivery address'); return; }
    setLoading(true);
    try {
      const res = await orderAPI.place({ payment_method: paymentMethod, address_id: selectedAddress, coupon_code: couponCode });
      await clearCart();
      toast.success('Order placed successfully! 🎉');
      navigate('/orders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally { setLoading(false); }
  };

  const discount = 200;
  const total = Math.max(0, parseFloat(cartTotal) - discount);

  return (
    <div className="container page">
      <BackButton />
      <h1 className="page-title">Checkout</h1>

      {/* Steps */}
      <div className="checkout-steps">
        {['Delivery Address', 'Payment', 'Review'].map((s, i) => (
          <div key={s} className={`checkout-step ${i + 1 <= step ? 'active' : ''}`}>
            <div className="step-num">{i + 1 < step ? '✓' : i + 1}</div>
            <span>{s}</span>
          </div>
        ))}
      </div>

      <div className="checkout-layout">
        <div className="checkout-main">
          {/* Step 1: Address */}
          {step === 1 && (
            <div className="checkout-section">
              <h3>Select Delivery Address</h3>
              {addresses.map(addr => (
                <div key={addr.id} className={`address-card ${selectedAddress === addr.id ? 'selected' : ''}`} onClick={() => setSelectedAddress(addr.id)}>
                  <div className="addr-radio">{selectedAddress === addr.id ? '🔵' : '⚪'}</div>
                  <div>
                    <strong>{addr.full_name}</strong>
                    <p>{addr.street}, {addr.city}, {addr.state} - {addr.pincode}</p>
                    <p>📞 {addr.phone}</p>
                  </div>
                </div>
              ))}
              <details className="add-address-form">
                <summary>+ Add New Address</summary>
                <form onSubmit={handleAddAddress}>
                  {[['full_name','Full Name','text'],['street','Street Address','text'],['city','City','text'],['state','State','text'],['pincode','Pincode','text'],['phone','Phone','tel']].map(([name,ph,type]) => (
                    <div key={name} className="form-group">
                      <input className="form-input" type={type} placeholder={ph} value={newAddress[name]} onChange={e => setNewAddress({...newAddress, [name]: e.target.value})} required />
                    </div>
                  ))}
                  <button className="btn btn-outline btn-sm" type="submit">Save Address</button>
                </form>
              </details>
              <button className="btn btn-primary" onClick={() => setStep(2)} disabled={!selectedAddress}>Continue →</button>
            </div>
          )}

          {/* Step 2: Payment */}
          {step === 2 && (
            <div className="checkout-section">
              <h3>Payment Method</h3>
              <div className="payment-options">
                <div className="payment-option selected">
                  <span className="pay-icon">💵</span>
                  <div><strong>Cash on Delivery</strong><p>Pay when your order is delivered</p></div>
                  <div className="pay-radio">🔵</div>
                </div>
              </div>
              <div className="form-group" style={{ marginTop: 16 }}>
                <label className="form-label">Coupon Code (Optional)</label>
                <div style={{ display: 'flex', gap: 10 }}>
                  <input className="form-input" placeholder="Enter coupon (e.g. SAVE10)" value={couponCode} onChange={e => setCouponCode(e.target.value)} />
                  <button className="btn btn-outline btn-sm">Apply</button>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn btn-outline" onClick={() => setStep(1)}>← Back</button>
                <button className="btn btn-primary" onClick={() => setStep(3)}>Review Order →</button>
              </div>
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div className="checkout-section">
              <h3>Review Your Order</h3>
              {cartItems.map(item => (
                <div key={item.id} className="review-item-row">
                  <span style={{ width: 36, height: 36, borderRadius: 8, overflow: 'hidden', flexShrink: 0, background: 'linear-gradient(135deg,#50C878,#FF6584)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 14 }}>
                    {item.image_url ? <img src={item.image_url} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : item.name?.charAt(0)}
                  </span>
                  <span style={{ flex: 1 }}>{item.name} x{item.quantity}</span>
                  <strong>₹{(item.price * item.quantity).toLocaleString()}</strong>
                </div>
              ))}
              <div style={{ borderTop: '1px solid #F5F7FA', paddingTop: 14, marginTop: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#8E9AAB', marginBottom: 6 }}>
                  <span>Payment</span><span>Cash on Delivery</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 800, color: '#50C878' }}>
                  <span>Total</span><span>₹{total.toLocaleString()}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
                <button className="btn btn-outline" onClick={() => setStep(2)}>← Back</button>
                <button className="btn btn-primary" onClick={handlePlaceOrder} disabled={loading}>
                  {loading ? 'Placing...' : '🎉 Place Order'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="cart-summary">
          <h3 className="summary-title">Price Details</h3>
          <div className="summary-row"><span>MRP Total</span><span>₹{parseFloat(cartTotal).toLocaleString()}</span></div>
          <div className="summary-row"><span>Discount</span><span className="text-success">−₹{discount}</span></div>
          <div className="summary-row"><span>Delivery</span><span className="text-success">FREE</span></div>
          <div className="summary-divider" />
          <div className="summary-total"><span>Total Payable</span><strong>₹{total.toLocaleString()}</strong></div>
          <div style={{ fontSize: 12, color: '#22C55E', textAlign: 'center', marginTop: 10, fontWeight: 600 }}>
            🎉 You save ₹{discount}!
          </div>
        </div>
      </div>
    </div>
  );
}
