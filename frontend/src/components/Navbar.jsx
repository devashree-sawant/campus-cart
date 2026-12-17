import { useState } from 'react';
import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import {
  Bell,
  Compass,
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  PlusCircle,
  Search,
  Shield,
  ShoppingBag,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useMarketplace } from '../context/useMarketplace';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { wishlistIds, unreadNotificationsCount, showToast } =
    useMarketplace();

  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [localSearch, setLocalSearch] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const isExplorePage = location.pathname === '/explore';
  const searchValue = isExplorePage ? searchParams.get('q') || '' : localSearch;

  const handleSearchInputChange = (value) => {
    if (isExplorePage) {
      const next = new URLSearchParams(searchParams);
      if (value) {
        next.set('q', value);
      } else {
        next.delete('q');
      }
      next.delete('page');
      setSearchParams(next, { replace: true });
    } else {
      setLocalSearch(value);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchValue.trim();

    if (isExplorePage) {
      const next = new URLSearchParams(searchParams);
      if (trimmed) {
        next.set('q', trimmed);
      } else {
        next.delete('q');
      }
      next.delete('page');
      setSearchParams(next, { replace: true });
    } else {
      navigate(
        trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : '/explore'
      );
      setLocalSearch('');
    }
    setMobileOpen(false);
  };

  const handleLogout = () => {
    logout();
    showToast('Signed out of Campus Cart', 'info');
    setMobileOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMobileOpen(false);

  return (
    <header className="site-header">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={closeMenu}>
          <span className="brand-icon-wrap">
            <ShoppingBag size={20} />
          </span>
          <div className="brand-text">
            <span className="brand-title">Campus Cart</span>
            <span className="brand-sub">
              {user?.campusName || 'College Marketplace'}
            </span>
          </div>
        </Link>

        <form className="navbar-search" onSubmit={handleSearchSubmit}>
          <Search size={17} className="navbar-search-icon" />
          <input
            type="search"
            placeholder="Search books, cycles, calculators..."
            value={searchValue}
            onChange={(e) => handleSearchInputChange(e.target.value)}
            aria-label="Search marketplace"
          />
          {searchValue && (
            <button
              type="button"
              className="navbar-clear-btn"
              onClick={() => handleSearchInputChange('')}
              aria-label="Clear header search"
            >
              <X size={14} />
            </button>
          )}
          <button type="submit" className="navbar-search-btn">
            Search
          </button>
        </form>

        <nav className="desktop-nav" aria-label="Primary navigation">
          <NavLink to="/explore" className="nav-link">
            <Compass size={16} />
            <span>Explore</span>
          </NavLink>
          <NavLink to="/wanted" className="nav-link">
            <Megaphone size={16} />
            <span>Wanted</span>
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/dashboard" className="nav-link">
              <LayoutDashboard size={16} />
              <span>Dashboard</span>
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className="nav-link">
              <Shield size={16} />
              <span>Admin</span>
            </NavLink>
          )}
        </nav>

        <div className="navbar-actions">
          <Link
            to="/wishlist"
            className="icon-nav-btn"
            title="Wishlist"
            aria-label="Wishlist"
          >
            <Heart size={19} />
            {wishlistIds.length > 0 && (
              <span className="nav-counter">{wishlistIds.length}</span>
            )}
          </Link>

          <Link
            to="/messages"
            className="icon-nav-btn"
            title="Messages"
            aria-label="Messages"
          >
            <MessageSquare size={19} />
          </Link>

          <Link
            to="/notifications"
            className="icon-nav-btn"
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell size={19} />
            {unreadNotificationsCount > 0 && (
              <span className="nav-counter">{unreadNotificationsCount}</span>
            )}
          </Link>

          <Link to="/sell" className="btn btn-electric btn-sm hide-mobile">
            <PlusCircle size={16} />
            <span>Sell Item</span>
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                to="/profile"
                className="profile-pill hide-mobile"
                title="My Campus Passport"
              >
                <UserCheck size={16} />
                <span>{user.name.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                className="icon-nav-btn hide-mobile"
                onClick={handleLogout}
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut size={17} />
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="btn btn-outline-light btn-sm hide-mobile"
            >
              <LogIn size={16} />
              <span>Login</span>
            </Link>
          )}

          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          <div className="container mobile-drawer-inner">
            <form className="mobile-search" onSubmit={handleSearchSubmit}>
              <Search size={17} />
              <input
                type="search"
                placeholder="Search campus listings..."
                value={searchValue}
                onChange={(e) => handleSearchInputChange(e.target.value)}
                aria-label="Search marketplace mobile"
              />
              {searchValue && (
                <button
                  type="button"
                  className="navbar-clear-btn"
                  onClick={() => handleSearchInputChange('')}
                  aria-label="Clear mobile search"
                >
                  <X size={14} />
                </button>
              )}
              <button type="submit" className="btn btn-electric btn-sm">
                Go
              </button>
            </form>

            <div className="mobile-links-grid">
              <NavLink to="/" onClick={closeMenu}>
                Home
              </NavLink>
              <NavLink to="/explore" onClick={closeMenu}>
                Explore Marketplace
              </NavLink>
              <NavLink to="/sell" onClick={closeMenu}>
                Sell Item
              </NavLink>
              <NavLink to="/wanted" onClick={closeMenu}>
                Wanted Board
              </NavLink>
              <NavLink to="/wishlist" onClick={closeMenu}>
                Wishlist ({wishlistIds.length})
              </NavLink>
              <NavLink to="/messages" onClick={closeMenu}>
                Messages
              </NavLink>
              <NavLink to="/dashboard" onClick={closeMenu}>
                My Dashboard
              </NavLink>
              <NavLink to="/profile" onClick={closeMenu}>
                Campus Passport
              </NavLink>
              <NavLink to="/notifications" onClick={closeMenu}>
                Notifications ({unreadNotificationsCount})
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" onClick={closeMenu}>
                  Admin Dashboard
                </NavLink>
              )}
              {!isAuthenticated && (
                <>
                  <NavLink to="/login" onClick={closeMenu}>
                    Login
                  </NavLink>
                  <NavLink to="/register" onClick={closeMenu}>
                    Register
                  </NavLink>
                </>
              )}
            </div>

            {isAuthenticated && (
              <button
                type="button"
                className="btn btn-outline-light btn-sm"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                <span>Sign Out ({user.name})</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
