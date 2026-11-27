import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../lib/format';

export function CartPage() {
  const { cart, loading, mutatingId, updateQuantity, removeItem, clearCart } = useCart();
  const { user } = useAuth();
  const [simDialogOpen, setSimDialogOpen] = useState(false);
  const simDialogRef = useRef(null);

  useEffect(() => {
    document.title = `Shopping Cart (${cart.itemCount}) | Vespera Market`;
  }, [cart.itemCount]);

  useEffect(() => {
    const dialog = simDialogRef.current;
    if (!dialog) return;
    if (simDialogOpen && !dialog.open) dialog.showModal();
    else if (!simDialogOpen && dialog.open) dialog.close();
  }, [simDialogOpen]);

  const estimatedShipping = cart.subtotal >= 150 || cart.subtotal === 0 ? 0 : 12;
  const estimatedTotal = Number((cart.subtotal + estimatedShipping).toFixed(2));

  return (
    <div className="container" style={{ paddingBlockStart: '1.75rem' }}>
      <div className="section-header">
        <div>
          <h1 className="section-title" style={{ fontSize: '2rem' }}>
            Shopping Cart
          </h1>
          <p className="section-meta">
            {user
              ? `Synced to your MongoDB account (${user.email})`
              : 'Saved locally as guest — sign in to persist in MongoDB.'}
          </p>
        </div>
        {cart.items.length > 0 ? (
          <button
            type="button"
            className="btn btn-ghost"
            disabled={mutatingId === 'clear'}
            onClick={clearCart}
          >
            Clear Cart
          </button>
        ) : null}
      </div>

      {loading ? (
        <p className="hint" style={{ paddingBlock: '2rem' }}>
          Loading cart…
        </p>
      ) : cart.items.length === 0 ? (
        <div className="summary-card" style={{ textAlign: 'center', paddingBlock: '3.5rem', marginBlockEnd: '4rem' }}>
          <ShoppingBag
            size={44}
            style={{ marginInline: 'auto', marginBlockEnd: '0.9rem', color: 'var(--ink-muted)' }}
            aria-hidden="true"
          />
          <h2 style={{ margin: '0 0 0.5rem' }}>Your cart is empty</h2>
          <p className="hint" style={{ margin: '0 0 1.35rem' }}>
            Add products from the catalog to test cart quantity updates and persistence.
          </p>
          <Link to="/" className="btn btn-primary">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="cart-page-grid">
          <ul className="cart-list">
            {cart.items.map(({ product, quantity, lineTotal }) => {
              const busy = mutatingId === product._id;
              return (
                <li
                  key={product._id}
                  className="cart-item-row"
                  style={{ viewTransitionName: `cart-item-${product._id}`, gridTemplateColumns: '104px 1fr' }}
                >
                  <Link to={`/products/${product.slug}`}>
                    <img
                      src={product.images?.[0] || '/images/hero-studio.svg'}
                      alt={product.title}
                      width="104"
                      height="104"
                      className="cart-item-img"
                      style={{ inlineSize: '104px', blockSize: '104px' }}
                    />
                  </Link>
                  <div className="cart-item-info">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem' }}>
                      <div>
                        <span className="hint">{product.category}</span>
                        <Link
                          to={`/products/${product.slug}`}
                          style={{ fontWeight: 700, textDecoration: 'none', fontSize: '1.05rem', display: 'block' }}
                        >
                          {product.title}
                        </Link>
                      </div>
                      <strong style={{ fontSize: '1.05rem' }}>{formatCurrency(lineTotal)}</strong>
                    </div>

                    <p className="hint" style={{ margin: 0 }}>
                      {formatCurrency(product.price)} each · {product.stock} in stock
                    </p>

                    <div className="cart-item-controls" style={{ marginBlockStart: '0.35rem' }}>
                      <div className="qty-stepper" aria-label={`Quantity for ${product.title}`}>
                        <button
                          type="button"
                          className="qty-btn"
                          disabled={busy}
                          aria-label={`Decrease quantity of ${product.title}`}
                          onClick={() => updateQuantity(product._id, quantity - 1)}
                        >
                          <Minus size={15} aria-hidden="true" />
                        </button>
                        <span className="qty-value">{quantity}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          disabled={busy || quantity >= product.stock}
                          aria-label={`Increase quantity of ${product.title}`}
                          onClick={() => updateQuantity(product._id, quantity + 1)}
                        >
                          <Plus size={15} aria-hidden="true" />
                        </button>
                      </div>

                      <button
                        type="button"
                        className="remove-btn"
                        disabled={busy}
                        onClick={() => removeItem(product._id, product.title)}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <aside className="summary-card" aria-label="Order summary">
            <h2 style={{ marginTop: 0, fontSize: '1.25rem' }}>Order Summary (Demo)</h2>
            <div className="summary-row">
              <span>Items ({cart.itemCount})</span>
              <span>{formatCurrency(cart.subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>Estimated Shipping</span>
              <span>{estimatedShipping === 0 ? 'Free' : formatCurrency(estimatedShipping)}</span>
            </div>
            <div className="summary-row summary-total">
              <span>Estimated Total</span>
              <span>{formatCurrency(estimatedTotal)}</span>
            </div>

            <p className="hint" style={{ marginBlock: '0.85rem 1.1rem' }}>
              This project is a demonstration clone. No real payments, billing, or shipments occur.
            </p>

            <div style={{ display: 'grid', gap: '0.6rem' }}>
              <button
                type="button"
                className="btn btn-accent btn-full"
                onClick={() => setSimDialogOpen(true)}
              >
                Simulate Order Summary
              </button>
              <Link to="/" className="btn btn-secondary btn-full">
                Continue Shopping
              </Link>
            </div>
          </aside>
        </div>
      )}

      <dialog
        ref={simDialogRef}
        className="modal-dialog"
        aria-labelledby="sim-order-title"
        onCancel={(e) => {
          e.preventDefault();
          setSimDialogOpen(false);
        }}
        onClick={(e) => {
          if (e.target === simDialogRef.current) setSimDialogOpen(false);
        }}
      >
        <div className="modal-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '0.85rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle2 size={22} color="var(--success)" aria-hidden="true" />
              <h2 id="sim-order-title" style={{ margin: 0, fontSize: '1.2rem' }}>
                Simulated Demo Checkout
              </h2>
            </div>
            <button type="button" className="icon-btn" aria-label="Close" onClick={() => setSimDialogOpen(false)}>
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <p style={{ margin: '0 0 0.75rem', color: 'var(--ink-secondary)' }}>
            Summary calculated for <strong>{cart.itemCount}</strong> item(s) totaling{' '}
            <strong>{formatCurrency(estimatedTotal)}</strong>.
          </p>
          <p style={{ margin: '0 0 1.25rem', color: 'var(--ink-secondary)' }}>
            Because Vespera Market is an e-commerce demonstration clone, no payment is charged and no
            order is dispatched.
          </p>
          <button type="button" className="btn btn-primary btn-full" onClick={() => setSimDialogOpen(false)}>
            Return to Cart
          </button>
        </div>
      </dialog>
    </div>
  );
}
