import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productAPI, categoryAPI } from '../services/api';
import ProductCard from '../components/ProductCard';
import BackButton from '../components/BackButton';
import './Products.css';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const category  = searchParams.get('category') || '';
  const search    = searchParams.get('search') || '';
  const sort      = searchParams.get('sort') || '';
  const minPrice  = searchParams.get('minPrice') || '';
  const maxPrice  = searchParams.get('maxPrice') || '';

  useEffect(() => {
    categoryAPI.getAll()
      .then(res => setCategories(res.data?.categories || []))
      .catch(err => console.error('Category Fetch Error:', err));
  }, []);

  useEffect(() => {
    setLoading(true);
    productAPI.getAll({ category, search, sort, minPrice, maxPrice, page, limit: 12 })
      .then(res => {
        setProducts(res.data?.products || []);
        setTotal(res.data?.total || 0);
        setPages(res.data?.pages || 1);
      })
      .catch(err => console.error('Product Fetch Error:', err))
      .finally(() => setLoading(false));
  }, [category, search, sort, minPrice, maxPrice, page]);

  const updateFilter = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) newParams.set(key, value);
    else newParams.delete(key);
    setSearchParams(newParams);
    setPage(1);
  };

  return (
    <div className="container page">
      <BackButton />
      <div className="products-layout">
        {/* Sidebar Filters */}
        <aside className="filters-sidebar">
          <h3 className="filter-title">Filters</h3>

          <div className="filter-group">
            <label className="filter-label">Category</label>
            <select className="form-input form-select" value={category} onChange={e => updateFilter('category', e.target.value)}>
              <option value="">All Categories</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-label">Sort By</label>
            <select className="form-input form-select" value={sort} onChange={e => updateFilter('sort', e.target.value)}>
              <option value="">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-label">Price Range</label>
            <div className="price-inputs">
              <input className="form-input" type="number" placeholder="Min ₹" value={minPrice} onChange={e => updateFilter('minPrice', e.target.value)} />
              <span>—</span>
              <input className="form-input" type="number" placeholder="Max ₹" value={maxPrice} onChange={e => updateFilter('maxPrice', e.target.value)} />
            </div>
          </div>

          <button className="btn btn-outline btn-full btn-sm" onClick={() => { setSearchParams({}); setPage(1); }}>
            Clear Filters
          </button>
        </aside>

        {/* Products */}
        <div className="products-main">
          {/* Category Banner — shown when a category is selected */}
          {category && (() => {
            const selectedCat = categories.find(c => String(c.id) === String(category));
            return selectedCat ? (
              <div className="category-banner">
                <div className="category-banner-inner">
                  {selectedCat.icon && <span className="cat-banner-icon">{selectedCat.icon}</span>}
                  {selectedCat.image_url && !selectedCat.icon && (
                    <img src={selectedCat.image_url} alt={selectedCat.name} className="cat-banner-img" />
                  )}
                  <div>
                    <div className="cat-banner-label">Category</div>
                    <div className="cat-banner-name">{selectedCat.name}</div>
                  </div>
                </div>
                <button
                  className="cat-banner-clear"
                  onClick={() => updateFilter('category', '')}
                  title="Clear category filter"
                >
                  ✕ Clear
                </button>
              </div>
            ) : null;
          })()}

          <div className="products-header">
            <div className="products-count">
              {search && <span>Results for "<strong>{search}</strong>" — </span>}
              <strong>{total}</strong> products found
            </div>
          </div>

          {loading ? (
            <div className="spinner" />
          ) : products.length === 0 ? (
            <div className="empty-state">
              <div className="emoji">🔍</div>
              <h3>No products found</h3>
              <p>Try adjusting your filters</p>
            </div>
          ) : (
            <>
              <div className="product-grid">
                {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
              </div>
              {/* Pagination */}
              {pages > 1 && (
                <div className="pagination">
                  <button className="page-btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>← Prev</button>
                  {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                    <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
                  ))}
                  <button className="page-btn" onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}>Next →</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
