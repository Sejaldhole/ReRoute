import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Flag,
  Loader2,
  Package,
  PackageCheck,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Modal,
  Select,
  Textarea,
  Skeleton,
  useToast,
  AnimatedCounter,
} from '../components/ui';
import { adminService } from '../services/adminService';
import { LISTING_CATEGORIES } from '../services/listingService';
import { REQUEST_STATUS_META } from '../services/requestService';
import './DashboardPages.css';
import './ProviderPage.css';
import './AdminPage.css';

export function AdminPage() {
  const { activeSection = 'overview' } = useOutletContext() || {};
  const { showToast } = useToast();

  // Dashboard / Analytics state
  const [dashboard, setDashboard] = useState(null);
  const [dashLoading, setDashLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Users state
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userStatus, setUserStatus] = useState('all');
  const [userPage, setUserPage] = useState(1);
  const [userPagination, setUserPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  // Listings state
  const [listings, setListings] = useState([]);
  const [listingSearch, setListingSearch] = useState('');
  const [listingCat, setListingCat] = useState('all');
  const [listingStatus, setListingStatus] = useState('all');
  const [listingPage, setListingPage] = useState(1);
  const [listingPagination, setListingPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  // Requests state
  const [requests, setRequests] = useState([]);
  const [reqStatus, setReqStatus] = useState('all');
  const [reqPage, setReqPage] = useState(1);
  const [reqPagination, setReqPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  // Reports state
  const [reports, setReports] = useState([]);
  const [reportStatus, setReportStatus] = useState('all');
  const [reportPage, setReportPage] = useState(1);
  const [reportPagination, setReportPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  // Confirmation / Moderation modals
  const [confirmModal, setConfirmModal] = useState(null); // { type, target }
  const [confirmBusy, setConfirmBusy] = useState(false);

  const [reviewingReport, setReviewingReport] = useState(null);
  const [reportNextStatus, setReportNextStatus] = useState('resolved');
  const [reportAction, setReportAction] = useState('none');
  const [reportNotes, setReportNotes] = useState('');
  const [reviewBusy, setReviewBusy] = useState(false);

  const loadDashboard = useCallback(async () => {
    setDashLoading(true);
    try {
      const data = await adminService.getDashboard();
      setDashboard(data);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Unable to load admin dashboard.');
    } finally {
      setDashLoading(false);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    try {
      const data = await adminService.getUsers({
        search: userSearch.trim(),
        status: userStatus,
        page: userPage,
        limit: 10,
      });
      setUsers(data.users || []);
      if (data.pagination) setUserPagination(data.pagination);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Unable to load users.');
    }
  }, [userSearch, userStatus, userPage]);

  const loadListings = useCallback(async () => {
    try {
      const data = await adminService.getListings({
        search: listingSearch.trim(),
        category: listingCat,
        status: listingStatus,
        page: listingPage,
        limit: 10,
      });
      setListings(data.listings || []);
      if (data.pagination) setListingPagination(data.pagination);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Unable to load listings.');
    }
  }, [listingSearch, listingCat, listingStatus, listingPage]);

  const loadReports = useCallback(async () => {
    try {
      const data = await adminService.getReports({
        status: reportStatus,
        page: reportPage,
        limit: 10,
      });
      setReports(data.reports || []);
      if (data.pagination) setReportPagination(data.pagination);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Unable to load reports.');
    }
  }, [reportStatus, reportPage]);

  useEffect(() => {
    let active = true;
    adminService
      .getDashboard()
      .then((data) => {
        if (active) setDashboard(data);
      })
      .catch((err) => {
        if (active) {
          setErrorMsg(
            err.response?.data?.message || 'Unable to load admin dashboard.'
          );
        }
      })
      .finally(() => {
        if (active) setDashLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (activeSection === 'users') {
      adminService
        .getUsers({
          search: userSearch.trim(),
          status: userStatus,
          page: userPage,
          limit: 10,
        })
        .then((data) => {
          if (!active) return;
          setUsers(data.users || []);
          if (data.pagination) setUserPagination(data.pagination);
        })
        .catch(() => {});
    } else if (activeSection === 'listings') {
      adminService
        .getListings({
          search: listingSearch.trim(),
          category: listingCat,
          status: listingStatus,
          page: listingPage,
          limit: 10,
        })
        .then((data) => {
          if (!active) return;
          setListings(data.listings || []);
          if (data.pagination) setListingPagination(data.pagination);
        })
        .catch(() => {});
    } else if (activeSection === 'requests') {
      adminService
        .getRequests({ status: reqStatus, page: reqPage, limit: 10 })
        .then((data) => {
          if (!active) return;
          setRequests(data.requests || []);
          if (data.pagination) setReqPagination(data.pagination);
        })
        .catch(() => {});
    } else if (activeSection === 'reports') {
      adminService
        .getReports({ status: reportStatus, page: reportPage, limit: 10 })
        .then((data) => {
          if (!active) return;
          setReports(data.reports || []);
          if (data.pagination) setReportPagination(data.pagination);
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [
    activeSection,
    userSearch,
    userStatus,
    userPage,
    listingSearch,
    listingCat,
    listingStatus,
    listingPage,
    reqStatus,
    reqPage,
    reportStatus,
    reportPage,
  ]);

  const handleExecuteConfirm = async () => {
    if (!confirmModal) return;
    setConfirmBusy(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const { type, target } = confirmModal;
      if (type === 'suspend_user') {
        await adminService.updateUserStatus(target.id, 'suspended');
        setSuccessMsg(`Suspended user ${target.name}.`);
        showToast(`Suspended ${target.name}.`, 'success');
        await Promise.all([loadUsers(), loadDashboard()]);
      } else if (type === 'reactivate_user') {
        await adminService.updateUserStatus(target.id, 'active');
        setSuccessMsg(`Reactivated user ${target.name}.`);
        showToast(`Reactivated ${target.name}.`, 'success');
        await Promise.all([loadUsers(), loadDashboard()]);
      } else if (type === 'remove_listing') {
        await adminService.removeListing(target._id);
        setSuccessMsg(`Removed listing "${target.title}".`);
        showToast(`Removed "${target.title}".`, 'success');
        await Promise.all([loadListings(), loadDashboard()]);
      } else if (type === 'restore_listing') {
        await adminService.restoreListing(target._id);
        setSuccessMsg(`Restored listing "${target.title}".`);
        showToast(`Restored "${target.title}".`, 'success');
        await Promise.all([loadListings(), loadDashboard()]);
      }
      setConfirmModal(null);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Action failed.');
      setConfirmModal(null);
    } finally {
      setConfirmBusy(false);
    }
  };

  const handleReviewReportSubmit = async (e) => {
    e.preventDefault();
    if (!reviewingReport) return;
    setReviewBusy(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await adminService.reviewReport(reviewingReport._id, {
        status: reportNextStatus,
        action: reportAction,
        adminNotes: reportNotes,
      });
      setSuccessMsg('Report updated successfully.');
      showToast('Moderation decision saved.', 'success');
      setReviewingReport(null);
      await Promise.all([loadReports(), loadDashboard()]);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Unable to update report.');
    } finally {
      setReviewBusy(false);
    }
  };

  const stats = dashboard?.stats || {};
  const categoryDist = dashboard?.categoryDistribution || [];
  const requestStatusDist = dashboard?.requestStatusDistribution || [];
  const recentActivity = dashboard?.recentActivity || [];
  const maxCategoryCount = Math.max(1, ...categoryDist.map((c) => c.count));
  const maxRequestCount = Math.max(1, ...requestStatusDist.map((r) => r.count));

  return (
    <>
      {errorMsg && (
        <div className="rr-auth-alert rr-auth-alert--error" role="alert">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="rr-auth-alert rr-auth-alert--success" role="status">
          <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* 1. OVERVIEW */}
      {activeSection === 'overview' && (
        <>
          <section className="rr-admin-kpi-grid">
            <Card className="rr-stat-card">
              <div className="rr-stat-card__top">
                <span className="rr-stat-card__label">Registered Users</span>
                <span className="rr-stat-card__icon">
                  <Users size={17} />
                </span>
              </div>
              <div className="rr-stat-card__value">
                {dashLoading ? <Skeleton height={30} width={72} /> : <AnimatedCounter value={stats.totalUsers ?? 0} />}
              </div>
              <span className="rr-stat-card__hint">
                {stats.suspendedUsers || 0} suspended
              </span>
            </Card>

            <Card className="rr-stat-card">
              <div className="rr-stat-card__top">
                <span className="rr-stat-card__label">Active Listings</span>
                <span className="rr-stat-card__icon">
                  <Package size={17} />
                </span>
              </div>
              <div className="rr-stat-card__value">
                {dashLoading ? <Skeleton height={30} width={72} /> : <AnimatedCounter value={stats.totalActiveListings ?? 0} />}
              </div>
              <span className="rr-stat-card__hint">Visible in marketplace</span>
            </Card>

            <Card className="rr-stat-card">
              <div className="rr-stat-card__top">
                <span className="rr-stat-card__label">Total Requests</span>
                <span className="rr-stat-card__icon">
                  <ClipboardList size={17} />
                </span>
              </div>
              <div className="rr-stat-card__value">
                {dashLoading ? <Skeleton height={30} width={72} /> : <AnimatedCounter value={stats.totalRequests ?? 0} />}
              </div>
              <span className="rr-stat-card__hint">All statuses</span>
            </Card>

            <Card className="rr-stat-card">
              <div className="rr-stat-card__top">
                <span className="rr-stat-card__label">Completed Exchanges</span>
                <span className="rr-stat-card__icon">
                  <PackageCheck size={17} />
                </span>
              </div>
              <div className="rr-stat-card__value">
                {dashLoading ? <Skeleton height={30} width={72} /> : <AnimatedCounter value={stats.completedExchanges ?? 0} />}
              </div>
              <span className="rr-stat-card__hint">Verified handoffs</span>
            </Card>

            <Card className="rr-stat-card">
              <div className="rr-stat-card__top">
                <span className="rr-stat-card__label">Available Material Qty</span>
                <span className="rr-stat-card__icon">
                  <BarChart3 size={17} />
                </span>
              </div>
              <div className="rr-stat-card__value">
                {dashLoading ? <Skeleton height={30} width={72} /> : <AnimatedCounter value={stats.totalAvailableMaterialQuantity ?? 0} />}
              </div>
              <span className="rr-stat-card__hint">Across active listings</span>
            </Card>
          </section>

          <section className="rr-grid-2">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Material Categories Distribution</CardTitle>
                  <CardDescription>
                    Real count of non-removed listings per category.
                  </CardDescription>
                </div>
              </CardHeader>
              {categoryDist.length === 0 ? (
                <div className="rr-empty-box">
                  No material listings recorded in MongoDB yet.
                </div>
              ) : (
                <div className="rr-bar-list">
                  {categoryDist.map((cat) => (
                    <div key={cat.category} className="rr-bar-row">
                      <div className="rr-bar-row__top">
                        <span>{cat.category}</span>
                        <span>
                          {cat.count} listings ({cat.availableQuantity} avail)
                        </span>
                      </div>
                      <div className="rr-bar-track">
                        <div
                          className="rr-bar-fill"
                          style={{
                            width: `${Math.round((cat.count / maxCategoryCount) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Recent Platform Activity</CardTitle>
                  <CardDescription>
                    Latest registrations, listings, and requests from MongoDB.
                  </CardDescription>
                </div>
              </CardHeader>
              {recentActivity.length === 0 ? (
                <div className="rr-empty-box">
                  No platform activity recorded yet.
                </div>
              ) : (
                <div className="rr-activity-list">
                  {recentActivity.map((act) => (
                    <div key={act.id} className="rr-activity-item">
                      <div>
                        <div className="rr-activity-item__title">
                          {act.title}
                        </div>
                        <div className="rr-activity-item__sub">
                          {act.subtitle} ·{' '}
                          {new Date(act.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <Badge variant="neutral">{act.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </section>
        </>
      )}

      {/* 2. USERS MANAGEMENT */}
      {activeSection === 'users' && (
        <>
          <div className="rr-filter-bar">
            <Input
              label="Search users"
              placeholder="Name, email, or organization..."
              leftIcon={<Search size={16} />}
              value={userSearch}
              onChange={(e) => {
                setUserSearch(e.target.value);
                setUserPage(1);
              }}
            />
            <Select
              label="Account Status"
              value={userStatus}
              onChange={(e) => {
                setUserStatus(e.target.value);
                setUserPage(1);
              }}
            >
              <option value="all">All users</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </Select>
            <div />
            <Button
              variant="outline"
              onClick={() => {
                setUserSearch('');
                setUserStatus('all');
                setUserPage(1);
              }}
            >
              Reset
            </Button>
          </div>

          {users.length === 0 ? (
            <Card padding="lg" style={{ textAlign: 'center' }}>
              <Users size={30} color="var(--color-primary-700)" />
              <h3 style={{ marginTop: 10 }}>No users found</h3>
            </Card>
          ) : (
            <>
              <div className="rr-table-wrap">
                <table className="rr-table">
                  <thead>
                    <tr>
                      <th>User Name</th>
                      <th>Email</th>
                      <th>Account Status</th>
                      <th>Registered</th>
                      <th>Listings</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <div className="rr-listing-title">{u.name}</div>
                          {u.organizationName && (
                            <div className="rr-listing-sub">
                              {u.organizationName}
                            </div>
                          )}
                        </td>
                        <td>{u.email}</td>
                        <td>
                          <Badge
                            variant={u.status === 'active' ? 'emerald' : 'amber'}
                          >
                            {u.status}
                          </Badge>
                        </td>
                        <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td>{u.listingCount}</td>
                        <td>
                          {u.status === 'active' ? (
                            <Button
                              variant="outline"
                              size="sm"
                              leftIcon={<UserX size={14} />}
                              onClick={() =>
                                setConfirmModal({ type: 'suspend_user', target: u })
                              }
                            >
                              Suspend
                            </Button>
                          ) : (
                            <Button
                              variant="secondary"
                              size="sm"
                              leftIcon={<UserCheck size={14} />}
                              onClick={() =>
                                setConfirmModal({
                                  type: 'reactivate_user',
                                  target: u,
                                })
                              }
                            >
                              Reactivate
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="rr-pagination">
                <span>
                  Page {userPagination.page} of {userPagination.totalPages} (
                  {userPagination.total} users)
                </span>
                <div className="rr-pagination__btns">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={userPagination.page <= 1}
                    onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={userPagination.page >= userPagination.totalPages}
                    onClick={() =>
                      setUserPage((p) =>
                        Math.min(userPagination.totalPages, p + 1)
                      )
                    }
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </>
      )}

      {/* 3. MATERIAL LISTINGS MANAGEMENT */}
      {activeSection === 'listings' && (
        <>
          <div className="rr-filter-bar">
            <Input
              label="Search listings"
              placeholder="Title, material type, or location..."
              leftIcon={<Search size={16} />}
              value={listingSearch}
              onChange={(e) => {
                setListingSearch(e.target.value);
                setListingPage(1);
              }}
            />
            <Select
              label="Category"
              value={listingCat}
              onChange={(e) => {
                setListingCat(e.target.value);
                setListingPage(1);
              }}
            >
              <option value="all">All categories</option>
              {LISTING_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
            <Select
              label="Status"
              value={listingStatus}
              onChange={(e) => {
                setListingStatus(e.target.value);
                setListingPage(1);
              }}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="removed">Removed</option>
            </Select>
            <Button
              variant="outline"
              onClick={() => {
                setListingSearch('');
                setListingCat('all');
                setListingStatus('all');
                setListingPage(1);
              }}
            >
              Reset
            </Button>
          </div>

          {listings.length === 0 ? (
            <Card padding="lg" style={{ textAlign: 'center' }}>
              <Package size={30} color="var(--color-primary-700)" />
              <h3 style={{ marginTop: 10 }}>No listings found</h3>
            </Card>
          ) : (
            <>
              <div className="rr-table-wrap">
                <table className="rr-table">
                  <thead>
                    <tr>
                      <th>Material Title</th>
                      <th>Provider</th>
                      <th>Category</th>
                      <th>Quantity</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listings.map((item) => (
                      <tr key={item._id}>
                        <td>
                          <div className="rr-listing-title">{item.title}</div>
                          <div className="rr-listing-sub">{item.location}</div>
                        </td>
                        <td>
                          <div>{item.provider?.name || 'Provider'}</div>
                          <div className="rr-listing-sub">
                            {item.provider?.email}
                          </div>
                        </td>
                        <td>{item.category}</td>
                        <td>
                          {item.availableQuantity} / {item.quantity} {item.unit}
                        </td>
                        <td>
                          <Badge
                            variant={
                              item.status === 'active'
                                ? 'emerald'
                                : item.status === 'removed'
                                  ? 'amber'
                                  : 'neutral'
                            }
                          >
                            {item.status}
                          </Badge>
                        </td>
                        <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                        <td>
                          {item.status !== 'removed' ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              leftIcon={<Trash2 size={14} />}
                              style={{ color: 'var(--color-danger-600)' }}
                              onClick={() =>
                                setConfirmModal({
                                  type: 'remove_listing',
                                  target: item,
                                })
                              }
                            >
                              Remove
                            </Button>
                          ) : (
                            <Button
                              variant="secondary"
                              size="sm"
                              leftIcon={<RotateCcw size={14} />}
                              onClick={() =>
                                setConfirmModal({
                                  type: 'restore_listing',
                                  target: item,
                                })
                              }
                            >
                              Restore
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="rr-pagination">
                <span>
                  Page {listingPagination.page} of {listingPagination.totalPages}{' '}
                  ({listingPagination.total} listings)
                </span>
                <div className="rr-pagination__btns">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={listingPagination.page <= 1}
                    onClick={() => setListingPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={
                      listingPagination.page >= listingPagination.totalPages
                    }
                    onClick={() =>
                      setListingPage((p) =>
                        Math.min(listingPagination.totalPages, p + 1)
                      )
                    }
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </>
      )}

      {/* 4. REQUESTS & EXCHANGES */}
      {activeSection === 'requests' && (
        <>
          <div className="rr-filter-bar">
            <Select
              label="Filter by Status"
              value={reqStatus}
              onChange={(e) => {
                setReqStatus(e.target.value);
                setReqPage(1);
              }}
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="completed">Completed</option>
              <option value="rejected">Rejected</option>
              <option value="cancelled">Cancelled</option>
            </Select>
            <div />
            <div />
            <Button
              variant="outline"
              onClick={() => {
                setReqStatus('all');
                setReqPage(1);
              }}
            >
              Reset
            </Button>
          </div>

          {requests.length === 0 ? (
            <Card padding="lg" style={{ textAlign: 'center' }}>
              <ClipboardList size={30} color="var(--color-primary-700)" />
              <h3 style={{ marginTop: 10 }}>No requests found</h3>
            </Card>
          ) : (
            <>
              <div className="rr-table-wrap">
                <table className="rr-table">
                  <thead>
                    <tr>
                      <th>Request ID</th>
                      <th>Listing</th>
                      <th>Provider</th>
                      <th>Seeker</th>
                      <th>Requested Qty</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((r) => {
                      const meta =
                        REQUEST_STATUS_META[r.status] ||
                        REQUEST_STATUS_META.pending;
                      return (
                        <tr key={r._id}>
                          <td title={r._id}>
                            <code>{r._id.slice(-8)}</code>
                          </td>
                          <td>{r.listing?.title || 'Listing'}</td>
                          <td>{r.provider?.name || 'Provider'}</td>
                          <td>{r.seeker?.name || 'Seeker'}</td>
                          <td>
                            <strong>
                              {r.requestedQuantity} {r.unit}
                            </strong>
                          </td>
                          <td>
                            <Badge variant={meta.variant}>{meta.label}</Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="rr-pagination">
                <span>
                  Page {reqPagination.page} of {reqPagination.totalPages} (
                  {reqPagination.total} requests)
                </span>
                <div className="rr-pagination__btns">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={reqPagination.page <= 1}
                    onClick={() => setReqPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={reqPagination.page >= reqPagination.totalPages}
                    onClick={() =>
                      setReqPage((p) =>
                        Math.min(reqPagination.totalPages, p + 1)
                      )
                    }
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </>
      )}

      {/* 5. REPORTS */}
      {activeSection === 'reports' && (
        <>
          <div className="rr-filter-bar">
            <Select
              label="Report Status"
              value={reportStatus}
              onChange={(e) => {
                setReportStatus(e.target.value);
                setReportPage(1);
              }}
            >
              <option value="all">All reports</option>
              <option value="open">Open</option>
              <option value="reviewed">Reviewed</option>
              <option value="resolved">Resolved</option>
              <option value="dismissed">Dismissed</option>
            </Select>
            <div />
            <div />
            <Button
              variant="outline"
              onClick={() => {
                setReportStatus('all');
                setReportPage(1);
              }}
            >
              Reset
            </Button>
          </div>

          {reports.length === 0 ? (
            <Card padding="lg" style={{ textAlign: 'center' }}>
              <Flag size={30} color="var(--color-primary-700)" />
              <h3 style={{ marginTop: 10 }}>No reports submitted</h3>
              <p style={{ marginTop: 6, color: 'var(--color-text-secondary)' }}>
                Submitted listing and user reports will appear here for
                moderation.
              </p>
            </Card>
          ) : (
            <>
            <div className="rr-table-wrap">
              <table className="rr-table">
                <thead>
                  <tr>
                    <th>Target</th>
                    <th>Reason</th>
                    <th>Reporter</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((rep) => (
                    <tr key={rep._id}>
                      <td>
                        <div className="rr-listing-title">
                          {rep.targetType === 'listing'
                            ? rep.targetListing?.title || 'Listing'
                            : rep.targetUser?.name || 'User'}
                        </div>
                        <div className="rr-listing-sub">{rep.targetType}</div>
                      </td>
                      <td>
                        <div>{rep.reason}</div>
                        {rep.details && (
                          <div className="rr-listing-sub">{rep.details}</div>
                        )}
                      </td>
                      <td>{rep.reporter?.name || 'User'}</td>
                      <td>
                        <Badge
                          variant={
                            rep.status === 'open'
                              ? 'amber'
                              : rep.status === 'resolved'
                                ? 'emerald'
                                : 'neutral'
                          }
                        >
                          {rep.status}
                        </Badge>
                      </td>
                      <td>{new Date(rep.createdAt).toLocaleDateString()}</td>
                      <td>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setReviewingReport(rep);
                            setReportNextStatus(
                              rep.status === 'open' ? 'resolved' : rep.status
                            );
                            setReportAction('none');
                            setReportNotes(rep.adminNotes || '');
                          }}
                        >
                          Review
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rr-pagination">
              <span>
                Page {reportPagination.page} of {reportPagination.totalPages} (
                {reportPagination.total} reports)
              </span>
              <div className="rr-pagination__btns">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={reportPagination.page <= 1}
                  onClick={() => setReportPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={
                    reportPagination.page >= reportPagination.totalPages
                  }
                  onClick={() =>
                    setReportPage((p) =>
                      Math.min(reportPagination.totalPages, p + 1)
                    )
                  }
                >
                  Next
                </Button>
              </div>
            </div>
            </>
          )}
        </>
      )}

      {/* 6. ANALYTICS */}
      {activeSection === 'analytics' && (
        <section className="rr-grid-2">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Listings by Material Category</CardTitle>
                <CardDescription>
                  Aggregated directly from MongoDB Listing documents.
                </CardDescription>
              </div>
            </CardHeader>
            {categoryDist.length === 0 ? (
              <div className="rr-empty-box">
                No listing data available yet to chart.
              </div>
            ) : (
              <div className="rr-bar-list">
                {categoryDist.map((c) => (
                  <div key={c.category} className="rr-bar-row">
                    <div className="rr-bar-row__top">
                      <span>{c.category}</span>
                      <span>{c.count}</span>
                    </div>
                    <div className="rr-bar-track">
                      <div
                        className="rr-bar-fill"
                        style={{
                          width: `${Math.round((c.count / maxCategoryCount) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Requests &amp; Exchanges Breakdown</CardTitle>
                <CardDescription>
                  Aggregated directly from MongoDB MaterialRequest records.
                </CardDescription>
              </div>
            </CardHeader>
            {requestStatusDist.length === 0 ? (
              <div className="rr-empty-box">
                No request data available yet to chart.
              </div>
            ) : (
              <div className="rr-bar-list">
                {requestStatusDist.map((r) => (
                  <div key={r.status} className="rr-bar-row">
                    <div className="rr-bar-row__top">
                      <span style={{ textTransform: 'capitalize' }}>
                        {r.status}
                      </span>
                      <span>{r.count}</span>
                    </div>
                    <div className="rr-bar-track">
                      <div
                        className="rr-bar-fill"
                        style={{
                          width: `${Math.round((r.count / maxRequestCount) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </section>
      )}

      {/* 7. SETTINGS */}
      {activeSection === 'settings' && (
        <Card padding="lg">
          <CardHeader>
            <div>
              <CardTitle>Platform Security &amp; Governance Settings</CardTitle>
              <CardDescription>
                Active backend enforcement rules protecting ReRoute.
              </CardDescription>
            </div>
            <Badge variant="emerald">Enforced</Badge>
          </CardHeader>
          <div className="rr-profile-grid">
            <div className="rr-profile-item">
              <div className="rr-profile-item__label">Public Registration</div>
              <div className="rr-profile-item__val">
                Always creates &apos;user&apos; role (admin registration blocked)
              </div>
            </div>
            <div className="rr-profile-item">
              <div className="rr-profile-item__label">Admin Authorization</div>
              <div className="rr-profile-item__val">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <ShieldCheck size={16} color="var(--color-primary-700)" />
                  JWT + requireAdmin middleware on all /api/admin/* routes
                </span>
              </div>
            </div>
            <div className="rr-profile-item">
              <div className="rr-profile-item__label">Exchange Concurrency</div>
              <div className="rr-profile-item__val">
                MongoDB multi-document transactions + atomic stock checks
              </div>
            </div>
            <div className="rr-profile-item">
              <div className="rr-profile-item__label">Suspended Accounts</div>
              <div className="rr-profile-item__val">
                Blocked at both login and protected API middleware (403)
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* CONFIRMATION MODAL */}
      <Modal
        isOpen={Boolean(confirmModal)}
        onClose={() => !confirmBusy && setConfirmModal(null)}
        title="Confirm Administrative Action"
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setConfirmModal(null)}
              disabled={confirmBusy}
            >
              Cancel
            </Button>
            <Button
              variant={
                confirmModal?.type === 'suspend_user' ||
                confirmModal?.type === 'remove_listing'
                  ? 'danger'
                  : 'primary'
              }
              onClick={handleExecuteConfirm}
              disabled={confirmBusy}
              leftIcon={confirmBusy ? <Loader2 size={15} className="rr-spin" /> : null}
            >
              {confirmBusy ? 'Applying...' : 'Confirm'}
            </Button>
          </>
        }
      >
        {confirmModal && (
          <p style={{ fontSize: 14.5, color: 'var(--color-text-secondary)' }}>
            {confirmModal.type === 'suspend_user' &&
              `Suspend ${confirmModal.target.name} (${confirmModal.target.email})? They will be blocked from signing in or using APIs until reactivated.`}
            {confirmModal.type === 'reactivate_user' &&
              `Reactivate ${confirmModal.target.name} (${confirmModal.target.email})?`}
            {confirmModal.type === 'remove_listing' &&
              `Remove listing "${confirmModal.target.title}" from the marketplace?`}
            {confirmModal.type === 'restore_listing' &&
              `Restore listing "${confirmModal.target.title}" back to active status?`}
          </p>
        )}
      </Modal>

      {/* REPORT REVIEW MODAL */}
      <Modal
        isOpen={Boolean(reviewingReport)}
        onClose={() => !reviewBusy && setReviewingReport(null)}
        title="Review Submitted Report"
        footer={
          <Button
            variant="outline"
            onClick={() => setReviewingReport(null)}
            disabled={reviewBusy}
          >
            Close
          </Button>
        }
      >
        {reviewingReport && (
          <form onSubmit={handleReviewReportSubmit} className="rr-listing-form">
            <div className="rr-empty-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                <ShieldAlert size={16} color="var(--color-primary-700)" />
                <span>Reason: {reviewingReport.reason}</span>
              </div>
              {reviewingReport.details && (
                <p style={{ marginTop: 6 }}>{reviewingReport.details}</p>
              )}
            </div>

            <Select
              label="Update Report Status"
              value={reportNextStatus}
              onChange={(e) => setReportNextStatus(e.target.value)}
            >
              <option value="reviewed">Reviewed</option>
              <option value="resolved">Resolved</option>
              <option value="dismissed">Dismissed</option>
            </Select>

            <Select
              label="Moderation Action"
              value={reportAction}
              onChange={(e) => setReportAction(e.target.value)}
            >
              <option value="none">No target action (status update only)</option>
              {reviewingReport.targetType === 'listing' && (
                <option value="remove_listing">Remove reported listing</option>
              )}
              {reviewingReport.targetType === 'user' && (
                <option value="suspend_user">Suspend reported user</option>
              )}
            </Select>

            <Textarea
              label="Admin Notes"
              placeholder="Document moderation decision..."
              value={reportNotes}
              onChange={(e) => setReportNotes(e.target.value)}
            />

            <div className="rr-listing-form__actions">
              <Button
                type="submit"
                variant="primary"
                disabled={reviewBusy}
                leftIcon={reviewBusy ? <Loader2 size={15} className="rr-spin" /> : null}
              >
                {reviewBusy ? 'Saving...' : 'Save Moderation Decision'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
