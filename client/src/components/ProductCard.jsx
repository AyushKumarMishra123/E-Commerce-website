import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { formatCurrency } from '../lib/format';
import { useCart } from '../context/CartContext';
import { StarRating } from './StarRating';

export function ProductCard({ product, prioritizeImage = false }) {
  const { addItem, mutatingId } = useCart();
  const isBusy = mutatingId === product._id;
  const outOfStock = product.stock < 1;

  return (
    <article className="product-card">
      <Link to={`/products/${product.slug}`} className="product-card-media">
        <img
          src={product.images?.[0] || '/images/hero-studio.svg'}
          alt={product.title}
          width="800"
          height="800"
          loading={prioritizeImage ? undefined : 'lazy'}
        />
        {product.badge ? <span className="product-badge">{product.badge}</span> : null}
      </Link>

      <div className="product-card-body">
        <div className="product-meta-row">
          <span>{product.category}</span>
          <StarRating rating={product.rating} reviewCount={product.reviewCount} />
        </div>
        <Link to={`/products/${product.slug}`} className="product-title-link">
          {product.title}
        </Link>
        <p className="product-desc-clamp">{product.shortDescription}</p>
      </div>

      <div className="product-card-footer">
        <div className="price-stack">
          <span className="price-current">{formatCurrency(product.price)}</span>
          {product.compareAtPrice ? (
            <span className="price-compare">{formatCurrency(product.compareAtPrice)}</span>
          ) : null}
        </div>
        <button
          type="button"
          className="btn btn-primary"
          disabled={outOfStock || isBusy}
          onClick={() => addItem(product, 1, { openDrawer: true })}
          aria-label={`Add ${product.title} to cart`}
        >
          <Plus size={16} aria-hidden="true" />
          <span>{outOfStock ? 'Sold Out' : isBusy ? 'Adding…' : 'Add'}</span>
        </button>
      </div>
    </article>
  );
}
