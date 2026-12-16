import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { listingService } from '../services/api';
import {
  CATEGORIES,
  CONDITIONS,
  extractErrorMessage,
} from '../utils/constants';
import EmptyState from '../components/EmptyState';
import ProductCard from '../components/ProductCard';

const PRICE_PRESETS = [
  { label: 'All Prices', min: '', max: '' },
  { label: 'Under ₹250', min: '', max: '250' },
  { label: '₹250 – ₹600', min: '250', max: '600' },
  { label: 'Above ₹600', min: '600', max: '' },
];

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Single source of truth from URL query params so header search & Explore filters stay synced
  const query = searchParams.get('q') || '';
  const rawCategory = searchParams.get('category') || 'All';
  const selectedCategory = CATEGORIES.includes(rawCategory) ? rawCategory : 'All';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [selectedCondition, setSelectedCondition] = useState('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [includeSold, setIncludeSold] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [listings, setListings] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchListings = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const params = {
        sort: sortBy,
        status: includeSold ? 'All' : 'Available',
        page,
        limit: 12,
      };
      if (query.trim()) params.q = query.trim();
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (selectedCondition !== 'All') params.condition = selectedCondition;
      if (minPrice !== '') params.minPrice = minPrice;
      if (maxPrice !== '') params.maxPrice = maxPrice;

      const res = await listingService.getAll(params);
      setListings(res.data.listings || []);
      setTotalCount(res.data.total ?? (res.data.listings || []).length);
      setTotalPages(Math.max(1, res.data.pages || 1));
    } catch (err) {
      setErrorMsg(
        extractErrorMessage(err, 'Failed to fetch marketplace listings.')
      );
      setListings([]);
      setTotalCount(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [
    query,
    selectedCategory,
    selectedCondition,
    minPrice,
    maxPrice,
    sortBy,
    includeSold,
    page,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchListings();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchListings]);

  const setPageInParams = (nextPage) => {
    const next = new URLSearchParams(searchParams);
    if (nextPage <= 1) {
      next.delete('page');
    } else {
      next.set('page', String(nextPage));
    }
    setSearchParams(next, { replace: true });
  };

  const handleQueryChange = (value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set('q', value);
    } else {
      next.delete('q');
    }
    next.delete('page');
    setSearchParams(next, { replace: true });
  };

  const handleCategoryChange = (category) => {
    const next = new URLSearchParams(searchParams);
    if (category === 'All') {
      next.delete('category');
    } else {
      next.set('category', category);
    }
    next.delete('page');
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSelectedCondition('All');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('newest');
    setIncludeSold(false);
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters =
    Boolean(query) ||
    selectedCategory !== 'All' ||
    selectedCondition !== 'All' ||
    Boolean(minPrice) ||
    Boolean(maxPrice) ||
    includeSold;

  return (
    <div className="container page-content">
      <div className="page-header-row">
        <div>
          <h1>Explore Campus Marketplace</h1>
          <p>
            {loading
              ? 'Loading marketplace listings...'
              : `${totalCount} matching listing${
                  totalCount === 1 ? '' : 's'
                } across Campus Cart`}
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline-navy mobile-filter-btn"
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
        >
          <SlidersHorizontal size={17} />
          <span>{mobileFiltersOpen ? 'Hide Filters' : 'Filters'}</span>
        </button>
      </div>

      <div className="explore-toolbar">
        <div className="explore-search-input">
          <Search size={18} />
          <input
            type="search"
            placeholder="Search by item title, description, or category..."
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            aria-label="Filter listings"
          />
          {query && (
            <button
              type="button"
              className="clear-input-btn"
              onClick={() => handleQueryChange('')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="explore-sort-wrap">
          <ArrowUpDown size={16} />
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPageInParams(1);
            }}
            aria-label="Sort listings"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="popular">Most Viewed</option>
          </select>
        </div>
      </div>

      <div className="explore-layout">
        <aside
          className={`filter-sidebar ${mobileFiltersOpen ? 'is-open' : ''}`}
          aria-label="Marketplace filters"
        >
          <div className="filter-panel-header">
            <span className="filter-panel-title">
              <Filter size={16} />
              Filters
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                className="text-action-btn"
                onClick={resetFilters}
              >
                <RotateCcw size={14} />
                Reset
              </button>
            )}
          </div>

          <div className="filter-group">
            <h3>Category</h3>
            <div className="filter-chips-col">
              <button
                type="button"
                className={`filter-option-btn ${
                  selectedCategory === 'All' ? 'is-active' : ''
                }`}
                onClick={() => handleCategoryChange('All')}
              >
                All Categories
              </button>
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`filter-option-btn ${
                    selectedCategory === category ? 'is-active' : ''
                  }`}
                  onClick={() => handleCategoryChange(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h3>Condition</h3>
            <div className="filter-chips-wrap">
              {['All', ...CONDITIONS].map((cond) => (
                <button
                  key={cond}
                  type="button"
                  className={`chip-btn ${
                    selectedCondition === cond ? 'is-active' : ''
                  }`}
                  onClick={() => {
                    setSelectedCondition(cond);
                    setPageInParams(1);
                  }}
                >
                  {cond}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h3>Price Range (₹)</h3>
            <div className="price-inputs-row">
              <input
                type="number"
                min="0"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPageInParams(1);
                }}
                aria-label="Minimum price"
              />
              <span>–</span>
              <input
                type="number"
                min="0"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPageInParams(1);
                }}
                aria-label="Maximum price"
              />
            </div>
            <div className="filter-chips-wrap">
              {PRICE_PRESETS.map((preset) => {
                const active =
                  minPrice === preset.min && maxPrice === preset.max;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    className={`chip-btn ${active ? 'is-active' : ''}`}
                    onClick={() => {
                      setMinPrice(preset.min);
                      setMaxPrice(preset.max);
                      setPageInParams(1);
                    }}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="filter-group">
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={includeSold}
                onChange={(e) => {
                  setIncludeSold(e.target.checked);
                  setPageInParams(1);
                }}
              />
              <span>Include sold listings</span>
            </label>
          </div>
        </aside>

        <section className="explore-results">
          {loading ? (
            <div className="loading-state-card">
              <Loader2 size={28} className="spin-icon" />
              <p>Fetching listings from Campus Cart API...</p>
            </div>
          ) : errorMsg ? (
            <div className="error-state-card">
              <AlertCircle size={24} />
              <div>
                <h3>Could not load listings</h3>
                <p>{errorMsg}</p>
              </div>
              <button
                type="button"
                className="btn btn-outline-navy btn-sm"
                onClick={fetchListings}
              >
                <RefreshCw size={15} />
                <span>Retry</span>
              </button>
            </div>
          ) : listings.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No matching campus items found"
              description="Try widening your price range, clearing search keywords, or resetting filters."
              actionLabel={hasActiveFilters ? 'Reset All Filters' : 'Sell an Item'}
              actionTo={hasActiveFilters ? undefined : '/sell'}
              onAction={hasActiveFilters ? resetFilters : undefined}
            />
          ) : (
            <>
              <div className="products-grid">
                {listings.map((item) => (
                  <ProductCard key={item._id} item={item} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="pagination-bar" aria-label="Pagination">
                  <button
                    type="button"
                    className="btn btn-outline-navy btn-sm"
                    onClick={() => setPageInParams(Math.max(1, page - 1))}
                    disabled={page <= 1}
                  >
                    <ChevronLeft size={16} />
                    <span>Previous</span>
                  </button>
                  <span className="pagination-info">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline-navy btn-sm"
                    onClick={() =>
                      setPageInParams(Math.min(totalPages, page + 1))
                    }
                    disabled={page >= totalPages}
                  >
                    <span>Next</span>
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
