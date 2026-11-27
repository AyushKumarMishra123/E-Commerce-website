import { useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../lib/format';

export function CartDrawer() {
  const {
    cart,
    mutatingId,
    updateQuantity,
    removeItem,
    clearCart,
    setDrawerOpen,
    registerDrawerControls,
  } = useCart();
  const { user } = useAuth();

  const dialogRef = useRef(null);
  const scrollerRef = useRef(null);
  const sheetRef = useRef(null);

  const closeDrawer = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollTo({ left: 0, behavior: 'auto' });
  }, []);

  const openDrawer = useCallback(async () => {
    const dialog = dialogRef.current;
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    if (!dialog || !scroller || !sheet) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    if (!CSS.supports('scroll-initial-target', 'nearest')) {
      scroller.scrollTo({ left: 0, behavior: 'instant' });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }

    scroller.scrollTo({ left: scroller.scrollWidth, behavior: 'auto' });
  }, []);

  useEffect(() => {
    registerDrawerControls({ open: openDrawer, close: closeDrawer });
  }, [openDrawer, closeDrawer, registerDrawerControls]);

  useEffect(() => {
    const dialog = dialogRef.current;
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    if (!dialog || !scroller || !sheet) return;

    const visibleThreshold = Math.min(0.05, 1 / Math.max(1, window.innerWidth));
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        if (entry.intersectionRatio < visibleThreshold && dialog.open) {
          dialog.close();
          setDrawerOpen(false);
        } else if (entry.intersectionRatio >= 0.98) {
          setDrawerOpen(true);
        }
      },
      { root: dialog, threshold: [visibleThreshold, 1] }
    );
    observer.observe(sheet);

    let onScroll;
    if (!CSS.supports('animation-timeline: scroll()')) {
      onScroll = () => {
        const maxScroll = Math.max(1, scroller.scrollWidth - scroller.clientWidth);
        const ratio = Math.max(0, Math.min(1, scroller.scrollLeft / maxScroll));
        dialog.style.setProperty('--drawer-backdrop', String(ratio));
      };
      scroller.addEventListener('scroll', onScroll, { passive: true });
    }

    const onDialogClick = (event) => {
      if (!sheet.contains(event.target)) closeDrawer();
    };

    const onCancel = (event) => {
      if (event.cancelable) {
        event.preventDefault();
        closeDrawer();
      }
    };

    dialog.addEventListener('click', onDialogClick);
    dialog.addEventListener('cancel', onCancel);

    return () => {
      observer.disconnect();
      if (onScroll) scroller.removeEventListener('scroll', onScroll);
      dialog.removeEventListener('click', onDialogClick);
      dialog.removeEventListener('cancel', onCancel);
    };
  }, [closeDrawer, setDrawerOpen]);

  return (
    <dialog
      ref={dialogRef}
      id="cart-drawer"
      className="Drawer Drawer--right"
      aria-label="Shopping cart"
    >
      <div ref={scrollerRef} className="Drawer-scroller">
        <aside ref={sheetRef} className="Drawer-sheet">
          <div className="drawer-header">
            <h2 className="drawer-title">Your Cart ({cart.itemCount})</h2>
            <button
              type="button"
              className="icon-btn"
              aria-label="Close shopping cart"
              autoFocus
              onClick={closeDrawer}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="drawer-body">
            {!user && cart.items.length > 0 ? (
              <div className="form-success" style={{ marginBlockEnd: '1rem' }}>
                Shopping as guest.{' '}
                <Link to="/auth" onClick={closeDrawer} style={{ fontWeight: 700 }}>
                  Sign in
                </Link>{' '}
                to save your cart to your MongoDB account.
              </div>
            ) : null}

            {cart.items.length === 0 ? (
              <div style={{ textAlign: 'center', paddingBlock: '3rem 2rem' }}>
                <ShoppingBag
                  size={40}
                  style={{ marginInline: 'auto', marginBlockEnd: '0.85rem', color: 'var(--ink-muted)' }}
                  aria-hidden="true"
                />
                <p style={{ margin: '0 0 0.4rem', fontWeight: 700 }}>Your cart is empty</p>
                <p style={{ margin: '0 0 1.25rem', color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
                  Explore curated audio, workspace, and everyday carry essentials.
                </p>
                <button type="button" className="btn btn-primary" onClick={closeDrawer}>
                  Browse Products
                </button>
              </div>
            ) : (
              <ul className="cart-list">
                {cart.items.map(({ product, quantity, lineTotal }) => {
                  const busy = mutatingId === product._id;
                  return (
                    <li
                      key={product._id}
                      className="cart-item-row"
                      style={{ viewTransitionName: `cart-item-${product._id}` }}
                    >
                      <Link to={`/products/${product.slug}`} onClick={closeDrawer}>
                        <img
                          src={product.images?.[0] || '/images/hero-studio.svg'}
                          alt={product.title}
                          width="76"
                          height="76"
                          className="cart-item-img"
                        />
                      </Link>
                      <div className="cart-item-info">
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                          <Link
                            to={`/products/${product.slug}`}
                            onClick={closeDrawer}
                            style={{ fontWeight: 700, textDecoration: 'none', fontSize: '0.94rem' }}
                          >
                            {product.title}
                          </Link>
                          <strong style={{ whiteSpace: 'nowrap', fontSize: '0.94rem' }}>
                            {formatCurrency(lineTotal)}
                          </strong>
                        </div>
                        <span className="hint">{formatCurrency(product.price)} each</span>

                        <div className="cart-item-controls">
                          <div className="qty-stepper" aria-label={`Quantity for ${product.title}`}>
                            <button
                              type="button"
                              className="qty-btn"
                              disabled={busy}
                              aria-label={`Decrease quantity of ${product.title}`}
                              onClick={() => updateQuantity(product._id, quantity - 1)}
                            >
                              <Minus size={14} aria-hidden="true" />
                            </button>
                            <span className="qty-value">{quantity}</span>
                            <button
                              type="button"
                              className="qty-btn"
                              disabled={busy || quantity >= product.stock}
                              aria-label={`Increase quantity of ${product.title}`}
                              onClick={() => updateQuantity(product._id, quantity + 1)}
                            >
                              <Plus size={14} aria-hidden="true" />
                            </button>
                          </div>

                          <button
                            type="button"
                            className="remove-btn"
                            disabled={busy}
                            onClick={() => removeItem(product._id, product.title)}
                            aria-label={`Remove ${product.title} from cart`}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {cart.items.length > 0 ? (
            <div className="drawer-footer">
              <div className="summary-row" style={{ marginBlockEnd: '0.75rem' }}>
                <span>Subtotal</span>
                <strong style={{ fontSize: '1.1rem' }}>{formatCurrency(cart.subtotal)}</strong>
              </div>
              <p className="hint" style={{ margin: '0 0 0.85rem' }}>
                Demonstration only — no real payments or orders are processed.
              </p>
              <div style={{ display: 'grid', gap: '0.5rem' }}>
                <Link to="/cart" className="btn btn-primary btn-full" onClick={closeDrawer}>
                  View Full Cart &amp; Demo Summary
                </Link>
                <button
                  type="button"
                  className="btn btn-ghost btn-full"
                  disabled={mutatingId === 'clear'}
                  onClick={clearCart}
                >
                  Clear Cart
                </button>
              </div>
            </div>
          ) : null}
        </aside>
      </div>
    </dialog>
  );
}
