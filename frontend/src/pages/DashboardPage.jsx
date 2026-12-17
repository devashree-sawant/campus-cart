import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Eye,
  Heart,
  Loader2,
  Package,
  PlusCircle,
  Tag,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useMarketplace } from '../context/useMarketplace';
import { exchangeService, listingService } from '../services/api';
import { extractErrorMessage } from '../utils/constants';
import Badge from '../components/Badge';
import EmptyState from '../components/EmptyState';

export default function DashboardPage() {
  const { user } = useAuth();
  const { wishlistIds, showToast } = useMarketplace();

  const [activeTab, setActiveTab] = useState('listings');
  const [myListings, setMyListings] = useState([]);
  const [exchanges, setExchanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const userId = user?.id;

  const loadDashboard = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const [listingsRes, exchangesRes] = await Promise.all([
        listingService.getAll({ seller: userId, status: 'All', limit: 50 }),
        exchangeService.getMine(),
      ]);
      setMyListings(listingsRes.data.listings || []);
      setExchanges(exchangesRes.data.exchanges || []);
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    Promise.all([
      listingService.getAll({ seller: userId, status: 'All', limit: 50 }),
      exchangeService.getMine(),
    ])
      .then(([listingsRes, exchangesRes]) => {
        if (!active) return;
        setMyListings(listingsRes.data.listings || []);
        setExchanges(exchangesRes.data.exchanges || []);
        setErrorMsg('');
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(extractErrorMessage(err, 'Failed to load dashboard data.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'Available' ? 'Sold' : 'Available';
    try {
      await listingService.update(item._id, { status: nextStatus });
      setMyListings((prev) =>
        prev.map((l) => (l._id === item._id ? { ...l, status: nextStatus } : l))
      );
      showToast(`Listing marked as ${nextStatus}`, 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not update listing.'), 'info');
    }
  };

  const handleDelete = async (listingId) => {
    try {
      await listingService.remove(listingId);
      setMyListings((prev) => prev.filter((l) => l._id !== listingId));
      showToast('Listing deleted.', 'info');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not delete listing.'), 'info');
    }
  };

  const handleExchangeStatus = async (exchangeId, status) => {
    try {
      const res = await exchangeService.updateStatus(exchangeId, status);
      setExchanges((prev) =>
        prev.map((ex) =>
          ex._id === exchangeId ? { ...ex, status: res.data.exchange.status } : ex
        )
      );
      showToast(`Exchange marked ${status}`, 'success');
      if (status === 'Completed' || status === 'Accepted') {
        loadDashboard();
      }
    } catch (err) {
      showToast(extractErrorMessage(err, 'Exchange update failed.'), 'info');
    }
  };

  const activeCount = myListings.filter((i) => i.status === 'Available').length;
  const soldCount = myListings.filter((i) => i.status === 'Sold').length;
  const totalViews = myListings.reduce((sum, i) => sum + (i.views || 0), 0);

  return (
    <div className="container page-content">
      <div className="page-header-row">
        <div>
          <h1>My Dashboard</h1>
          <p>
            Welcome back, {user?.name || 'Campus Student'} · Manage your
            listings and campus exchanges
          </p>
        </div>
        <div className="header-btn-group">
          <Link to="/profile" className="btn btn-outline-navy">
            <UserCheck size={17} />
            <span>Campus Passport</span>
          </Link>
          <Link to="/sell" className="btn btn-electric">
            <PlusCircle size={17} />
            <span>Sell New Item</span>
          </Link>
        </div>
      </div>

      <div className="stats-four-grid">
        <div className="metric-card">
          <span className="metric-icon metric-blue">
            <Package size={20} />
          </span>
          <div>
            <p>Active Listings</p>
            <h3>{activeCount}</h3>
          </div>
        </div>

        <div className="metric-card">
          <span className="metric-icon metric-green">
            <CheckCircle2 size={20} />
          </span>
          <div>
            <p>Items Sold</p>
            <h3>{soldCount}</h3>
          </div>
        </div>

        <div className="metric-card">
          <span className="metric-icon metric-navy">
            <Eye size={20} />
          </span>
          <div>
            <p>Listing Views</p>
            <h3>{totalViews}</h3>
          </div>
        </div>

        <div className="metric-card">
          <span className="metric-icon metric-blue">
            <Heart size={20} />
          </span>
          <div>
            <p>Saved Wishlist</p>
            <h3>{wishlistIds.length}</h3>
          </div>
        </div>
      </div>

      <div className="tabs-row">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'listings' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('listings')}
        >
          My Listings ({myListings.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'exchanges' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('exchanges')}
        >
          Campus Exchanges ({exchanges.length})
        </button>
      </div>

      {loading ? (
        <div className="loading-state-card">
          <Loader2 size={28} className="spin-icon" />
          <p>Loading your dashboard...</p>
        </div>
      ) : errorMsg ? (
        <div className="error-state-card">
          <AlertCircle size={22} />
          <p>{errorMsg}</p>
        </div>
      ) : activeTab === 'listings' ? (
        myListings.length === 0 ? (
          <EmptyState
            icon={Tag}
            title="You haven't listed any items yet"
            description="Post old books, electronics, or hostel gear for verified students on your campus."
            actionLabel="Post First Listing"
            actionTo="/sell"
          />
        ) : (
          <div className="dashboard-list">
            {myListings.map((item) => {
              const thumb =
                typeof item.images?.[0] === 'string'
                  ? item.images[0]
                  : item.images?.[0]?.url || null;
              return (
                <div key={item._id} className="dashboard-item-row">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={item.title}
                      className="dashboard-thumb"
                    />
                  ) : (
                    <div className="dashboard-thumb dashboard-thumb-placeholder">
                      <Package size={22} />
                    </div>
                  )}
                  <div className="dashboard-item-info">
                    <div className="dashboard-item-badges">
                      <Badge
                        variant={item.status === 'Sold' ? 'sold' : 'success'}
                      >
                        {item.status}
                      </Badge>
                      <Badge variant="soft">{item.category}</Badge>
                    </div>
                    <Link
                      to={`/product/${item._id}`}
                      className="dashboard-item-title"
                    >
                      {item.title}
                    </Link>
                    <p className="dashboard-item-sub">
                      ₹{Number(item.price).toLocaleString('en-IN')} ·{' '}
                      {item.location} · {item.views || 0} views
                    </p>
                  </div>

                  <div className="dashboard-item-actions">
                    <Link
                      to={`/listings/${item._id}/edit`}
                      className="btn btn-outline-navy btn-sm"
                    >
                      <Edit3 size={15} />
                      <span>Edit</span>
                    </Link>
                    <button
                      type="button"
                      className="btn btn-outline-navy btn-sm"
                      onClick={() => handleToggleStatus(item)}
                    >
                      {item.status === 'Available'
                        ? 'Mark as Sold'
                        : 'Relist Item'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => handleDelete(item._id)}
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 size={15} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : exchanges.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No exchange offers yet"
          description="Offers you make or receive on listings will appear here."
          actionLabel="Explore Marketplace"
          actionTo="/explore"
        />
      ) : (
        <div className="dashboard-list">
          {exchanges.map((ex) => {
            const isSeller = (ex.seller?._id || ex.seller) === user?.id;
            return (
              <div key={ex._id} className="dashboard-item-row">
                <div className="dashboard-item-info">
                  <div className="dashboard-item-badges">
                    <Badge variant="electric">{ex.status}</Badge>
                    <Badge variant="soft">
                      {isSeller ? 'Incoming Offer' : 'Sent Offer'}
                    </Badge>
                  </div>
                  <strong className="dashboard-item-title">
                    {ex.listing?.title || 'Listing'} · ₹{ex.offeredPrice}
                  </strong>
                  <p className="dashboard-item-sub">
                    Buyer: {ex.buyer?.name || 'Student'} · Seller:{' '}
                    {ex.seller?.name || 'Student'} · Meetup:{' '}
                    {ex.meetupLocation}
                  </p>
                </div>

                <div className="dashboard-item-actions">
                  {isSeller && ex.status === 'Pending' && (
                    <button
                      type="button"
                      className="btn btn-electric btn-sm"
                      onClick={() => handleExchangeStatus(ex._id, 'Accepted')}
                    >
                      Accept
                    </button>
                  )}
                  {(ex.status === 'Pending' || ex.status === 'Accepted') && (
                    <>
                      <button
                        type="button"
                        className="btn btn-outline-navy btn-sm"
                        onClick={() =>
                          handleExchangeStatus(ex._id, 'Completed')
                        }
                      >
                        Mark Completed
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() =>
                          handleExchangeStatus(ex._id, 'Cancelled')
                        }
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
