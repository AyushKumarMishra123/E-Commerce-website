import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <strong style={{ color: 'var(--ink-primary)', fontSize: '1.05rem' }}>Vespera Market</strong>
          <p style={{ margin: '0.35rem 0 0', maxInlineSize: '46ch' }}>
            Full-stack e-commerce demonstration built with React, Node.js, Express, and MongoDB. For
            demonstration only — no actual purchases or payments are processed.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          <div>
            <p style={{ margin: '0 0 0.4rem', fontWeight: 700, color: 'var(--ink-primary)' }}>Catalog</p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.3rem' }}>
              <li><Link to="/?category=Audio">Audio</Link></li>
              <li><Link to="/?category=Workspace">Workspace</Link></li>
              <li><Link to="/?category=Home+%26+Living">Home &amp; Living</Link></li>
              <li><Link to="/?category=Bags+%26+Carry">Bags &amp; Carry</Link></li>
            </ul>
          </div>
          <div>
            <p style={{ margin: '0 0 0.4rem', fontWeight: 700, color: 'var(--ink-primary)' }}>Account</p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.3rem' }}>
              <li><Link to="/auth">Sign In / Register</Link></li>
              <li><Link to="/cart">Shopping Cart</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
