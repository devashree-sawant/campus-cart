import { Link } from 'react-router-dom';
import { RefreshCw, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useMarketplace } from '../context/useMarketplace';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  const { backendHealth, refreshBackendHealth } = useMarketplace();

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand-col">
          <div className="footer-logo">
            <ShoppingBag size={20} />
            <span>Campus Cart</span>
          </div>
          <p className="footer-desc">
            A trusted student-only marketplace built exclusively for verified
            students of the same college campus.
          </p>
          <div className="health-pill-row">
            <span className={`health-dot health-${backendHealth.status}`} />
            <span className="health-text">{backendHealth.message}</span>
            <button
              type="button"
              className="health-refresh-btn"
              onClick={refreshBackendHealth}
              title="Re-check backend /api/health"
              aria-label="Re-check backend health"
            >
              <RefreshCw size={13} />
            </button>
          </div>
        </div>

        <div>
          <h4>Marketplace</h4>
          <ul className="footer-links">
            <li>
              <Link to="/explore">Explore Listings</Link>
            </li>
            <li>
              <Link to="/sell">Sell an Item</Link>
            </li>
            <li>
              <Link to="/wanted">Wanted Board</Link>
            </li>
            <li>
              <Link to="/wishlist">Saved Wishlist</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4>Campus Account</h4>
          <ul className="footer-links">
            <li>
              <Link to="/dashboard">My Dashboard</Link>
            </li>
            <li>
              <Link to="/profile">Campus Passport</Link>
            </li>
            <li>
              <Link to="/messages">Messages</Link>
            </li>
            <li>
              <Link to="/notifications">Notifications</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4>Access & Moderation</h4>
          <ul className="footer-links">
            <li>
              <Link to="/login">Student Login</Link>
            </li>
            <li>
              <Link to="/register">Verify & Register</Link>
            </li>
            <li>
              <Link to="/admin">Admin Dashboard</Link>
            </li>
          </ul>
          <p className="footer-safety-note">
            <ShieldCheck size={15} />
            <span>Always meet in public campus zones.</span>
          </p>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {CURRENT_YEAR} Campus Cart · Student Marketplace</span>
        <span>Built with React, Vite, React Router, Axios & Lucide</span>
      </div>
    </footer>
  );
}
