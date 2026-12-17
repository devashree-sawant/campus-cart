import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MapPin, ShieldCheck, Sparkles, Tag } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useMarketplace } from '../context/useMarketplace';
import {
  FALLBACK_PRODUCT_IMAGE,
  formatRelativeTime,
} from '../utils/constants';
import Badge from './Badge';

export default function ProductCard({ item }) {
  const { isAuthenticated } = useAuth();
  const { wishlistIds, toggleWishlist } = useMarketplace();
  const navigate = useNavigate();

  const listingId = item._id || item.id;
  const isWishlisted = wishlistIds.includes(listingId);
  const isSold = item.status === 'Sold';
  const isDemo = Boolean(item.isSeeded || item.listingType === 'seeded');

  const rawImage =
    typeof item.images?.[0] === 'string'
      ? item.images[0]
      : item.images?.[0]?.url || FALLBACK_PRODUCT_IMAGE;

  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgSrc = imgError ? FALLBACK_PRODUCT_IMAGE : rawImage;

  const sellerId = !isDemo ? item.seller?._id || item.seller : null;
  const sellerName = isDemo
    ? item.demoSeller?.name || 'Demo Catalog'
    : item.seller?.name || 'Campus Student';

  const handleWishlistClick = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await toggleWishlist(listingId);
  };

  return (
    <article className={`product-card ${isSold ? 'product-card-sold' : ''}`}>
      <div className="product-card-media">
        <Link to={`/product/${listingId}`} className="product-card-image-link">
          {!imgLoaded && <div className="product-image-skeleton" />}
          <img
            src={imgSrc}
            alt={item.title}
            className={`product-card-image ${
              imgLoaded ? 'is-loaded' : 'is-loading'
            }`}
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            onError={() => {
              if (!imgError) {
                setImgError(true);
              }
              setImgLoaded(true);
            }}
          />
        </Link>

        <button
          type="button"
          className={`wishlist-icon-btn ${isWishlisted ? 'is-active' : ''}`}
          onClick={handleWishlistClick}
          aria-label={
            isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'
          }
          title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>

        <div className="product-card-badges">
          <Badge variant={isSold ? 'sold' : 'electric'}>
            {isSold ? 'Sold' : item.condition}
          </Badge>
          {isDemo && (
            <Badge variant="demo">
              <Sparkles size={11} /> Demo Listing
            </Badge>
          )}
        </div>
      </div>

      <div className="product-card-body">
        <div className="product-card-meta-top">
          <span className="product-category-label">
            <Tag size={13} />
            {item.category}
          </span>
          <span className="product-posted-time">
            {formatRelativeTime(item.createdAt)}
          </span>
        </div>

        <Link to={`/product/${listingId}`} className="product-card-title">
          {item.title}
        </Link>

        <div className="product-card-price-row">
          <span className="product-price">
            ₹{Number(item.price).toLocaleString('en-IN')}
          </span>
          {item.originalPrice && (
            <span className="product-original-price">
              ₹{Number(item.originalPrice).toLocaleString('en-IN')}
            </span>
          )}
          {item.negotiable && <Badge variant="soft">Negotiable</Badge>}
        </div>

        <div className="product-card-footer">
          <span className="product-location">
            <MapPin size={14} />
            {item.location || 'Main Campus'}
          </span>
          {sellerId ? (
            <Link
              to={`/profile/${sellerId}`}
              className="product-seller-chip"
              title="View seller Campus Passport"
            >
              <ShieldCheck size={14} />
              <span>{sellerName.split(' ')[0]}</span>
            </Link>
          ) : (
            <span
              className="product-demo-seller-chip"
              title="Predefined demo catalog listing"
            >
              {item.demoSeller?.label || 'Demo Seller'}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
