import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Loader2, ShoppingBag } from 'lucide-react';
import { useMarketplace } from '../context/useMarketplace';
import EmptyState from '../components/EmptyState';
import ProductCard from '../components/ProductCard';

export default function WishlistPage() {
  const { wishlistItems, wishlistLoading, refreshWishlist } = useMarketplace();

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const savedListings = wishlistItems
    .map((entry) => entry.listing)
    .filter(Boolean);

  return (
    <div className="container page-content">
      <div className="page-header-row">
        <div>
          <h1>My Wishlist</h1>
          <p>
            {savedListings.length} saved{' '}
            {savedListings.length === 1 ? 'listing' : 'listings'} for later
            pickup
          </p>
        </div>
        <Link to="/explore" className="btn btn-outline-navy">
          <ShoppingBag size={17} />
          <span>Browse More</span>
        </Link>
      </div>

      {wishlistLoading ? (
        <div className="loading-state-card">
          <Loader2 size={28} className="spin-icon" />
          <p>Loading your wishlist...</p>
        </div>
      ) : savedListings.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart icon on any campus listing to save it here and track availability."
          actionLabel="Explore Marketplace"
          actionTo="/explore"
        />
      ) : (
        <div className="products-grid">
          {savedListings.map((item) => (
            <ProductCard key={item._id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
