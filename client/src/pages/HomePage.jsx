import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { ProductCard } from '../components/ProductCard';

export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'All';
  const activeSort = searchParams.get('sort') || 'featured';
  const activeQuery = searchParams.get('search') || '';

  const [searchInput, setSearchInput] = useState(activeQuery);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title =
      activeCategory && activeCategory !== 'All'
        ? `${activeCategory} | Vespera Market`
        : 'Vespera Market — Curated Goods & Electronics (Demo)';
  }, [activeCategory]);

  useEffect(() => {
    setSearchInput(activeQuery);
  }, [activeQuery]);

  useEffect(() => {
    let cancelled = false;
    async function loadProducts() {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        if (activeCategory && activeCategory !== 'All') params.set('category', activeCategory);
        if (activeSort) params.set('sort', activeSort);
        if (activeQuery) params.set('search', activeQuery);

        const data = await apiRequest(`/products?${params.toString()}`);
        if (!cancelled) {
          setProducts(data.products || []);
          setTotal(data.total || 0);
          setCategories(data.categories || []);
        }
      } catch (err) {
        if (!cancelled) setError(err.message || 'Could not load products.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadProducts();
    return () => {
      cancelled = true;
    };
  }, [activeCategory, activeSort, activeQuery]);

  const totalCatalogCount = useMemo(
    () => categories.reduce((sum, c) => sum + c.count, 0),
    [categories]
  );

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('search', searchInput.trim());
  };

  const clearFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  return (
    <>
      <section className="hero-section" aria-labelledby="hero-heading">
        <div className="container">
          <div className="hero-card">
            <div>
              <span className="hero-eyebrow">Autumn Studio Collection</span>
              <h1 id="hero-heading" className="hero-title">
                Thoughtful essentials for desk, sound, and home.
              </h1>
              <p className="hero-subtitle">
                Explore tactile hardware, quiet acoustics, and everyday carry designed for long-term
                utility. Built as a full-stack React, Node.js, and MongoDB demonstration storefront.
              </p>
              <div className="hero-cta-row">
                <a href="#catalog" className="btn btn-primary">
                  <span>Browse Collection</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </a>
                <Link to="/products/aether-studio-anc-headphones" className="btn btn-secondary">
                  View Flagship Headphones
                </Link>
              </div>
            </div>

            <div className="hero-media">
              <img
                src="/images/hero-studio.svg"
                alt="Curated collection featuring Aether Studio headphones, Kyoto pour-over kettle, and Chronos field watch"
                width="1200"
                height="840"
                fetchPriority="high"
              />
            </div>
          </div>
        </div>
      </section>

      <section id="catalog" className="catalog-section" aria-labelledby="catalog-heading">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 id="catalog-heading" className="section-title">
                {activeCategory === 'All' ? 'All Products' : activeCategory}
              </h2>
              <p className="section-meta">
                Showing {products.length} {products.length === 1 ? 'item' : 'items'}
                {activeQuery ? ` matching "${activeQuery}"` : ''}
              </p>
            </div>
            {(activeCategory !== 'All' || activeQuery || activeSort !== 'featured') && (
              <button type="button" className="btn btn-ghost" onClick={clearFilters}>
                <X size={15} aria-hidden="true" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          <div className="catalog-toolbar">
            <div className="toolbar-top">
              <search className="search-form">
                <form className="search-form" onSubmit={handleSearchSubmit} role="search">
                  <label htmlFor="catalog-search" className="visually-hidden">
                    Search products
                  </label>
                  <div className="search-input-wrap">
                    <Search size={17} className="search-input-icon" aria-hidden="true" />
                    <input
                      id="catalog-search"
                      name="search"
                      type="search"
                      className="search-input"
                      placeholder="Search headphones, keyboards, ceramics…"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      enterKeyHint="search"
                      spellCheck={false}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary">
                    Search
                  </button>
                </form>
              </search>

              <div className="sort-group">
                <SlidersHorizontal size={16} color="var(--ink-secondary)" aria-hidden="true" />
                <label htmlFor="catalog-sort" className="visually-hidden">
                  Sort products
                </label>
                <select
                  id="catalog-sort"
                  className="sort-select"
                  value={activeSort}
                  onChange={(e) => updateParam('sort', e.target.value)}
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                  <option value="newest">Newest Arrivals</option>
                </select>
              </div>
            </div>

            <div className="category-pills" role="group" aria-label="Filter by category">
              <button
                type="button"
                className="pill-btn"
                aria-pressed={activeCategory === 'All'}
                onClick={() => updateParam('category', 'All')}
              >
                <span>All</span>
                {totalCatalogCount > 0 ? <span>({totalCatalogCount})</span> : null}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  className="pill-btn"
                  aria-pressed={activeCategory === cat.name}
                  onClick={() => updateParam('category', cat.name)}
                >
                  <span>{cat.name}</span>
                  <span>({cat.count})</span>
                </button>
              ))}
            </div>
          </div>

          {error ? (
            <div className="form-alert" role="alert">
              {error}
            </div>
          ) : loading ? (
            <div className="product-grid" aria-busy="true" aria-label="Loading products">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="product-card"
                  style={{ minBlockSize: '390px', background: 'var(--bg-subtle)' }}
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="summary-card" style={{ textAlign: 'center', paddingBlock: '3rem' }}>
              <h3 style={{ margin: '0 0 0.5rem' }}>No matching products found</h3>
              <p className="hint" style={{ margin: '0 0 1.25rem' }}>
                Try clearing your search query or switching to All categories ({total} total results).
              </p>
              <button type="button" className="btn btn-primary" onClick={clearFilters}>
                Show All Products
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {products.map((product, index) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  prioritizeImage={index < 4}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
