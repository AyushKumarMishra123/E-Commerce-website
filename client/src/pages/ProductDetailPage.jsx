import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ChevronRight, Minus, Plus, ShieldCheck, ShoppingBag } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { formatCurrency } from '../lib/format';
import { useCart } from '../context/CartContext';
import { StarRating } from '../components/StarRating';
import { ProductCard } from '../components/ProductCard';

export function ProductDetailPage() {
  const { slugOrId } = useParams();
  const { addItem, mutatingId } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      setActiveImageIdx(0);
      setQuantity(1);
      try {
        const data = await apiRequest(`/products/${slugOrId}`);
        if (!cancelled) {
          setProduct(data.product);
          setRelated(data.related || []);
          document.title = `${data.product.title} | Vespera Market`;
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Product could not be loaded.');
          document.title = 'Product Not Found | Vespera Market';
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [slugOrId]);

  if (loading) {
    return (
      <div className="container" style={{ paddingBlock: '3rem' }} aria-busy="true">
        <p className="hint">Loading product details…</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container" style={{ paddingBlock: '3rem' }}>
        <div className="summary-card" style={{ maxInlineSize: '34rem', marginInline: 'auto' }}>
          <h1 style={{ marginTop: 0 }}>Product unavailable</h1>
          <p style={{ color: 'var(--ink-secondary)' }}>{error || 'We could not find this item.'}</p>
          <Link to="/" className="btn btn-primary">
            Return to Catalog
          </Link>
        </div>
      </div>
    );
  }

  const images = product.images?.length ? product.images : ['/images/hero-studio.svg'];
  const activeImage = images[activeImageIdx] || images[0];
  const outOfStock = product.stock < 1;
  const maxQty = Math.min(99, Math.max(1, product.stock));
  const isBusy = mutatingId === product._id;

  return (
    <div className="container">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Shop All</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <Link to={`/?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span aria-current="page" style={{ color: 'var(--ink-primary)', fontWeight: 500 }}>
          {product.title}
        </span>
      </nav>

      <div className="product-detail-layout">
        <div>
          <div className="gallery-main">
            <img
              src={activeImage}
              alt={`${product.title} view ${activeImageIdx + 1}`}
              width="800"
              height="800"
              fetchPriority="high"
            />
          </div>

          {images.length > 1 ? (
            <div className="gallery-thumbs" role="group" aria-label="Product image views">
              {images.map((src, idx) => (
                <button
                  key={src}
                  type="button"
                  className="thumb-btn"
                  aria-label={`View image ${idx + 1} of ${product.title}`}
                  aria-pressed={idx === activeImageIdx}
                  onClick={() => setActiveImageIdx(idx)}
                >
                  <img
                    src={src}
                    alt=""
                    width="84"
                    height="84"
                    fetchPriority={idx === 0 ? undefined : 'low'}
                    loading={idx === 0 ? undefined : 'lazy'}
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="detail-panel">
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.65rem', marginBlockEnd: '0.5rem' }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent)' }}>
                {product.brand}
              </span>
              <span className="hint">SKU {product.sku}</span>
            </div>
            <h1 className="detail-title">{product.title}</h1>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem' }}>
            <StarRating rating={product.rating} reviewCount={product.reviewCount} />
            <span className={`stock-pill ${outOfStock ? 'stock-pill--out' : ''}`}>
              {outOfStock ? 'Out of stock' : `In stock (${product.stock} ready)`}
            </span>
          </div>

          <div className="price-stack">
            <span style={{ fontSize: '1.85rem', fontWeight: 700 }}>{formatCurrency(product.price)}</span>
            {product.compareAtPrice ? (
              <span className="price-compare" style={{ fontSize: '1.1rem' }}>
                {formatCurrency(product.compareAtPrice)}
              </span>
            ) : null}
          </div>

          <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '1.02rem' }}>
            {product.description}
          </p>

          <div className="purchase-box">
            <div className="qty-stepper" aria-label="Select quantity">
              <button
                type="button"
                className="qty-btn"
                disabled={quantity <= 1 || outOfStock}
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                <Minus size={16} aria-hidden="true" />
              </button>
              <span className="qty-value">{quantity}</span>
              <button
                type="button"
                className="qty-btn"
                disabled={quantity >= maxQty || outOfStock}
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              >
                <Plus size={16} aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: '1 1 200px' }}
              disabled={outOfStock || isBusy}
              onClick={() => addItem(product, quantity, { openDrawer: true })}
            >
              <ShoppingBag size={18} aria-hidden="true" />
              <span>{outOfStock ? 'Out of Stock' : isBusy ? 'Adding to Cart…' : 'Add to Cart'}</span>
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: 'var(--ink-secondary)', fontSize: '0.88rem' }}>
            <ShieldCheck size={18} color="var(--accent)" aria-hidden="true" />
            <span>Demo storefront item — simulated cart only, no real checkout or payment.</span>
          </div>

          {product.highlights?.length ? (
            <div>
              <h2 style={{ fontSize: '1.05rem', margin: '0 0 0.6rem' }}>Key Highlights</h2>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.45rem' }}>
                {product.highlights.map((item) => (
                  <li key={item} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--ink-secondary)' }}>
                    <Check size={16} color="var(--success)" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {product.specs?.length ? (
            <div>
              <h2 style={{ fontSize: '1.05rem', margin: '0 0 0.6rem' }}>Technical Specifications</h2>
              <table className="specs-table">
                <tbody>
                  {product.specs.map((spec) => (
                    <tr key={spec.label}>
                      <th scope="row">{spec.label}</th>
                      <td>{spec.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </div>

      {related.length > 0 ? (
        <section style={{ paddingBlock: '1rem 4rem' }} aria-labelledby="related-heading">
          <div className="section-header">
            <h2 id="related-heading" className="section-title">
              More in {product.category}
            </h2>
          </div>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
