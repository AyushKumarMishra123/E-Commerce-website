import { useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { LogOut, Menu, ShoppingBag, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { DemoNoticeModal } from './DemoNoticeModal';

export function Header({ onOpenNavDrawer, navOpen }) {
  const { user, logout } = useAuth();
  const { cart, drawerOpen, openCartDrawer } = useCart();
  const [noticeOpen, setNoticeOpen] = useState(false);
  const demoBtnRef = useRef(null);

  return (
    <>
      <div className="demo-banner">
        <div className="container demo-banner-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <span className="demo-pill">Demo Storefront</span>
            <span>Simulated e-commerce experience — no real purchases or payments are processed.</span>
          </div>
          <button
            ref={demoBtnRef}
            type="button"
            className="demo-banner-btn"
            onClick={() => setNoticeOpen(true)}
          >
            About this demo
          </button>
        </div>
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <div className="header-left">
            <button
              type="button"
              id="nav-drawer-open"
              className="icon-btn mobile-menu-btn"
              aria-label="Open navigation menu"
              aria-expanded={navOpen}
              aria-controls="mobile-nav-drawer"
              onClick={onOpenNavDrawer}
            >
              <Menu size={20} aria-hidden="true" />
            </button>

            <Link to="/" className="brand-link">
              <span className="brand-mark" aria-hidden="true">
                V
              </span>
              <span>Vespera Market</span>
            </Link>
          </div>

          <nav className="primary-nav" aria-label="Primary">
            <ul>
              <li>
                <NavLink to="/" end className="nav-link">
                  Shop All
                </NavLink>
              </li>
              <li>
                <Link to="/?category=Audio" className="nav-link">
                  Audio
                </Link>
              </li>
              <li>
                <Link to="/?category=Workspace" className="nav-link">
                  Workspace
                </Link>
              </li>
              <li>
                <Link to="/?category=Home+%26+Living" className="nav-link">
                  Home &amp; Living
                </Link>
              </li>
              <li>
                <NavLink to="/cart" className="nav-link">
                  Cart Page
                </NavLink>
              </li>
            </ul>
          </nav>

          <div className="header-actions">
            {user ? (
              <>
                <span className="hint" style={{ display: 'none' }} />
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span
                    className="icon-btn"
                    style={{ cursor: 'default', background: 'var(--bg-subtle)' }}
                    title={user.email}
                  >
                    <User size={16} aria-hidden="true" />
                    <span>{user.name.split(' ')[0]}</span>
                  </span>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={logout}
                    aria-label="Sign out"
                    title="Sign out"
                  >
                    <LogOut size={16} aria-hidden="true" />
                  </button>
                </div>
              </>
            ) : (
              <Link to="/auth" className="icon-btn">
                <User size={16} aria-hidden="true" />
                <span>Sign In</span>
              </Link>
            )}

            <button
              type="button"
              id="cart-drawer-open"
              className="icon-btn cart-trigger-btn"
              aria-label={`Open shopping cart, ${cart.itemCount} items`}
              aria-expanded={drawerOpen}
              aria-controls="cart-drawer"
              onClick={openCartDrawer}
            >
              <ShoppingBag size={17} aria-hidden="true" />
              <span>Cart</span>
              <span className="cart-badge" aria-hidden="true">
                {cart.itemCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      <DemoNoticeModal open={noticeOpen} onClose={() => setNoticeOpen(false)} />
    </>
  );
}
