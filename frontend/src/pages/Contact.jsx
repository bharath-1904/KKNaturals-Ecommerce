import { useState } from 'react';
import { toast } from 'react-toastify';
import { contactAPI } from '../services/api';
import './Contact.css';

// Line-style SVG icons matching the reference image
const Icon = ({ d, children, viewBox = "0 0 24 24" }) => (
  <svg viewBox={viewBox} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

const contactCards = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 012 1.18 2 2 0 014 1h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 8.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/>
      </svg>
    ),
    label: 'Phone',
    value: '8608635927',
    sub: 'Cell / Direct Call',
    color: '#333',
    bg: '#f5f5f5',
    href: 'tel:8608635927',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="16" rx="2"/>
        <path d="M22 7L12 13 2 7"/>
      </svg>
    ),
    label: 'Email',
    value: 'naturalproductskk@gmail.com',
    sub: 'Reply within 24 hours',
    color: '#333',
    bg: '#f5f5f5',
    href: 'mailto:naturalproductskk@gmail.com',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/>
        <circle cx="12" cy="10" r="3"/>
      </svg>
    ),
    label: 'Address',
    value: '27, Balasubramaniam nagar',
    sub: 'ITI back side, G.N.Mills, Coimbatore -641029',
    color: '#333',
    bg: '#f5f5f5',
    href: 'https://maps.google.com/?q=27,+Balasubramaniam+nagar,+G.N.Mills,+Coimbatore+-641029',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <line x1="2" y1="12" x2="22" y2="12"/>
        <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>
      </svg>
    ),
    label: 'Website',
    value: 'www.kknaturals.com',
    sub: 'Visit our website',
    color: '#333',
    bg: '#f5f5f5',
    href: '#',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <path d="M14.31 8l.82 4.47M9.26 15.97l-.82-4.47M16.87 8.5l-1.46.84M8.59 14.66l-1.46.84M6 10h12M6 14h12"/>
        <text x="7" y="16" strokeWidth="0" fill="currentColor" fontSize="10" fontWeight="bold">@</text>
      </svg>
    ),
    label: 'Social',
    value: '@kknaturals',
    sub: 'Follow us online',
    color: '#333',
    bg: '#f5f5f5',
    href: '#',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
      </svg>
    ),
    label: 'Live Chat',
    value: 'Chat with us',
    sub: 'Available 24/7',
    color: '#333',
    bg: '#f5f5f5',
    href: '#',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 18v-6a9 9 0 0118 0v6"/>
        <path d="M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z"/>
      </svg>
    ),
    label: 'Customer Support',
    value: 'Dedicated Support',
    sub: 'Personal assistance',
    color: '#333',
    bg: '#f5f5f5',
    href: '#',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="2" width="14" height="20" rx="2"/>
        <line x1="12" y1="18" x2="12" y2="18"/>
      </svg>
    ),
    label: 'Mobile',
    value: '8838648745',
    sub: 'WhatsApp Business',
    color: '#333',
    bg: '#f5f5f5',
    href: 'https://wa.me/918838648745',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
        <rect x="9" y="1" width="6" height="4" rx="1" ry="1"/>
        <line x1="9" y1="12" x2="15" y2="12"/>
        <line x1="9" y1="16" x2="12" y2="16"/>
      </svg>
    ),
    label: 'Feedback',
    value: 'Share your feedback',
    sub: 'We value your opinion',
    color: '#333',
    bg: '#f5f5f5',
    href: '#',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
        <path d="M15.54 8.46a5 5 0 010 7.07"/>
        <path d="M19.07 4.93a10 10 0 010 14.14"/>
      </svg>
    ),
    label: 'Announcements',
    value: 'Stay updated',
    sub: 'News & offers',
    color: '#333',
    bg: '#f5f5f5',
    href: '#',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/>
        <line x1="12" y1="17" x2="12.01" y2="17"/>
      </svg>
    ),
    label: 'FAQ',
    value: 'Help Center',
    sub: 'Find quick answers',
    color: '#333',
    bg: '#f5f5f5',
    href: '#',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
    ),
    label: 'Info',
    value: 'About KKNaturals',
    sub: 'Learn more about us',
    color: '#333',
    bg: '#f5f5f5',
    href: '#',
  },
];

const faqs = [
  { q: 'How long does delivery take?', a: 'We deliver within 3–5 business days across India. Express delivery available for select cities.' },
  { q: 'Can I return a product?', a: 'Yes! We have a 7-day easy return policy. Contact our support team to initiate a return.' },
  { q: 'Is Cash on Delivery available?', a: 'Yes, COD is available for all orders across India.' },
  { q: 'How do I track my order?', a: 'You can track your order from the "My Orders" section in your account.' },
];

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    setSending(true);
    try {
      await contactAPI.send(form);
      toast.success("Message sent! We'll get back to you soon. 📬");
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="contact-page">
      {/* Hero */}
      <div className="contact-hero">
        <h1>Contact Us</h1>
        <p>We're here to help! Reach out to us through any of the channels below.</p>
      </div>

      <div className="container">

        {/* Contact Cards */}
        <div className="contact-cards-grid">
          {contactCards.map((card, i) => (
            <a key={i} href={card.href} className="contact-card">
              <div className="contact-card-icon">
                {card.icon}
              </div>
              <div className="contact-card-info">
                <div className="contact-card-label">{card.label}</div>
                <div className="contact-card-value">{card.value}</div>
                <div className="contact-card-sub">{card.sub}</div>
              </div>
            </a>
          ))}
        </div>

        {/* Form + FAQ */}
        <div className="contact-bottom">

          {/* Message Form */}
          <div className="contact-form-box">
            <h2>Send a Message</h2>
            <p>Fill out the form and we'll respond within 24 hours.</p>
            <form onSubmit={handleSubmit} className="contact-form">
              <div className="contact-form-row">
                <div className="form-group">
                  <label>Your Name</label>
                  <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="John Doe" required />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required />
                </div>
              </div>
              <div className="form-group">
                <label>Subject</label>
                <input type="text" name="subject" value={form.subject} onChange={handleChange} placeholder="How can we help?" />
              </div>
              <div className="form-group">
                <label>Message</label>
                <textarea name="message" value={form.message} onChange={handleChange} placeholder="Write your message here..." rows={5} required />
              </div>
              <button type="submit" className="contact-send-btn" disabled={sending}>
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>

          {/* FAQ */}
          <div className="contact-faq-box">
            <h2>Frequently Asked Questions</h2>
            <p>Quick answers to common questions.</p>
            <div className="faq-list">
              {faqs.map((faq, i) => (
                <div key={i} className={`faq-item ${openFaq === i ? 'open' : ''}`}>
                  <div className="faq-question" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                    <span>{faq.q}</span>
                    <span className="faq-arrow">{openFaq === i ? '▲' : '▼'}</span>
                  </div>
                  {openFaq === i && <div className="faq-answer">{faq.a}</div>}
                </div>
              ))}
            </div>

            {/* Social */}
            <div className="contact-social">
              <h3>Follow Us</h3>
              <div className="social-icons">
                {[
                  { icon: '📘', label: 'Facebook', href: '#' },
                  { icon: '📸', label: 'Instagram', href: '#' },
                  { icon: '🐦', label: 'Twitter', href: '#' },
                  { icon: '▶️', label: 'YouTube', href: '#' },
                ].map(s => (
                  <a key={s.label} href={s.href} className="social-icon-btn" title={s.label}>
                    {s.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
