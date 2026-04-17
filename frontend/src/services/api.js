import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'https://kknaturals-ekknaturals-officialcommerce-production.up.railway.app/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ─── Auth ──────────────────────────────────
export const authAPI = {
  register:       (data) => api.post('/auth/register', data),
  login:          (data) => api.post('/auth/login', data),
  getMe:          ()     => api.get('/auth/me'),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword:  (data) => api.post('/auth/reset-password', data),
};

// ─── Products ──────────────────────────────
export const productAPI = {
  getAll:  (params) => api.get('/products', { params }),
  getOne:  (id)     => api.get(`/products/${id}`),
  create:  (data)   => api.post('/products', data),
  update:  (id, data) => api.put(`/products/${id}`, data),
  delete:  (id)     => api.delete(`/products/${id}`),
};

// ─── Categories ────────────────────────────
export const categoryAPI = {
  getAll:  ()       => api.get('/categories'),
  create:  (data)   => api.post('/categories', data),
  update:  (id, d)  => api.put(`/categories/${id}`, d),
  delete:  (id)     => api.delete(`/categories/${id}`),
};

// ─── Cart ──────────────────────────────────
export const cartAPI = {
  get:     ()           => api.get('/cart'),
  add:     (data)       => api.post('/cart', data),
  update:  (id, qty)    => api.put(`/cart/${id}`, { quantity: qty }),
  remove:  (id)         => api.delete(`/cart/${id}`),
  clear:   ()           => api.delete('/cart/clear'),
};

// ─── Orders ────────────────────────────────
export const orderAPI = {
  place:   (data)  => api.post('/orders', data),
  getAll:  ()      => api.get('/orders'),
  getOne:  (id)    => api.get(`/orders/${id}`),
  cancel:  (id)    => api.put(`/orders/${id}/cancel`),
};

// ─── Wishlist ──────────────────────────────
export const wishlistAPI = {
  get:     ()          => api.get('/wishlist'),
  add:     (product_id)  => api.post('/wishlist', { product_id }),
  remove:  (productId)   => api.delete(`/wishlist/${productId}`),
};

// ─── Reviews ───────────────────────────────
export const reviewAPI = {
  getForProduct: (productId) => api.get(`/reviews/product/${productId}`),
  add:           (data)      => api.post('/reviews', data),
};

// ─── Admin ─────────────────────────────────
export const adminAPI = {
  dashboard:         ()          => api.get('/admin/dashboard'),
  getUsers:          ()          => api.get('/admin/users'),
  updateUserRole:    (id, role)  => api.put(`/admin/users/${id}/role`, { role }),
  updateUser:        (id, data)  => api.put(`/admin/users/${id}`, data),
  deleteUser:        (id)        => api.delete(`/admin/users/${id}`),
  getOrders:         (params)    => api.get('/admin/orders', { params }),
  updateOrderStatus: (id, data) => api.put(`/admin/orders/${id}/status`, data),
};

// ─── Profile ───────────────────────────────
export const profileAPI = {
  update:          (data)  => api.put('/profile', data),
  changePassword:  (data)  => api.put('/profile/password', data),
  getAddresses:    ()      => api.get('/profile/addresses'),
  addAddress:      (data)  => api.post('/profile/addresses', data),
  deleteAddress:   (id)    => api.delete(`/profile/addresses/${id}`),
};

// ─── Banners ───────────────────────────────
export const bannerAPI = {
  getActive: ()       => api.get('/banners'),
  getAll:    ()       => api.get('/banners/admin/all'),
  create:    (data)   => api.post('/banners', data),
  update:    (id, d)  => api.put(`/banners/${id}`, d),
  delete:    (id)     => api.delete(`/banners/${id}`),
};

// ─── Hero Settings ─────────────────────────
export const heroAPI = {
  get:    ()       => api.get('/hero'),
  update: (data)   => api.put('/hero', data),
};

// ─── Contact ───────────────────────────────
export const contactAPI = {
  send:          (data)   => api.post('/contact', data),
  getMessages:   ()       => api.get('/contact/admin'),
  markAsRead:    (id)     => api.put(`/contact/admin/${id}/read`),
  deleteMessage: (id)     => api.delete(`/contact/admin/${id}`),
};

// ─── Slider Images ─────────────────────────
export const sliderAPI = {
  getActive: ()       => api.get('/slider'),
  getAll:    ()       => api.get('/slider/admin/all'),
  create:    (data)   => api.post('/slider', data),
  update:    (id, d)  => api.put(`/slider/${id}`, d),
  delete:    (id)     => api.delete(`/slider/${id}`),
};

export default api;
