import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Loader2,
  Package,
  Shield,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { useMarketplace } from '../context/useMarketplace';
import { adminService } from '../services/api';
import { extractErrorMessage, formatRelativeTime } from '../utils/constants';
import Badge from '../components/Badge';

export default function AdminDashboardPage() {
  const { showToast } = useMarketplace();
  const [activeTab, setActiveTab] = useState('reports');
  const [overview, setOverview] = useState(null);
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchAdminData = useCallback(async () => {
    const [ovRes, repRes, usrRes] = await Promise.all([
      adminService.getOverview(),
      adminService.getReports(),
      adminService.getUsers(),
    ]);
    return {
      overview: ovRes.data.overview,
      reports: repRes.data.reports || [],
      users: usrRes.data.users || [],
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchAdminData()
      .then((data) => {
        if (!active) return;
        setOverview(data.overview);
        setReports(data.reports);
        setUsers(data.users);
        setErrorMsg('');
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(extractErrorMessage(err, 'Failed to load admin console.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchAdminData]);

  const handleResolveReport = async (reportId, status) => {
    try {
      await adminService.resolveReport(reportId, status);
      setReports((prev) =>
        prev.map((r) => (r._id === reportId ? { ...r, status } : r))
      );
      showToast(`Report marked as ${status}`, 'success');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not update report.'), 'info');
    }
  };

  const handleVerifyUser = async (userId, verified) => {
    try {
      await adminService.verifyUser(userId, verified);
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, verified } : u))
      );
      showToast(
        verified ? 'Student account verified' : 'Verification revoked',
        'success'
      );
    } catch (err) {
      showToast(extractErrorMessage(err, 'Verification update failed.'), 'info');
    }
  };

  if (loading) {
    return (
      <div className="container page-content">
        <div className="loading-state-card">
          <Loader2 size={28} className="spin-icon" />
          <p>Loading moderation dashboard...</p>
        </div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="container page-content">
        <div className="error-state-card">
          <AlertCircle size={22} />
          <p>{errorMsg}</p>
        </div>
      </div>
    );
  }

  const breakdown = overview?.categoryBreakdown || [];
  const totalListings = overview?.totalListings || 0;

  return (
    <div className="container page-content">
      <div className="page-header-row">
        <div>
          <h1>Admin &amp; Campus Moderation</h1>
          <p>
            Review flagged listings, verify student IDs, and monitor campus
            marketplace health
          </p>
        </div>
        <Badge variant="electric">
          <Shield size={14} /> Moderator Console
        </Badge>
      </div>

      <div className="stats-four-grid">
        <div className="metric-card">
          <span className="metric-icon metric-navy">
            <Users size={20} />
          </span>
          <div>
            <p>Total Students</p>
            <h3>{overview?.totalUsers ?? users.length}</h3>
          </div>
        </div>

        <div className="metric-card">
          <span className="metric-icon metric-blue">
            <Package size={20} />
          </span>
          <div>
            <p>Active Listings</p>
            <h3>{totalListings}</h3>
          </div>
        </div>

        <div className="metric-card">
          <span className="metric-icon metric-amber">
            <AlertTriangle size={20} />
          </span>
          <div>
            <p>Pending Reports</p>
            <h3>{overview?.pendingReports ?? 0}</h3>
          </div>
        </div>

        <div className="metric-card">
          <span className="metric-icon metric-green">
            <UserCheck size={20} />
          </span>
          <div>
            <p>Unverified Students</p>
            <h3>{overview?.unverifiedUsers ?? 0}</h3>
          </div>
        </div>
      </div>

      <div className="tabs-row">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'reports' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('reports')}
        >
          Flagged Reports ({reports.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'users' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Student Accounts ({users.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'analytics' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          Category Breakdown
        </button>
      </div>

      {activeTab === 'reports' && (
        <div className="admin-table-card">
          <div className="admin-list">
            {reports.map((rep) => (
              <div key={rep._id} className="admin-row">
                <div>
                  <div className="admin-row-badges">
                    <Badge
                      variant={
                        rep.status === 'Pending'
                          ? 'soft'
                          : rep.status === 'Approved'
                            ? 'success'
                            : 'sold'
                      }
                    >
                      {rep.status}
                    </Badge>
                    <span className="admin-timestamp">
                      {formatRelativeTime(rep.createdAt)}
                    </span>
                  </div>
                  {rep.listing ? (
                    <Link
                      to={`/product/${rep.listing._id}`}
                      className="admin-row-title"
                    >
                      {rep.listing.title}
                    </Link>
                  ) : (
                    <strong className="admin-row-title">Removed Listing</strong>
                  )}
                  <p className="admin-row-sub">
                    Reason: {rep.reason} · Reported by{' '}
                    {rep.reportedBy?.name || 'Student'}
                  </p>
                </div>

                <div className="admin-row-actions">
                  <button
                    type="button"
                    className="btn btn-outline-navy btn-sm"
                    onClick={() => handleResolveReport(rep._id, 'Approved')}
                  >
                    <CheckCircle2 size={15} />
                    <span>Keep Listing</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => handleResolveReport(rep._id, 'Removed')}
                  >
                    <XCircle size={15} />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="admin-table-card">
          <div className="admin-list">
            {users.map((u) => (
              <div key={u._id} className="admin-row">
                <div>
                  <div className="admin-row-badges">
                    <Badge variant={u.verified ? 'success' : 'soft'}>
                      {u.verified ? 'Verified' : 'Unverified'}
                    </Badge>
                    <span className="admin-timestamp">{u.studentId}</span>
                  </div>
                  <strong className="admin-row-title">{u.name}</strong>
                  <p className="admin-row-sub">
                    {u.email} · {u.department}
                  </p>
                </div>

                <div className="admin-row-actions">
                  <button
                    type="button"
                    className="btn btn-electric btn-sm"
                    onClick={() => handleVerifyUser(u._id, !u.verified)}
                  >
                    <CheckCircle2 size={15} />
                    <span>{u.verified ? 'Revoke Verification' : 'Verify ID'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="admin-table-card">
          <div className="analytics-header">
            <BarChart3 size={18} />
            <h3>Listings by Marketplace Category</h3>
          </div>
          <div className="analytics-bars">
            {breakdown.map((entry) => {
              const pct = totalListings
                ? Math.round((entry.count / totalListings) * 100)
                : 0;
              return (
                <div key={entry._id} className="analytics-bar-row">
                  <div className="analytics-bar-label">
                    <span>{entry._id}</span>
                    <span>
                      {entry.count} ({pct}%)
                    </span>
                  </div>
                  <div className="analytics-bar-track">
                    <div
                      className="analytics-bar-fill"
                      style={{ width: `${Math.max(pct, 4)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
