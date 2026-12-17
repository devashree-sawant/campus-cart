import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BadgeIndianRupee,
  Clock,
  Edit3,
  Eye,
  Flag,
  Heart,
  Info,
  Loader2,
  MapPin,
  MessageSquare,
  Share2,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useMarketplace } from '../context/useMarketplace';
import {
  exchangeService,
  listingService,
  messageService,
} from '../services/api';
import {
  extractErrorMessage,
  FALLBACK_PRODUCT_IMAGE,
  formatRelativeTime,
} from '../utils/constants';
import Badge from '../components/Badge';
import EmptyState from '../components/EmptyState';
import ProductCard from '../components/ProductCard';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { wishlistIds, toggleWishlist, showToast } = useMarketplace();

  const [item, setItem] = useState(null);
  const [relatedItems, setRelatedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [failedImages, setFailedImages] = useState({});
  const [offerOpen, setOfferOpen] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');
  const [offerNotes, setOfferNotes] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Misleading item details');
  const [actionBusy, setActionBusy] = useState(false);

  useEffect(() => {
    let active = true;
    listingService
      .getById(id)
      .then(async (res) => {
        if (!active) return;
        const fetched = res.data.listing;
        setItem(fetched);
        setSelectedImageIdx(0);
        setFailedImages({});
        setErrorMsg('');

        if (fetched?.category) {
          const relRes = await listingService.getAll({
            category: fetched.category,
            limit: 4,
          });
          if (!active) return;
          setRelatedItems(
            (relRes.data.listings || [])
              .filter((l) => l._id !== fetched._id)
              .slice(0, 3)
          );
        }
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(extractErrorMessage(err, 'Unable to load listing details.'));
        setItem(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container page-content">
        <div className="loading-state-card">
          <Loader2 size={28} className="spin-icon" />
          <p>Loading listing details...</p>
        </div>
      </div>
    );
  }

  if (errorMsg || !item) {
    return (
      <div className="container page-content">
        <EmptyState
          icon={errorMsg ? AlertCircle : Tag}
          title={errorMsg ? 'Unable to load listing' : 'Listing not found'}
          description={
            errorMsg ||
            'This item may have been removed or the link is incorrect.'
          }
          actionLabel="Back to Explore"
          actionTo="/explore"
        />
      </div>
    );
  }

  const isDemo = Boolean(item.isSeeded || item.listingType === 'seeded');
  const seller = item.seller || {};
  const sellerId = !isDemo ? seller._id || item.seller : null;
  const isOwner = Boolean(user && sellerId && user.id === sellerId);
  const isWishlisted = wishlistIds.includes(item._id);
  const rawUrls = (item.images || [])
    .map((img) => (typeof img === 'string' ? img : img?.url))
    .filter(Boolean);
  const imageUrls = rawUrls.length > 0 ? rawUrls : [FALLBACK_PRODUCT_IMAGE];
  const activeSrc = failedImages[selectedImageIdx]
    ? FALLBACK_PRODUCT_IMAGE
    : imageUrls[selectedImageIdx] || FALLBACK_PRODUCT_IMAGE;

  const handleChatSeller = async () => {
    if (isDemo || !sellerId) {
      showToast(
        'This is a predefined demo listing. Chat is active on real student listings.',
        'info'
      );
      return;
    }
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/product/${item._id}` } });
      return;
    }
    setActionBusy(true);
    try {
      const res = await messageService.createOrGetConversation({
        recipientId: sellerId,
        listingId: item._id,
      });
      navigate(`/messages?conv=${encodeURIComponent(res.data.conversation._id)}`);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not start conversation.'), 'info');
    } finally {
      setActionBusy(false);
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/product/${item._id}` } });
      return;
    }
    await toggleWishlist(item._id);
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Listing link copied to clipboard', 'success');
    } catch {
      showToast('Copy URL from your browser address bar', 'info');
    }
  };

  const handleOfferSubmit = async (e) => {
    e.preventDefault();
    if (isDemo || !sellerId) return;
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/product/${item._id}` } });
      return;
    }
    if (!offerAmount || Number(offerAmount) < 0) {
      showToast('Enter a valid offer amount', 'info');
      return;
    }

    setActionBusy(true);
    try {
      await exchangeService.create({
        listingId: item._id,
        offeredPrice: Number(offerAmount),
        meetupLocation: item.location,
        notes: offerNotes.trim(),
      });
      showToast('Exchange offer sent to seller!', 'success');
      setOfferOpen(false);
      setOfferAmount('');
      setOfferNotes('');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to submit offer.'), 'info');
    } finally {
      setActionBusy(false);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/product/${item._id}` } });
      return;
    }
    setActionBusy(true);
    try {
      await listingService.report(item._id, { reason: reportReason });
      showToast('Report submitted for moderation review.', 'success');
      setReportOpen(false);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to submit report.'), 'info');
    } finally {
      setActionBusy(false);
    }
  };

  const handleDeleteListing = async () => {
    setActionBusy(true);
    try {
      await listingService.remove(item._id);
      showToast('Listing deleted successfully.', 'info');
      navigate('/dashboard');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not delete listing.'), 'info');
      setActionBusy(false);
    }
  };

  return (
    <div className="container page-content">
      <div className="breadcrumb-row">
        <Link to="/explore" className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Explore</span>
        </Link>
        <span className="breadcrumb-sep">/</span>
        <span>{item.category}</span>
      </div>

      <div className="product-details-grid">
        <div className="product-gallery-card">
          <div className="product-main-image-wrap">
            <img
              src={activeSrc}
              alt={item.title}
              className="product-main-image"
              onError={() =>
                setFailedImages((prev) => ({
                  ...prev,
                  [selectedImageIdx]: true,
                }))
              }
            />
          </div>

          {imageUrls.length > 1 && (
            <div className="product-thumbnails">
              {imageUrls.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`thumb-btn ${
                    selectedImageIdx === idx ? 'is-active' : ''
                  }`}
                  onClick={() => setSelectedImageIdx(idx)}
                >
                  <img
                    src={failedImages[idx] ? FALLBACK_PRODUCT_IMAGE : img}
                    alt={`${item.title} view ${idx + 1}`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="product-info-col">
          <div className="product-info-card">
            <div className="details-badge-row">
              <Badge variant="electric">{item.category}</Badge>
              <Badge variant={item.status === 'Sold' ? 'sold' : 'soft'}>
                {item.status === 'Sold' ? 'Sold' : item.condition}
              </Badge>
              {item.negotiable && <Badge variant="success">Negotiable</Badge>}
              {isDemo && (
                <Badge variant="demo">
                  <Sparkles size={12} /> Demo Listing
                </Badge>
              )}
            </div>

            <h1 className="details-title">{item.title}</h1>

            <div className="details-price-block">
              <span className="details-price">
                ₹{Number(item.price).toLocaleString('en-IN')}
              </span>
              {item.originalPrice && (
                <span className="details-original-price">
                  MRP ₹{Number(item.originalPrice).toLocaleString('en-IN')}
                </span>
              )}
            </div>

            <div className="details-meta-list">
              <div>
                <MapPin size={16} />
                <span>
                  Meetup Spot: {item.location || 'Main Campus'} ·{' '}
                  {item.collegeName || 'Campus Hub'}
                </span>
              </div>
              <div>
                <Clock size={16} />
                <span>Posted: {formatRelativeTime(item.createdAt)}</span>
              </div>
              <div>
                <Eye size={16} />
                <span>{item.views || 0} campus views</span>
              </div>
            </div>

            <div className="details-description">
              <h3>Item Description</h3>
              <p>{item.description}</p>
            </div>

            {isDemo && (
              <div className="demo-listing-notice" role="note">
                <Info size={17} />
                <span>
                  This is a predefined sample catalog item for browsing the
                  marketplace. Create or open a student-posted listing to message
                  a seller or propose an exchange.
                </span>
              </div>
            )}

            {isOwner ? (
              <div className="details-actions-grid">
                <Link
                  to={`/listings/${item._id}/edit`}
                  className="btn btn-electric"
                >
                  <Edit3 size={18} />
                  <span>Edit Listing</span>
                </Link>
                <button
                  type="button"
                  className="btn btn-danger-outline"
                  onClick={handleDeleteListing}
                  disabled={actionBusy}
                >
                  <Trash2 size={18} />
                  <span>Delete Listing</span>
                </button>
              </div>
            ) : (
              <div className="details-actions-grid">
                <button
                  type="button"
                  className="btn btn-electric"
                  onClick={handleChatSeller}
                  disabled={actionBusy}
                >
                  <MessageSquare size={18} />
                  <span>
                    {isDemo ? 'Demo Preview Only' : 'Chat with Seller'}
                  </span>
                </button>

                <button
                  type="button"
                  className={`btn ${
                    isWishlisted ? 'btn-navy' : 'btn-outline-navy'
                  }`}
                  onClick={handleWishlist}
                >
                  <Heart
                    size={18}
                    fill={isWishlisted ? 'currentColor' : 'none'}
                  />
                  <span>{isWishlisted ? 'Wishlisted' : 'Save to Wishlist'}</span>
                </button>

                {!isDemo && (
                  <button
                    type="button"
                    className="btn btn-outline-navy"
                    onClick={() => setOfferOpen((prev) => !prev)}
                    disabled={item.status !== 'Available'}
                  >
                    <BadgeIndianRupee size={18} />
                    <span>Make an Offer</span>
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn-outline-navy"
                  onClick={handleShare}
                >
                  <Share2 size={18} />
                  <span>Share Link</span>
                </button>
              </div>
            )}

            {offerOpen && !isOwner && !isDemo && (
              <form className="inline-panel-form" onSubmit={handleOfferSubmit}>
                <label htmlFor="offer-amount">Propose Offer Price (₹)</label>
                <div className="inline-panel-row">
                  <input
                    id="offer-amount"
                    type="number"
                    min="0"
                    placeholder={`e.g. ${Math.max(50, item.price - 100)}`}
                    value={offerAmount}
                    onChange={(e) => setOfferAmount(e.target.value)}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Optional meetup note..."
                    value={offerNotes}
                    onChange={(e) => setOfferNotes(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="btn btn-electric btn-sm"
                    disabled={actionBusy}
                  >
                    Send Offer
                  </button>
                </div>
              </form>
            )}

            {!isOwner && !isDemo && (
              <div className="details-report-row">
                <button
                  type="button"
                  className="text-action-btn"
                  onClick={() => setReportOpen((prev) => !prev)}
                >
                  <Flag size={14} />
                  <span>Report this listing</span>
                </button>
              </div>
            )}

            {reportOpen && !isOwner && !isDemo && (
              <form className="inline-panel-form" onSubmit={handleReportSubmit}>
                <label htmlFor="report-reason">Report Reason</label>
                <div className="inline-panel-row">
                  <select
                    id="report-reason"
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                  >
                    <option>Misleading item details</option>
                    <option>Prohibited campus item</option>
                    <option>Suspected spam or duplicate</option>
                    <option>Overpriced / suspicious listing</option>
                  </select>
                  <button
                    type="submit"
                    className="btn btn-navy btn-sm"
                    disabled={actionBusy}
                  >
                    Submit Report
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="seller-passport-card">
            <div className="seller-card-top">
              <div className="seller-avatar">
                {isDemo
                  ? 'DC'
                  : (seller.name || 'CS')
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
              </div>
              <div>
                <div className="seller-name-row">
                  <h3>
                    {isDemo
                      ? item.demoSeller?.name || 'Campus Cart Demo Catalog'
                      : seller.name || 'Campus Student'}
                  </h3>
                  {!isDemo && seller.verified && (
                    <ShieldCheck size={17} className="verified-icon" />
                  )}
                </div>
                <p>
                  {isDemo
                    ? item.demoSeller?.label ||
                      'Sample Catalog Listing (Not a verified student account)'
                    : `${seller.department || 'Student'} · ${
                        seller.year || 'Campus'
                      }`}
                </p>
                <p className="seller-hostel">
                  {isDemo
                    ? item.collegeName || 'Campus Cart Demo Hub'
                    : seller.hostel || 'Main Campus'}
                </p>
              </div>
            </div>
            {!isDemo && sellerId && (
              <div className="seller-card-footer">
                <span>
                  Trust Score: <strong>{seller.trustScore ?? 5.0} ★</strong> (
                  {seller.reviewCount ?? 0} reviews)
                </span>
                <Link to={`/profile/${sellerId}`} className="section-link">
                  View Campus Passport
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {relatedItems.length > 0 && (
        <section className="section-block related-section">
          <div className="section-header">
            <h2>More in {item.category}</h2>
          </div>
          <div className="products-grid">
            {relatedItems.map((rel) => (
              <ProductCard key={rel._id} item={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
