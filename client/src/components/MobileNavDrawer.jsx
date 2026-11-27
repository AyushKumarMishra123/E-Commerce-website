import { useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function MobileNavDrawer({ openRequestRef, onOpenChange }) {
  const dialogRef = useRef(null);
  const scrollerRef = useRef(null);
  const sheetRef = useRef(null);
  const { user, logout } = useAuth();

  const closeDrawer = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
  }, []);

  const openDrawer = useCallback(async () => {
    const dialog = dialogRef.current;
    const scroller = scrollerRef.current;
    if (!dialog || !scroller) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    if (!CSS.supports('scroll-initial-target', 'nearest')) {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }

    scroller.scrollTo({ left: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    openRequestRef.current = openDrawer;
  }, [openDrawer, openRequestRef]);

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
          onOpenChange(false);
        } else if (entry.intersectionRatio >= 0.98) {
          onOpenChange(true);
        }
      },
      { root: dialog, threshold: [visibleThreshold, 1] }
    );
    observer.observe(sheet);

    let onScroll;
    if (!CSS.supports('animation-timeline: scroll()')) {
      onScroll = () => {
        const width = sheet.offsetWidth || 1;
        const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / width));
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
  }, [closeDrawer, onOpenChange]);

  return (
    <dialog
      ref={dialogRef}
      id="mobile-nav-drawer"
      className="Drawer Drawer--nav"
      aria-label="Mobile navigation"
    >
      <div ref={scrollerRef} className="Drawer-scroller">
        <nav ref={sheetRef} className="Drawer-sheet" aria-label="Mobile">
          <div className="drawer-header">
            <h2 className="drawer-title">Menu</h2>
            <button
              type="button"
              className="icon-btn"
              aria-label="Close navigation menu"
              autoFocus
              onClick={closeDrawer}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="drawer-body">
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.4rem' }}>
              <li>
                <Link to="/" className="nav-link" onClick={closeDrawer}>
                  Shop All Products
                </Link>
              </li>
              <li>
                <Link to="/?category=Audio" className="nav-link" onClick={closeDrawer}>
                  Audio
                </Link>
              </li>
              <li>
                <Link to="/?category=Workspace" className="nav-link" onClick={closeDrawer}>
                  Workspace
                </Link>
              </li>
              <li>
                <Link to="/?category=Home+%26+Living" className="nav-link" onClick={closeDrawer}>
                  Home &amp; Living
                </Link>
              </li>
              <li>
                <Link to="/?category=Wearables" className="nav-link" onClick={closeDrawer}>
                  Wearables
                </Link>
              </li>
              <li>
                <Link to="/?category=Bags+%26+Carry" className="nav-link" onClick={closeDrawer}>
                  Bags &amp; Carry
                </Link>
              </li>
              <li>
                <Link to="/cart" className="nav-link" onClick={closeDrawer}>
                  Shopping Cart Page
                </Link>
              </li>
            </ul>
          </div>

          <div className="drawer-footer">
            {user ? (
              <div style={{ display: 'grid', gap: '0.6rem' }}>
                <p style={{ margin: 0, fontSize: '0.9rem' }}>
                  Signed in as <strong>{user.name}</strong>
                </p>
                <button
                  type="button"
                  className="btn btn-secondary btn-full"
                  onClick={() => {
                    logout();
                    closeDrawer();
                  }}
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link to="/auth" className="btn btn-primary btn-full" onClick={closeDrawer}>
                Sign In / Create Account
              </Link>
            )}
          </div>
        </nav>
      </div>
    </dialog>
  );
}
