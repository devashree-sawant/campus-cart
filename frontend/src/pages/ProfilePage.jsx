import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  Building2,
  Edit3,
  GraduationCap,
  IdCard,
  Loader2,
  Package,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useMarketplace } from '../context/useMarketplace';
import { userService } from '../services/api';
import { extractErrorMessage } from '../utils/constants';
import Badge from '../components/Badge';
import EmptyState from '../components/EmptyState';
import ProductCard from '../components/ProductCard';

export default function ProfilePage() {
  const { id } = useParams();
  const { user, updateProfile } = useAuth();
  const { showToast } = useMarketplace();

  const targetUserId = id || user?.id;
  const isOwnProfile = Boolean(user && targetUserId === user.id);

  const [profileUser, setProfileUser] = useState(null);
  const [userListings, setUserListings] = useState([]);
  const [earnedBadges, setEarnedBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hostelDraft, setHostelDraft] = useState('');
  const [bioDraft, setBioDraft] = useState('');

  useEffect(() => {
    if (!targetUserId) return;
    let active = true;
    userService
      .getProfile(targetUserId)
      .then((res) => {
        if (!active) return;
        setProfileUser(res.data.profile);
        setUserListings(res.data.listings || []);
        setEarnedBadges(res.data.badges || []);
        setErrorMsg('');
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(extractErrorMessage(err, 'Could not load student profile.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [targetUserId]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateProfile({
        hostel: hostelDraft.trim() || profileUser.hostel,
        bio: bioDraft.trim(),
      });
      setProfileUser((prev) => ({ ...(prev || {}), ...updated }));
      showToast('Campus Passport updated!', 'success');
      setEditing(false);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not update profile.'), 'info');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container page-content">
        <div className="loading-state-card">
          <Loader2 size={28} className="spin-icon" />
          <p>Loading Campus Passport...</p>
        </div>
      </div>
    );
  }

  if (errorMsg || !profileUser) {
    return (
      <div className="container page-content">
        <EmptyState
          icon={AlertCircle}
          title="Profile unavailable"
          description={errorMsg || 'This student profile could not be found.'}
          actionLabel="Explore Marketplace"
          actionTo="/explore"
        />
      </div>
    );
  }

  return (
    <div className="container page-content">
      <section className="passport-hero-card">
        <div className="passport-top-row">
          <div className="passport-identity">
            <div className="passport-avatar">
              {(profileUser.name || 'CS')
                .split(' ')
                .map((n) => n[0])
                .join('')}
            </div>
            <div>
              <div className="passport-title-row">
                <h1>{profileUser.name}</h1>
                <Badge variant="electric">
                  <ShieldCheck size={14} />{' '}
                  {profileUser.verified ? 'Verified Student' : 'Campus Member'}
                </Badge>
              </div>
              <p className="passport-subtitle">
                {profileUser.campusName || 'Campus Hub'}
              </p>
              <p className="passport-bio">
                {profileUser.bio || 'No campus bio added yet.'}
              </p>
            </div>
          </div>

          {isOwnProfile && (
            <button
              type="button"
              className="btn btn-outline-light btn-sm"
              onClick={() => {
                setHostelDraft(profileUser.hostel || '');
                setBioDraft(profileUser.bio || '');
                setEditing((prev) => !prev);
              }}
            >
              <Edit3 size={15} />
              <span>{editing ? 'Close Edit' : 'Edit Profile'}</span>
            </button>
          )}
        </div>

        <div className="passport-details-grid">
          <div className="passport-detail-pill">
            <IdCard size={16} />
            <span>ID: {profileUser.studentId}</span>
          </div>
          <div className="passport-detail-pill">
            <GraduationCap size={16} />
            <span>
              {profileUser.department} · {profileUser.year}
            </span>
          </div>
          <div className="passport-detail-pill">
            <Building2 size={16} />
            <span>{profileUser.hostel}</span>
          </div>
        </div>

        <div className="passport-stamps-bar">
          <div className="passport-score">
            <Star size={17} fill="currentColor" />
            <strong>{profileUser.trustScore ?? 5.0}</strong>
            <span>({profileUser.reviewCount ?? 0} campus reviews)</span>
          </div>
          <div className="passport-stamps-list">
            {earnedBadges.length > 0 ? (
              earnedBadges.map((b) => (
                <span key={b._id || b.code} className="stamp-chip">
                  <Award size={14} />
                  {b.name}
                </span>
              ))
            ) : (
              <span className="stamp-chip">
                <Award size={14} />
                {profileUser.verified
                  ? 'Verified Campus Member'
                  : 'Pending Verification'}
              </span>
            )}
          </div>
        </div>
      </section>

      {editing && isOwnProfile && (
        <form className="card-form passport-edit-form" onSubmit={handleSaveProfile}>
          <h3>Edit Campus Passport</h3>
          <div className="form-field">
            <label htmlFor="prof-hostel">Hostel / Meetup Zone</label>
            <input
              id="prof-hostel"
              type="text"
              value={hostelDraft}
              onChange={(e) => setHostelDraft(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="prof-bio">Short Student Bio</label>
            <textarea
              id="prof-bio"
              rows="2"
              value={bioDraft}
              onChange={(e) => setBioDraft(e.target.value)}
            />
          </div>
          <div className="form-submit-row">
            <button
              type="button"
              className="btn btn-outline-navy"
              onClick={() => setEditing(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-electric"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      <section className="section-block">
        <div className="section-header">
          <h2>
            Listings by {(profileUser.name || 'Student').split(' ')[0]} (
            {userListings.length})
          </h2>
        </div>
        {userListings.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No listings posted yet"
            description="Items listed by this student will appear here."
            actionLabel={isOwnProfile ? 'Sell an Item' : 'Explore Marketplace'}
            actionTo={isOwnProfile ? '/sell' : '/explore'}
          />
        ) : (
          <div className="products-grid">
            {userListings.map((item) => (
              <ProductCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
