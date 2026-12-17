import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Backpack,
  BookOpen,
  Calculator,
  Cpu,
  Lamp,
  Laptop,
  Loader2,
  Megaphone,
  MessageSquare,
  Package,
  PenTool,
  PlusCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { listingService, wantedService } from '../services/api';
import { CATEGORIES, extractErrorMessage } from '../utils/constants';
import EmptyState from '../components/EmptyState';
import ProductCard from '../components/ProductCard';

const CATEGORY_ICONS = {
  'Books and Study Materials': BookOpen,
  Electronics: Laptop,
  Calculators: Calculator,
  Stationery: PenTool,
  'College Accessories': Backpack,
  'Hostel Essentials': Lamp,
  'Sports Equipment': Trophy,
  Other: Package,
};

export default function HomePage() {
  const [heroSearch, setHeroSearch] = useState('');
  const [featuredListings, setFeaturedListings] = useState([]);
  const [wantedCount, setWantedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  const loadHomeData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [listingsRes, wantedRes] = await Promise.all([
        listingService.getAll({ status: 'Available', limit: 6, sort: 'newest' }),
        wantedService.getAll({ status: 'Open' }),
      ]);
      setFeaturedListings(listingsRes.data.listings || []);
      setWantedCount((wantedRes.data.posts || []).length);
    } catch (err) {
      setErrorMsg(
        extractErrorMessage(err, 'Unable to load marketplace listings.')
      );
      setFeaturedListings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      listingService.getAll({ status: 'Available', limit: 6, sort: 'newest' }),
      wantedService.getAll({ status: 'Open' }),
    ])
      .then(([listingsRes, wantedRes]) => {
        if (!active) return;
        setFeaturedListings(listingsRes.data.listings || []);
        setWantedCount((wantedRes.data.posts || []).length);
        setErrorMsg('');
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          extractErrorMessage(err, 'Unable to load marketplace listings.')
        );
        setFeaturedListings([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const trimmed = heroSearch.trim();
    navigate(
      trimmed
        ? `/explore?q=${encodeURIComponent(trimmed)}`
        : '/explore'
    );
  };

  return (
    <div className="page-stack">
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-eyebrow">
              <Sparkles size={15} />
              <span>Verified College-Only Marketplace</span>
            </div>
            <h1>
              Buy &amp; Sell Smarter Across <span>Your Own Campus</span>
            </h1>
            <p className="hero-lead">
              Trade semester textbooks, cycles, lab kits, calculators, and hostel
              essentials directly with verified students—zero shipping hassles,
              zero strangers.
            </p>

            <form className="hero-search-bar" onSubmit={handleHeroSearch}>
              <Search size={19} className="hero-search-icon" />
              <input
                type="search"
                placeholder="What are you looking for? e.g. CLRS, Cycle, Kettle..."
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                aria-label="Search campus marketplace"
              />
              <button type="submit" className="btn btn-electric">
                Search
              </button>
            </form>

            <div className="hero-cta-row">
              <Link to="/explore" className="btn btn-electric">
                <span>Explore Marketplace</span>
                <ArrowRight size={17} />
              </Link>
              <Link to="/sell" className="btn btn-outline-light">
                <PlusCircle size={17} />
                <span>Sell an Item</span>
              </Link>
            </div>
          </div>

          <div className="hero-stats-panel">
            <div className="hero-stat-card">
              <ShieldCheck size={24} className="stat-icon-blue" />
              <div>
                <h3>100% Campus Verified</h3>
                <p>Only students from your college domain can list or chat.</p>
              </div>
            </div>
            <div className="hero-stat-card">
              <MessageSquare size={24} className="stat-icon-blue" />
              <div>
                <h3>Direct Campus Meetups</h3>
                <p>Coordinate handoffs at Central Library, hostels, or canteens.</p>
              </div>
            </div>
            <div className="hero-stat-card">
              <Award size={24} className="stat-icon-blue" />
              <div>
                <h3>Campus Passport Trust</h3>
                <p>Check verified badges, department info, and student reviews.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container page-content">
        <section className="section-block">
          <div className="section-header">
            <div>
              <h2>Browse by Category</h2>
              <p>Jump straight to essentials listed by fellow students</p>
            </div>
            <Link to="/explore" className="section-link">
              View all categories <ArrowRight size={15} />
            </Link>
          </div>

          <div className="category-grid">
            {CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category] || Cpu;
              return (
                <Link
                  key={category}
                  to={`/explore?category=${encodeURIComponent(category)}`}
                  className="category-tile"
                >
                  <span className="category-tile-icon">
                    <Icon size={22} />
                  </span>
                  <span className="category-tile-name">{category}</span>
                  <span className="category-tile-count">Browse items</span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="section-block">
          <div className="section-header">
            <div>
              <h2>Fresh on Campus</h2>
              <p>Recently listed items available for quick campus pickup</p>
            </div>
            <Link to="/explore" className="section-link">
              Explore all <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="loading-state-card">
              <Loader2 size={26} className="spin-icon" />
              <p>Loading campus listings...</p>
            </div>
          ) : errorMsg ? (
            <div className="error-state-card">
              <AlertCircle size={24} />
              <div>
                <h3>Could not fetch listings</h3>
                <p>{errorMsg}</p>
              </div>
              <button
                type="button"
                className="btn btn-outline-navy btn-sm"
                onClick={loadHomeData}
              >
                <RefreshCw size={15} />
                <span>Retry</span>
              </button>
            </div>
          ) : featuredListings.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No campus listings yet"
              description="Be the first student on campus to list an item for sale."
              actionLabel="Sell an Item"
              actionTo="/sell"
            />
          ) : (
            <div className="products-grid">
              {featuredListings.map((item) => (
                <ProductCard key={item._id} item={item} />
              ))}
            </div>
          )}
        </section>

        <section className="wanted-callout-card">
          <div className="wanted-callout-copy">
            <span className="wanted-callout-pill">
              <Megaphone size={15} />
              Campus Wanted Board
            </span>
            <h2>Can&apos;t find what you need? Post a request.</h2>
            <p>
              {wantedCount > 0
                ? `${wantedCount} active student request${
                    wantedCount === 1 ? '' : 's'
                  } on the Wanted Board right now.`
                : 'Tell fellow students what textbooks, gear, or hostel essentials you need.'}
            </p>
          </div>
          <div className="wanted-callout-actions">
            <Link to="/wanted" className="btn btn-electric">
              Open Wanted Board
            </Link>
            <Link to="/profile" className="btn btn-outline-navy">
              View Campus Passport
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
