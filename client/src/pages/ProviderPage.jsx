import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Inbox,
  LayoutGrid,
  Loader2,
  Package,
  PackageCheck,
  PackagePlus,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserCircle2,
  X,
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
  Skeleton,
  Reveal,
  useToast,
} from '../components/ui';
import { ListingForm } from '../components/ListingForm';
import { useAuth } from '../context/AuthContext';
import {
  LISTING_CATEGORIES,
  listingService,
} from '../services/listingService';
import {
  REQUEST_STATUS_META,
  requestService,
} from '../services/requestService';
import './DashboardPages.css';
import './ProviderPage.css';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'listings', label: 'My Listings', icon: Package },
  { id: 'add', label: 'Add New Listing', icon: Plus },
  { id: 'requests', label: 'Incoming Requests', icon: Inbox },
  { id: 'exchanges', label: 'Completed Exchanges', icon: PackageCheck },
  { id: 'profile', label: 'Profile', icon: UserCircle2 },
];

export function ProviderPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');

  const [listings, setListings] = useState([]);
  const [summary, setSummary] = useState({
    totalListings: 0,
    activeListings: 0,
    availableMaterialQuantity: 0,
    completedExchanges: 0,
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 8,
    total: 0,
    totalPages: 1,
  });

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [editingListing, setEditingListing] = useState(null);
  const [deletingListing, setDeletingListing] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [receivedRequests, setReceivedRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [requestsError, setRequestsError] = useState('');
  const [requestsSuccess, setRequestsSuccess] = useState('');
  const [confirmAction, setConfirmAction] = useState(null); // { type: 'accept'|'reject'|'complete', request }
  const [actionBusy, setActionBusy] = useState(false);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await listingService.getMyListings({
        search: search.trim(),
        category: categoryFilter,
        status: statusFilter,
        page,
        limit: 8,
      });
      setListings(data.listings || []);
      if (data.summary) setSummary(data.summary);
      if (data.pagination) setPagination(data.pagination);
    } catch (err) {
      setLoadError(
        err.response?.data?.message || 'Unable to load your surplus listings.'
      );
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, statusFilter, page]);

  useEffect(() => {
    let active = true;

    listingService
      .getMyListings({
        search: search.trim(),
        category: categoryFilter,
        status: statusFilter,
        page,
        limit: 8,
      })
      .then((data) => {
        if (!active) return;
        setListings(data.listings || []);
        if (data.summary) setSummary(data.summary);
        if (data.pagination) setPagination(data.pagination);
        setLoadError('');
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err.response?.data?.message || 'Unable to load your surplus listings.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, categoryFilter, statusFilter, page]);

  const loadReceivedRequests = useCallback(async () => {
    setRequestsLoading(true);
    setRequestsError('');
    try {
      const data = await requestService.getReceivedRequests();
      setReceivedRequests(data.requests || []);
    } catch (err) {
      setRequestsError(
        err.response?.data?.message || 'Unable to load incoming requests.'
      );
    } finally {
      setRequestsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    requestService
      .getReceivedRequests()
      .then((data) => {
        if (active) setReceivedRequests(data.requests || []);
      })
      .catch(() => {
        // Handled on tab open
      });
    return () => {
      active = false;
    };
  }, []);

  const handleConfirmRequestAction = async () => {
    if (!confirmAction?.request?._id) return;
    const { type, request } = confirmAction;
    setActionBusy(true);
    setRequestsError('');
    setRequestsSuccess('');
    try {
      if (type === 'accept') {
        const res = await requestService.acceptRequest(request._id);
        setRequestsSuccess(
          `Request accepted! Remaining available quantity: ${res.availableQuantity} ${request.unit}.`
        );
        showToast('Material request accepted.', 'success');
      } else if (type === 'reject') {
        await requestService.rejectRequest(request._id);
        setRequestsSuccess('Request rejected. Available stock was not changed.');
        showToast('Material request rejected.', 'success');
      } else if (type === 'complete') {
        await requestService.completeRequest(request._id);
        setRequestsSuccess('Exchange marked as completed.');
        showToast('Exchange marked as completed.', 'success');
      }
      setConfirmAction(null);
      await Promise.all([loadReceivedRequests(), fetchListings()]);
    } catch (err) {
      setRequestsError(
        err.response?.data?.message || `Unable to ${type} this request.`
      );
      setConfirmAction(null);
    } finally {
      setActionBusy(false);
    }
  };

  const handleCreateListing = async (payload) => {
    await listingService.createListing(payload);
    setPage(1);
    await fetchListings();
    setActiveTab('listings');
    showToast('Surplus listing published.', 'success');
  };

  const handleUpdateListing = async (payload) => {
    if (!editingListing?._id) return;
    await listingService.updateListing(editingListing._id, payload);
    setEditingListing(null);
    await fetchListings();
    showToast('Listing updated.', 'success');
  };

  const handleConfirmDelete = async () => {
    if (!deletingListing?._id) return;
    setDeleting(true);
    try {
      await listingService.deleteListing(deletingListing._id);
      setDeletingListing(null);
      await fetchListings();
      showToast('Listing removed.', 'success');
    } finally {
      setDeleting(false);
    }
  };

  const formatPrice = (price) => {
    const num = Number(price) || 0;
    return num === 0 ? 'Free' : `$${num.toFixed(2)}`;
  };

  return (
    <>
      <section className="rr-page-banner">
        <div>
          <Badge variant="emerald">Provider Capability</Badge>
          <h2 className="rr-page-banner__title">
            Provider Dashboard — Surplus Materials
          </h2>
          <p className="rr-page-banner__desc">
            Publish surplus inventory, track available quantities, and manage
            your active listings in one place.
          </p>
        </div>

        <div className="rr-page-banner__actions">
          <Button
            variant="primary"
            leftIcon={<Plus size={16} />}
            onClick={() => setActiveTab('add')}
          >
            Add New Listing
          </Button>
        </div>
      </section>

      <div className="rr-provider-tabs" role="tablist" aria-label="Provider sections">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`rr-provider-tab ${isActive ? 'rr-provider-tab--active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. OVERVIEW */}
      {activeTab === 'overview' && (
        <>
          <section className="rr-stats-grid">
            <Card className="rr-stat-card">
              <div className="rr-stat-card__top">
                <span className="rr-stat-card__label">Total Listings</span>
                <span className="rr-stat-card__icon">
                  <Package size={18} />
                </span>
              </div>
              <div className="rr-stat-card__value">
                {loading ? '—' : summary.totalListings}
              </div>
              <span className="rr-stat-card__hint">All non-removed listings</span>
            </Card>

            <Card className="rr-stat-card">
              <div className="rr-stat-card__top">
                <span className="rr-stat-card__label">Active Listings</span>
                <span className="rr-stat-card__icon">
                  <CheckCircle2 size={18} />
                </span>
              </div>
              <div className="rr-stat-card__value">
                {loading ? '—' : summary.activeListings}
              </div>
              <span className="rr-stat-card__hint">Currently visible to seekers</span>
            </Card>

            <Card className="rr-stat-card">
              <div className="rr-stat-card__top">
                <span className="rr-stat-card__label">
                  Available Material Qty
                </span>
                <span className="rr-stat-card__icon">
                  <PackagePlus size={18} />
                </span>
              </div>
              <div className="rr-stat-card__value">
                {loading ? '—' : summary.availableMaterialQuantity}
              </div>
              <span className="rr-stat-card__hint">Sum across active listings</span>
            </Card>

            <Card className="rr-stat-card">
              <div className="rr-stat-card__top">
                <span className="rr-stat-card__label">Completed Exchanges</span>
                <span className="rr-stat-card__icon">
                  <PackageCheck size={18} />
                </span>
              </div>
              <div className="rr-stat-card__value">
                {loading ? '—' : summary.completedExchanges}
              </div>
              <span className="rr-stat-card__hint">Accepted exchanges finalized</span>
            </Card>
          </section>

          <section className="rr-grid-2">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Manage Your Inventory</CardTitle>
                  <CardDescription>
                    View, search, edit, or pause your published surplus material
                    batches.
                  </CardDescription>
                </div>
              </CardHeader>
              <Button variant="secondary" onClick={() => setActiveTab('listings')}>
                Go to My Listings ({summary.totalListings})
              </Button>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Share More Surplus</CardTitle>
                  <CardDescription>
                    Have offcuts, packaging, or unused stock? Add a listing for
                    students and creators.
                  </CardDescription>
                </div>
              </CardHeader>
              <Button variant="primary" onClick={() => setActiveTab('add')}>
                Create Surplus Listing
              </Button>
            </Card>
          </section>
        </>
      )}

      {/* 2. MY LISTINGS */}
      {activeTab === 'listings' && (
        <>
          <div className="rr-filter-bar">
            <Input
              label="Search my listings"
              placeholder="Title, material type, or location..."
              leftIcon={<Search size={16} />}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />

            <Select
              label="Category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All categories</option>
              {LISTING_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>

            <Select
              label="Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>

            <Button
              variant="outline"
              onClick={() => {
                setSearch('');
                setCategoryFilter('all');
                setStatusFilter('all');
                setPage(1);
              }}
            >
              Reset
            </Button>
          </div>

          {loadError && (
            <div className="rr-auth-alert rr-auth-alert--error" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{loadError}</span>
            </div>
          )}

          {loading ? (
            <Card padding="lg" aria-label="Loading listings">
              <div className="rr-skeleton-stack">
                <Skeleton height={20} width="38%" />
                <Skeleton height={64} />
                <Skeleton height={64} />
                <Skeleton height={64} />
              </div>
            </Card>
          ) : listings.length === 0 ? (
            <Card padding="lg" style={{ textAlign: 'center' }}>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>
                {summary.totalListings === 0
                  ? 'You have not created any listings yet'
                  : 'No listings match your current filters'}
              </h3>
              <p
                style={{
                  marginTop: 8,
                  color: 'var(--color-text-secondary)',
                  fontSize: 14.5,
                }}
              >
                {summary.totalListings === 0
                  ? 'List your first surplus material batch so local makers and students can reuse it.'
                  : 'Try adjusting your search keywords, category, or status filter.'}
              </p>
              <div style={{ marginTop: 18 }}>
                {summary.totalListings === 0 ? (
                  <Button
                    variant="primary"
                    leftIcon={<Plus size={16} />}
                    onClick={() => setActiveTab('add')}
                  >
                    Add New Listing
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearch('');
                      setCategoryFilter('all');
                      setStatusFilter('all');
                      setPage(1);
                    }}
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            </Card>
          ) : (
            <>
              <div className="rr-provider-listing-grid">
                {listings.map((item, index) => (
                  <Reveal key={item._id} delay={index * 65}>
                    <Card className="rr-provider-listing-card" padding="none">
                      <div className="rr-provider-listing-card__media">
                        {item.imageUrls?.[0] ? (
                          <img
                            src={item.imageUrls[0]}
                            alt={item.title}
                            onError={(event) => {
                              event.currentTarget.style.display = 'none';
                              event.currentTarget.nextElementSibling?.removeAttribute('hidden');
                            }}
                          />
                        ) : null}
                        <div
                          className="rr-provider-listing-card__fallback"
                          hidden={Boolean(item.imageUrls?.[0])}
                        >
                          <Package size={38} strokeWidth={1.6} />
                          <span>{item.category}</span>
                        </div>
                        <Badge
                          variant={item.status === 'active' ? 'emerald' : 'neutral'}
                          className="rr-provider-listing-card__status"
                        >
                          {item.status}
                        </Badge>
                      </div>
                      <div className="rr-provider-listing-card__body">
                        <div className="rr-provider-listing-card__heading">
                          <div>
                            <span className="rr-provider-listing-card__category">
                              {item.category}
                            </span>
                            <h3>{item.title}</h3>
                          </div>
                          <strong>{formatPrice(item.price)}</strong>
                        </div>
                        <p className="rr-provider-listing-card__location">
                          {item.location}
                          {item.materialType ? ` · ${item.materialType}` : ''}
                        </p>
                        <div className="rr-provider-listing-card__quantity">
                          <div>
                            <span>Total</span>
                            <strong>{item.quantity} {item.unit}</strong>
                          </div>
                          <div>
                            <span>Available</span>
                            <strong>{item.availableQuantity} {item.unit}</strong>
                          </div>
                        </div>
                        <div className="rr-quantity-track rr-quantity-track--card">
                          <span
                            className="rr-quantity-fill"
                            style={{
                              width: `${item.quantity > 0 ? Math.max(0, Math.min(100, (item.availableQuantity / item.quantity) * 100)) : 0}%`,
                            }}
                          />
                        </div>
                        <div className="rr-provider-listing-card__actions">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEditingListing(item)}
                            leftIcon={<Pencil size={14} />}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeletingListing(item)}
                            leftIcon={<Trash2 size={14} />}
                            style={{ color: 'var(--color-danger-600)' }}
                          >
                          Delete
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </Reveal>
                ))}
              </div>

              <div className="rr-pagination">
                <span>
                  Showing page {pagination.page} of {pagination.totalPages} ({pagination.total}{' '}
                  matching listings)
                </span>
                <div className="rr-pagination__btns">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(pagination.totalPages, p + 1))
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

      {/* 3. ADD NEW LISTING */}
      {activeTab === 'add' && (
        <Card padding="lg">
          <CardHeader>
            <div>
              <CardTitle>Add New Surplus Material Listing</CardTitle>
              <CardDescription>
                Provide accurate quantities, condition, and pickup details so
                seekers can plan reuse.
              </CardDescription>
            </div>
          </CardHeader>
          <ListingForm
            onSubmit={handleCreateListing}
            submitLabel="Publish Surplus Listing"
          />
        </Card>
      )}

      {/* 4. INCOMING REQUESTS */}
      {activeTab === 'requests' && (
        <>
          {requestsSuccess && (
            <div className="rr-auth-alert rr-auth-alert--success" role="status">
              <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{requestsSuccess}</span>
            </div>
          )}

          {requestsError && (
            <div className="rr-auth-alert rr-auth-alert--error" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{requestsError}</span>
            </div>
          )}

          {requestsLoading ? (
            <Card padding="lg" aria-label="Loading incoming requests">
              <div className="rr-skeleton-stack">
                <Skeleton height={20} width="34%" />
                <Skeleton height={56} />
                <Skeleton height={56} />
              </div>
            </Card>
          ) : receivedRequests.filter((r) => r.status === 'pending').length === 0 ? (
            <Card padding="lg" style={{ textAlign: 'center' }}>
              <Inbox size={30} color="var(--color-primary-700)" />
              <h3 style={{ marginTop: 12, fontSize: 18, fontWeight: 700 }}>
                No pending incoming requests
              </h3>
              <p style={{ marginTop: 8, color: 'var(--color-text-secondary)', fontSize: 14.5 }}>
                When seekers request materials from your active listings, they will appear here for approval.
              </p>
            </Card>
          ) : (
            <div className="rr-table-wrap">
              <table className="rr-table">
                <thead>
                  <tr>
                    <th>Listing</th>
                    <th>Seeker Details</th>
                    <th>Requested Qty</th>
                    <th>Available</th>
                    <th>Message</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {receivedRequests
                    .filter((r) => r.status === 'pending')
                    .map((reqItem) => (
                      <tr key={reqItem._id}>
                        <td>
                          <div className="rr-listing-title">
                            {reqItem.listing?.title || 'Listing'}
                          </div>
                          <div className="rr-listing-sub">
                            {reqItem.listing?.category}
                          </div>
                        </td>
                        <td>
                          <div className="rr-listing-title">
                            {reqItem.seeker?.name || 'Seeker'}
                          </div>
                          <div className="rr-listing-sub">
                            {reqItem.seeker?.email}
                            {reqItem.seeker?.organizationName
                              ? ` · ${reqItem.seeker.organizationName}`
                              : ''}
                          </div>
                        </td>
                        <td>
                          <strong>
                            {reqItem.requestedQuantity} {reqItem.unit}
                          </strong>
                        </td>
                        <td>
                          {reqItem.listing?.availableQuantity ?? '—'} {reqItem.unit}
                        </td>
                        <td style={{ maxWidth: 200 }}>
                          <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
                            {reqItem.message || '—'}
                          </span>
                        </td>
                        <td>
                          <Badge variant="amber">Pending</Badge>
                        </td>
                        <td>
                          <div className="rr-table-actions">
                            <Button
                              variant="primary"
                              size="sm"
                              leftIcon={<Check size={14} />}
                              onClick={() =>
                                setConfirmAction({ type: 'accept', request: reqItem })
                              }
                            >
                              Accept
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              leftIcon={<X size={14} />}
                              onClick={() =>
                                setConfirmAction({ type: 'reject', request: reqItem })
                              }
                            >
                              Reject
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* 5. COMPLETED & ACCEPTED EXCHANGES */}
      {activeTab === 'exchanges' && (
        <>
          {requestsSuccess && (
            <div className="rr-auth-alert rr-auth-alert--success" role="status">
              <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{requestsSuccess}</span>
            </div>
          )}

          {requestsError && (
            <div className="rr-auth-alert rr-auth-alert--error" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{requestsError}</span>
            </div>
          )}

          <Card padding="md">
            <CardHeader>
              <div>
                <CardTitle>Accepted Exchanges (Awaiting Pickup)</CardTitle>
                <CardDescription>
                  Mark an accepted exchange as completed once the seeker collects the material.
                </CardDescription>
              </div>
              <Badge variant="sky">
                {receivedRequests.filter((r) => r.status === 'accepted').length} Accepted
              </Badge>
            </CardHeader>

            {receivedRequests.filter((r) => r.status === 'accepted').length === 0 ? (
              <div className="rr-empty-box">
                No accepted exchanges awaiting pickup right now.
              </div>
            ) : (
              <div className="rr-table-wrap">
                <table className="rr-table">
                  <thead>
                    <tr>
                      <th>Listing</th>
                      <th>Seeker</th>
                      <th>Quantity</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {receivedRequests
                      .filter((r) => r.status === 'accepted')
                      .map((reqItem) => (
                        <tr key={reqItem._id}>
                          <td>
                            <div className="rr-listing-title">
                              {reqItem.listing?.title}
                            </div>
                          </td>
                          <td>
                            <div>{reqItem.seeker?.name}</div>
                            <div className="rr-listing-sub">
                              {reqItem.seeker?.email}
                            </div>
                          </td>
                          <td>
                            <strong>
                              {reqItem.requestedQuantity} {reqItem.unit}
                            </strong>
                          </td>
                          <td>
                            <Badge variant="sky">Accepted</Badge>
                          </td>
                          <td>
                            <Button
                              variant="primary"
                              size="sm"
                              leftIcon={<PackageCheck size={14} />}
                              onClick={() =>
                                setConfirmAction({ type: 'complete', request: reqItem })
                              }
                            >
                              Mark as Completed
                            </Button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <Card padding="md">
            <CardHeader>
              <div>
                <CardTitle>Completed Exchanges</CardTitle>
                <CardDescription>
                  Verified material handoffs completed through ReRoute.
                </CardDescription>
              </div>
              <Badge variant="emerald">
                {receivedRequests.filter((r) => r.status === 'completed').length} Completed
              </Badge>
            </CardHeader>

            {receivedRequests.filter((r) => r.status === 'completed').length === 0 ? (
              <div className="rr-empty-box">
                No completed exchanges recorded yet.
              </div>
            ) : (
              <div className="rr-table-wrap">
                <table className="rr-table">
                  <thead>
                    <tr>
                      <th>Listing</th>
                      <th>Seeker</th>
                      <th>Quantity</th>
                      <th>Status</th>
                      <th>Completed On</th>
                    </tr>
                  </thead>
                  <tbody>
                    {receivedRequests
                      .filter((r) => r.status === 'completed')
                      .map((reqItem) => {
                        const meta = REQUEST_STATUS_META[reqItem.status];
                        return (
                          <tr key={reqItem._id}>
                            <td>
                              <div className="rr-listing-title">
                                {reqItem.listing?.title}
                              </div>
                            </td>
                            <td>
                              <div>{reqItem.seeker?.name}</div>
                              <div className="rr-listing-sub">
                                {reqItem.seeker?.email}
                              </div>
                            </td>
                            <td>
                              <strong>
                                {reqItem.requestedQuantity} {reqItem.unit}
                              </strong>
                            </td>
                            <td>
                              <Badge variant={meta.variant}>{meta.label}</Badge>
                            </td>
                            <td>
                              {new Date(reqItem.updatedAt).toLocaleDateString()}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}

      {/* 6. PROFILE */}
      {activeTab === 'profile' && (
        <Card padding="lg">
          <CardHeader>
            <div>
              <CardTitle>Provider Profile</CardTitle>
              <CardDescription>
                Your account details shared with verified seekers when you
                coordinate material handoffs.
              </CardDescription>
            </div>
            <Badge variant="emerald">Dual-Capability Member</Badge>
          </CardHeader>
          <div className="rr-profile-grid">
            <div className="rr-profile-item">
              <div className="rr-profile-item__label">Full Name</div>
              <div className="rr-profile-item__val">{user?.name || '—'}</div>
            </div>
            <div className="rr-profile-item">
              <div className="rr-profile-item__label">Email Address</div>
              <div className="rr-profile-item__val">{user?.email || '—'}</div>
            </div>
            <div className="rr-profile-item">
              <div className="rr-profile-item__label">Organization</div>
              <div className="rr-profile-item__val">
                {user?.organizationName || 'Not specified'}
              </div>
            </div>
            <div className="rr-profile-item">
              <div className="rr-profile-item__label">Phone</div>
              <div className="rr-profile-item__val">
                {user?.phone || 'Not specified'}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* EDIT MODAL */}
      <Modal
        isOpen={Boolean(editingListing)}
        onClose={() => setEditingListing(null)}
        title="Edit Surplus Listing"
      >
        {editingListing && (
          <ListingForm
            key={editingListing._id}
            initialData={editingListing}
            onSubmit={handleUpdateListing}
            submitLabel="Save Changes"
            onCancel={() => setEditingListing(null)}
          />
        )}
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        isOpen={Boolean(deletingListing)}
        onClose={() => !deleting && setDeletingListing(null)}
        title="Remove Listing"
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setDeletingListing(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleConfirmDelete}
              disabled={deleting}
              leftIcon={deleting ? <Loader2 size={15} className="rr-spin" /> : null}
            >
              {deleting ? 'Removing...' : 'Remove Listing'}
            </Button>
          </>
        }
      >
        <p style={{ fontSize: 14.5, color: 'var(--color-text-secondary)' }}>
          Are you sure you want to remove{' '}
          <strong style={{ color: 'var(--color-text)' }}>
            {deletingListing?.title}
          </strong>
          ? It will no longer appear in your active inventory or public seeker
          searches.
        </p>
      </Modal>

      {/* REQUEST ACTION CONFIRMATION MODAL */}
      <Modal
        isOpen={Boolean(confirmAction)}
        onClose={() => !actionBusy && setConfirmAction(null)}
        title={
          confirmAction?.type === 'accept'
            ? 'Accept Material Request'
            : confirmAction?.type === 'reject'
              ? 'Reject Material Request'
              : 'Mark Exchange Completed'
        }
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setConfirmAction(null)}
              disabled={actionBusy}
            >
              Cancel
            </Button>
            <Button
              variant={confirmAction?.type === 'reject' ? 'danger' : 'primary'}
              onClick={handleConfirmRequestAction}
              disabled={actionBusy}
              leftIcon={actionBusy ? <Loader2 size={15} className="rr-spin" /> : null}
            >
              {actionBusy
                ? 'Processing...'
                : confirmAction?.type === 'accept'
                  ? 'Confirm Accept'
                  : confirmAction?.type === 'reject'
                    ? 'Confirm Reject'
                    : 'Confirm Completed'}
            </Button>
          </>
        }
      >
        {confirmAction && (
          <p style={{ fontSize: 14.5, color: 'var(--color-text-secondary)' }}>
            {confirmAction.type === 'accept' && (
              <>
                Accept request from{' '}
                <strong style={{ color: 'var(--color-text)' }}>
                  {confirmAction.request.seeker?.name}
                </strong>{' '}
                for{' '}
                <strong style={{ color: 'var(--color-text)' }}>
                  {confirmAction.request.requestedQuantity}{' '}
                  {confirmAction.request.unit}
                </strong>{' '}
                of{' '}
                <strong style={{ color: 'var(--color-text)' }}>
                  {confirmAction.request.listing?.title}
                </strong>
                ? This will deduct the requested quantity from your available
                stock.
              </>
            )}
            {confirmAction.type === 'reject' && (
              <>
                Reject request from{' '}
                <strong style={{ color: 'var(--color-text)' }}>
                  {confirmAction.request.seeker?.name}
                </strong>
                ? Your listing&apos;s available quantity will remain unchanged.
              </>
            )}
            {confirmAction.type === 'complete' && (
              <>
                Confirm that{' '}
                <strong style={{ color: 'var(--color-text)' }}>
                  {confirmAction.request.seeker?.name}
                </strong>{' '}
                has collected{' '}
                <strong style={{ color: 'var(--color-text)' }}>
                  {confirmAction.request.requestedQuantity}{' '}
                  {confirmAction.request.unit}
                </strong>{' '}
                and mark this exchange as completed?
              </>
            )}
          </p>
        )}
      </Modal>
    </>
  );
}
