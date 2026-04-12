import { useState, useEffect } from 'react';
import { contactAPI } from '../../services/api';
import { toast } from 'react-toastify';

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState(null);

  const fetchMessages = async () => {
    try {
      const res = await contactAPI.getMessages();
      setMessages(res.data.messages);
    } catch (err) {
      toast.error('Failed to fetch messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await contactAPI.markAsRead(id);
      setMessages(prev => prev.map(m => m.id === id ? { ...m, is_read: 1 } : m));
      toast.success('Marked as read');
    } catch (err) {
      toast.error('Update failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    try {
      await contactAPI.deleteMessage(id);
      setMessages(prev => prev.filter(m => m.id !== id));
      setSelectedMessage(null);
      toast.success('Message deleted');
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  return (
    <div>
      <h2 className="admin-page-title">Customer Messages 📬</h2>

      {loading ? (
        <div className="spinner" />
      ) : (
        <div className="card">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>From</th>
                  <th>Subject</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {messages.map((m) => (
                  <tr key={m.id} className={m.is_read ? '' : 'unread-row'} style={m.is_read ? {} : { background: '#f0f9ff' }}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{m.name}</div>
                      <div style={{ fontSize: 11, color: '#8E9AAB' }}>{m.email}</div>
                    </td>
                    <td style={{ fontWeight: m.is_read ? 400 : 700 }}>{m.subject || '(No Subject)'}</td>
                    <td style={{ fontSize: 12 }}>{new Date(m.created_at).toLocaleDateString('en-IN')}</td>
                    <td>
                      <span className={`badge badge-${m.is_read ? 'success' : 'warning'}`}>
                        {m.is_read ? 'Read' : 'New'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn-table-success" onClick={() => setSelectedMessage(m)}>View</button>
                        {!m.is_read && (
                          <button className="btn-table-warn" onClick={() => handleMarkAsRead(m.id)}>Read</button>
                        )}
                        <button 
                          className="btn-table-warn" 
                          style={{ background: '#fecaca', color: '#991b1b' }}
                          onClick={() => handleDelete(m.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {messages.length === 0 && (
            <div style={{ textAlign: 'center', padding: 40, color: '#8E9AAB' }}>No messages found</div>
          )}
        </div>
      )}

      {selectedMessage && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: 600 }}>
            <div className="modal-header">
              <h3>Message from {selectedMessage.name}</h3>
              <button className="modal-close" onClick={() => setSelectedMessage(null)}>×</button>
            </div>
            <div style={{ marginBottom: 20 }}>
              <div style={{ marginBottom: 15, paddingBottom: 15, borderBottom: '1px solid #f0f2ff' }}>
                <div style={{ fontSize: 11, color: '#8E9AAB', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>Subject</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: '#1A1D2E' }}>{selectedMessage.subject || '(No Subject)'}</div>
              </div>
              <div style={{ marginBottom: 15 }}>
                <div style={{ fontSize: 11, color: '#8E9AAB', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>Message</div>
                <div style={{ fontSize: 14, color: '#1A1D2E', lineHeight: 1.6, whiteSpace: 'pre-wrap', background: '#f8fafc', padding: 16, borderRadius: 12 }}>
                  {selectedMessage.message}
                </div>
              </div>
              <div style={{ fontSize: 12, color: '#8E9AAB' }}>
                Sent on {new Date(selectedMessage.created_at).toLocaleString('en-IN')}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              {!selectedMessage.is_read && (
                <button 
                  className="btn btn-primary" 
                  style={{ flex: 1 }} 
                  onClick={() => { handleMarkAsRead(selectedMessage.id); setSelectedMessage(null); }}
                >
                  Mark as Read
                </button>
              )}
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setSelectedMessage(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
