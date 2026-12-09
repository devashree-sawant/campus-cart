import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Clock,
  Loader2,
  Megaphone,
  MessageSquare,
  PlusCircle,
  Search,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useMarketplace } from '../context/useMarketplace';
import { messageService, wantedService } from '../services/api';
import {
  CATEGORIES,
  extractErrorMessage,
  formatRelativeTime,
} from '../utils/constants';
import Badge from '../components/Badge';
import EmptyState from '../components/EmptyState';

export default function WantedBoardPage() {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useMarketplace();
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [maxBudget, setMaxBudget] = useState('');
  const [urgency, setUrgency] = useState('Needed this week');
  const [description, setDescription] = useState('');

  const fetchWanted = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const params = { status: 'Open' };
      if (categoryFilter !== 'All') params.category = categoryFilter;
      if (search.trim()) params.q = search.trim();

      const res = await wantedService.getAll(params);
      setPosts(res.data.posts || []);
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Failed to load Wanted Board.'));
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchWanted();
    }, 220);
    return () => clearTimeout(timer);
  }, [fetchWanted]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/wanted' } });
      return;
    }

    if (!title.trim() || !maxBudget || Number(maxBudget) <= 0) {
      showToast('Enter what you need and a valid max budget.', 'info');
      return;
    }

    setSubmitting(true);
    try {
      const res = await wantedService.create({
        title: title.trim(),
        category,
        maxBudget: Number(maxBudget),
        urgency,
        description: description.trim(),
      });
      showToast('Wanted request posted!', 'success');
      setTitle('');
      setMaxBudget('');
      setDescription('');
      setShowForm(false);
      if (res.data?.post) {
        fetchWanted();
      }
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not post wanted request.'), 'info');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (postId) => {
    try {
      await wantedService.remove(postId);
      setPosts((prev) => prev.filter((p) => p._id !== postId));
      showToast('Wanted request removed.', 'info');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not delete request.'), 'info');
    }
  };

  const handleRespond = async (post) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/wanted' } });
      return;
    }
    const buyerId = post.buyer?._id || post.buyer;
    if (!buyerId || buyerId === user?.id) return;

    try {
      const res = await messageService.createOrGetConversation({
        recipientId: buyerId,
        wantedPostId: post._id,
      });
      navigate(`/messages?conv=${encodeURIComponent(res.data.conversation._id)}`);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not start chat.'), 'info');
    }
  };

  return (
    <div className="container page-content">
      <div className="page-header-row">
        <div>
          <h1>Campus Wanted Board</h1>
          <p>
            Post items you need to buy so seniors and hostelmates can reach out
          </p>
        </div>
        <button
          type="button"
          className="btn btn-electric"
          onClick={() => {
            if (!isAuthenticated) {
              navigate('/login', { state: { from: '/wanted' } });
              return;
            }
            setShowForm((prev) => !prev);
          }}
        >
          <PlusCircle size={17} />
          <span>{showForm ? 'Close Form' : 'Post a Request'}</span>
        </button>
      </div>

      {showForm && (
        <form className="card-form wanted-form-card" onSubmit={handleSubmit}>
          <h3>Post a Wanted Request</h3>
          <div className="form-two-col">
            <div className="form-field">
              <label htmlFor="want-title">What are you looking for? *</label>
              <input
                id="want-title"
                type="text"
                placeholder="e.g. Scientific Calculator or Engineering Graphics Kit"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="want-category">Category</label>
              <select
                id="want-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="want-budget">Max Budget (₹) *</label>
              <input
                id="want-budget"
                type="number"
                min="1"
                placeholder="e.g. 600"
                value={maxBudget}
                onChange={(e) => setMaxBudget(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="want-urgency">Timeline</label>
              <select
                id="want-urgency"
                value={urgency}
                onChange={(e) => setUrgency(e.target.value)}
              >
                <option>Needed urgently (Today/Tomorrow)</option>
                <option>Needed this week</option>
                <option>Flexible</option>
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="want-desc">Details</label>
            <textarea
              id="want-desc"
              rows="2"
              placeholder="Preferred edition, condition, or meetup hostel..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-submit-row">
            <button
              type="button"
              className="btn btn-outline-navy"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-electric"
              disabled={submitting}
            >
              {submitting ? 'Publishing...' : 'Publish Request'}
            </button>
          </div>
        </form>
      )}

      <div className="wanted-controls-row">
        <div className="explore-search-input">
          <Search size={17} />
          <input
            type="search"
            placeholder="Search wanted requests..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search wanted requests"
          />
        </div>

        <div className="filter-chips-wrap">
          {['All', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip-btn ${categoryFilter === cat ? 'is-active' : ''}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading-state-card">
          <Loader2 size={28} className="spin-icon" />
          <p>Loading Wanted Board...</p>
        </div>
      ) : errorMsg ? (
        <div className="error-state-card">
          <AlertCircle size={22} />
          <p>{errorMsg}</p>
        </div>
      ) : posts.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No wanted requests yet"
          description="Try another category or post your own wanted request."
          actionLabel="Post a Request"
          onAction={() => {
            if (!isAuthenticated) {
              navigate('/login', { state: { from: '/wanted' } });
              return;
            }
            setShowForm(true);
          }}
        />
      ) : (
        <div className="wanted-grid">
          {posts.map((post) => {
            const buyerId = post.buyer?._id || post.buyer;
            const isMine = Boolean(user && buyerId === user.id);
            return (
              <article key={post._id} className="wanted-card">
                <div className="wanted-card-top">
                  <Badge variant="electric">{post.category}</Badge>
                  <span className="wanted-budget">
                    Budget up to ₹{Number(post.maxBudget).toLocaleString('en-IN')}
                  </span>
                </div>
                <h3>{post.title}</h3>
                {post.description && (
                  <p className="wanted-desc">{post.description}</p>
                )}

                <div className="wanted-meta-row">
                  <span>
                    <Clock size={14} /> {post.urgency}
                  </span>
                  <span>
                    {post.buyer?.name || 'Campus Student'} ·{' '}
                    {post.buyer?.hostel || 'Main Campus'}
                  </span>
                </div>

                <div className="wanted-card-footer">
                  <span className="wanted-posted">
                    {formatRelativeTime(post.createdAt)}
                  </span>
                  {isMine ? (
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => handleDelete(post._id)}
                    >
                      <Trash2 size={14} />
                      <span>Delete</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-navy btn-sm"
                      onClick={() => handleRespond(post)}
                    >
                      <MessageSquare size={15} />
                      <span>I Have This</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
