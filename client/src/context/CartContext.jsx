import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { apiRequest } from '../lib/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'vespera_guest_cart_v1';

function readGuestCart() {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items) {
  try {
    if (!items.length) {
      localStorage.removeItem(GUEST_CART_KEY);
    } else {
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    }
  } catch {
    // Ignore storage quota errors
  }
}

function summarizeGuestItems(items) {
  const normalized = items
    .filter((entry) => entry?.product?._id && entry.quantity > 0)
    .map((entry) => ({
      product: entry.product,
      quantity: entry.quantity,
      lineTotal: Number((entry.product.price * entry.quantity).toFixed(2)),
    }));
  const itemCount = normalized.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = Number(normalized.reduce((sum, i) => sum + i.lineTotal, 0).toFixed(2));
  return { items: normalized, itemCount, subtotal };
}

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [cart, setCart] = useState({ items: [], itemCount: 0, subtotal: 0 });
  const [loading, setLoading] = useState(true);
  const [mutatingId, setMutatingId] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const drawerControlsRef = useRef({ open: null, close: null });

  const registerDrawerControls = useCallback((controls) => {
    drawerControlsRef.current = controls;
  }, []);

  const openCartDrawer = useCallback(() => {
    drawerControlsRef.current.open?.();
  }, []);

  const closeCartDrawer = useCallback(() => {
    drawerControlsRef.current.close?.();
  }, []);

  const applyCartState = useCallback((nextCart, { animate = false } = {}) => {
    if (animate && typeof document.startViewTransition === 'function') {
      try {
        document.startViewTransition(() => {
          flushSync(() => {
            setCart(nextCart);
          });
        });
        return;
      } catch {
        // Fall through to normal state update
      }
    }
    setCart(nextCart);
  }, []);

  // Load cart from MongoDB when signed in (merging any guest items) or localStorage when guest
  useEffect(() => {
    if (authLoading) return;

    let cancelled = false;

    async function syncCart() {
      setLoading(true);
      try {
        if (user) {
          const guestItems = readGuestCart();
          let data;
          if (guestItems.length > 0) {
            data = await apiRequest('/cart/merge', {
              method: 'POST',
              body: {
                items: guestItems.map((i) => ({
                  productId: i.product._id,
                  quantity: i.quantity,
                })),
              },
            });
            writeGuestCart([]);
          } else {
            data = await apiRequest('/cart');
          }
          if (!cancelled) setCart(data);
        } else {
          const guestItems = readGuestCart();
          if (!cancelled) setCart(summarizeGuestItems(guestItems));
        }
      } catch {
        if (!cancelled) setCart({ items: [], itemCount: 0, subtotal: 0 });
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    syncCart();
    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  const addItem = useCallback(
    async (product, quantity = 1, { openDrawer = true } = {}) => {
      if (!product?._id) return;
      setMutatingId(product._id);
      try {
        if (user) {
          const next = await apiRequest('/cart/items', {
            method: 'POST',
            body: { productId: product._id, quantity },
          });
          applyCartState(next, { animate: drawerOpen });
        } else {
          const current = readGuestCart();
          const idx = current.findIndex((i) => i.product._id === product._id);
          const maxQty = Math.min(99, Math.max(1, product.stock || 99));
          if (idx >= 0) {
            current[idx].quantity = Math.min(maxQty, current[idx].quantity + quantity);
          } else {
            current.push({ product, quantity: Math.min(maxQty, quantity) });
          }
          writeGuestCart(current);
          applyCartState(summarizeGuestItems(current), { animate: drawerOpen });
        }
        setStatusMessage(`Added ${product.title} to your cart.`);
        if (openDrawer) {
          openCartDrawer();
        }
      } finally {
        setMutatingId(null);
      }
    },
    [user, drawerOpen, applyCartState, openCartDrawer]
  );

  const updateQuantity = useCallback(
    async (productId, quantity, { animate = true } = {}) => {
      setMutatingId(productId);
      try {
        if (user) {
          const next = await apiRequest(`/cart/items/${productId}`, {
            method: 'PATCH',
            body: { quantity },
          });
          applyCartState(next, { animate });
        } else {
          let current = readGuestCart();
          if (quantity <= 0) {
            current = current.filter((i) => i.product._id !== productId);
          } else {
            current = current.map((item) => {
              if (item.product._id !== productId) return item;
              const maxQty = Math.min(99, Math.max(1, item.product.stock || 99));
              return { ...item, quantity: Math.min(maxQty, quantity) };
            });
          }
          writeGuestCart(current);
          applyCartState(summarizeGuestItems(current), { animate });
        }
        setStatusMessage(quantity <= 0 ? 'Item removed from cart.' : 'Updated cart quantity.');
      } finally {
        setMutatingId(null);
      }
    },
    [user, applyCartState]
  );

  const removeItem = useCallback(
    async (productId, productTitle = 'Item') => {
      setMutatingId(productId);
      try {
        if (user) {
          const next = await apiRequest(`/cart/items/${productId}`, {
            method: 'DELETE',
          });
          applyCartState(next, { animate: true });
        } else {
          const nextItems = readGuestCart().filter((i) => i.product._id !== productId);
          writeGuestCart(nextItems);
          applyCartState(summarizeGuestItems(nextItems), { animate: true });
        }
        setStatusMessage(`Removed ${productTitle} from your cart.`);
      } finally {
        setMutatingId(null);
      }
    },
    [user, applyCartState]
  );

  const clearCart = useCallback(async () => {
    setMutatingId('clear');
    try {
      if (user) {
        const next = await apiRequest('/cart', { method: 'DELETE' });
        applyCartState(next, { animate: true });
      } else {
        writeGuestCart([]);
        applyCartState({ items: [], itemCount: 0, subtotal: 0 }, { animate: true });
      }
      setStatusMessage('Cleared all items from cart.');
    } finally {
      setMutatingId(null);
    }
  }, [user, applyCartState]);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        mutatingId,
        statusMessage,
        drawerOpen,
        setDrawerOpen,
        registerDrawerControls,
        openCartDrawer,
        closeCartDrawer,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
      <div className="visually-hidden" role="status" aria-live="polite">
        {statusMessage}
      </div>
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
