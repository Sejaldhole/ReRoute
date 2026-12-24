import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Box,
  Boxes,
  Building2,
  CheckCircle2,
  ClipboardList,
  Cpu,
  FileText,
  Flag,
  HardHat,
  Layers,
  Loader2,
  MapPin,
  Package,
  PackageCheck,
  Recycle,
  Search,
  Send,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  Trees,
  User,
  Wrench,
  XCircle,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Select,
  Textarea,
  Skeleton,
  useToast,
  Reveal,
} from '../components/ui';
import { useAuth } from '../context/AuthContext';
import {
  LISTING_CATEGORIES,
  LISTING_CONDITIONS,
  listingService,
} from '../services/listingService';
import {
  REQUEST_STATUS_META,
  requestService,
} from '../services/requestService';
import { reportService } from '../services/reportService';
import './DashboardPages.css';
import './SeekerPage.css';

const CATEGORY_ICONS = {
  Wood: Trees,
  Metal: Wrench,
  Plastic: Layers,
  'Paper and Cardboard': FileText,
  'Fabric and Textile': Shirt,
  Glass: Sparkles,
  Electronics: Cpu,
  'Construction Materials': HardHat,
  Other: Box,
};

const CONDITION_LABELS = Object.fromEntries(
  LISTING_CONDITIONS.map((c) => [c.value, c.label])
);

const SEEKER_TABS = [
  { id: 'browse', label: 'Browse Marketplace', icon: Search },
  { id: 'requests', label: 'My Requests', icon: ClipboardList },
  { id: 'completed', label: 'Completed Exchanges', icon: PackageCheck },
];

export function SeekerPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('browse');

  // Marketplace state
  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 1,
  });

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [condition, setCondition] = useState('all');
  const [location, setLocation] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(true);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Details & request modal state
  const [selectedListing, setSelectedListing] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [requestQty, setRequestQty] = useState('');
  const [requestMsg, setRequestMsg] = useState('');
  const [requestSubmitting, setRequestSubmitting] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [requestSuccess, setRequestSuccess] = useState('');

  // Sent requests state
  const [sentRequests, setSentRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [requestsError, setRequestsError] = useState('');
  const [cancellingRequest, setCancellingRequest] = useState(null);
  const [cancelBusy, setCancelBusy] = useState(false);
  const [actionBanner, setActionBanner] = useState('');

  // Report modal state
  const [reportTarget, setReportTarget] = useState(null); // { targetType: 'listing'|'user', targetId, label }
  const [reportReason, setReportReason] = useState('');
  const [reportDesc, setReportDesc] = useState('');
  const [reportBusy, setReportBusy] = useState(false);
  const [reportError, setReportError] = useState('');
  const [reportSuccess, setReportSuccess] = useState('');

  useEffect(() => {
    let active = true;
    const params = { category, condition, sort, page, limit: 9 };
    if (search.trim()) params.search = search.trim();
    if (location.trim()) params.location = location.trim();
    if (minPrice !== '') params.minPrice = minPrice;
    if (maxPrice !== '') params.maxPrice = maxPrice;

    listingService
      .getListings(params)
      .then((data) => {
        if (!active) return;
        setListings(data.listings || []);
        if (data.pagination) setPagination(data.pagination);
        setErrorMsg('');
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err.response?.data?.message ||
            'Unable to load available surplus materials.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, condition, location, minPrice, maxPrice, sort, page]);

  const loadSentRequests = useCallback(async () => {
    setRequestsLoading(true);
    setRequestsError('');
    try {
      const data = await requestService.getSentRequests();
      setSentRequests(data.requests || []);
    } catch (err) {
      setRequestsError(
        err.response?.data?.message || 'Unable to load your material requests.'
      );
    } finally {
      setRequestsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    requestService
      .getSentRequests()
      .then((data) => {
        if (!active) return;
        setSentRequests(data.requests || []);
      })
      .catch(() => {
        // Handled when user opens My Requests
      });
    return () => {
      active = false;
    };
  }, []);

  const handleOpenDetails = async (item) => {
    setRequestError('');
    setRequestSuccess('');
    setRequestQty('');
    setRequestMsg('');
    setSelectedListing(item);
    setDetailLoading(true);
    try {
      const data = await listingService.getListingById(item._id);
      if (data?.listing) {
        setSelectedListing(data.listing);
      }
    } catch {
      // Keep summary item if detail fetch fails
    } finally {
      setDetailLoading(false);
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    if (!selectedListing) return;

    setRequestError('');
    setRequestSuccess('');

    const qty = Number(requestQty);
    if (!Number.isFinite(qty) || qty <= 0) {
      setRequestError('Please enter a positive quantity to request.');
      return;
    }
    if (qty > selectedListing.availableQuantity) {
      setRequestError(
        `Requested quantity cannot exceed ${selectedListing.availableQuantity} ${selectedListing.unit}.`
      );
      return;
    }

    setRequestSubmitting(true);
    try {
      await requestService.createRequest({
        listingId: selectedListing._id,
        requestedQuantity: qty,
        message: requestMsg.trim(),
      });
      setRequestSuccess(
        'Request submitted! The provider will review your request shortly.'
      );
      setRequestQty('');
      setRequestMsg('');
      await loadSentRequests();
      showToast('Material request submitted.', 'success');
    } catch (err) {
      setRequestError(
        err.response?.data?.message || 'Unable to submit material request.'
      );
    } finally {
      setRequestSubmitting(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancellingRequest?._id) return;
    setCancelBusy(true);
    setActionBanner('');
    try {
      await requestService.cancelRequest(cancellingRequest._id);
      setCancellingRequest(null);
      setActionBanner('Material request cancelled.');
      await loadSentRequests();
      showToast('Material request cancelled.', 'success');
    } catch (err) {
      setRequestsError(
        err.response?.data?.message || 'Unable to cancel request.'
      );
      setCancellingRequest(null);
    } finally {
      setCancelBusy(false);
    }
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!reportTarget) return;
    setReportError('');
    setReportSuccess('');
    if (!reportReason.trim() || reportReason.trim().length < 3) {
      setReportError('Please provide a reason (at least 3 characters).');
      return;
    }
    setReportBusy(true);
    try {
      await reportService.createReport({
        targetType: reportTarget.targetType,
        targetId: reportTarget.targetId,
        reason: reportReason.trim(),
        description: reportDesc.trim(),
      });
      setReportSuccess('Report submitted for administrator review.');
      setReportReason('');
      setReportDesc('');
      showToast('Report submitted for review.', 'success');
    } catch (err) {
      setReportError(
        err.response?.data?.message || 'Unable to submit report.'
      );
    } finally {
      setReportBusy(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setCondition('all');
    setLocation('');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
    setPage(1);
  };

  const formatPrice = (price) => {
    const num = Number(price) || 0;
    return num === 0 ? 'Free' : `$${num.toFixed(2)}`;
  };

  const hasActiveFilters =
    search.trim() !== '' ||
    category !== 'all' ||
    condition !== 'all' ||
    location.trim() !== '' ||
    minPrice !== '' ||
    maxPrice !== '';

  const isOwnListing =
    selectedListing &&
    user &&
    String(selectedListing.provider?._id || selectedListing.provider) ===
      String(user.id || user._id);

  const activeRequestsList = sentRequests.filter(
    (r) => r.status !== 'completed'
  );
  const completedExchangesList = sentRequests.filter(
    (r) => r.status === 'completed'
  );

  return (
    <>
      <section className="rr-page-banner">
        <div>
          <Badge variant="emerald">Seeker Marketplace</Badge>
          <h2 className="rr-page-banner__title">
            Discover &amp; Request Surplus Materials
          </h2>
          <p className="rr-page-banner__desc">
            Browse available surplus materials, submit pickup requests, and
            track approvals and completed exchanges.
          </p>
        </div>
      </section>

      <div className="rr-provider-tabs" role="tablist" aria-label="Seeker sections">
        {SEEKER_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`rr-provider-tab ${isActive ? 'rr-provider-tab--active' : ''}`}
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id !== 'browse') loadSentRequests();
              }}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: BROWSE MARKETPLACE */}
      {activeTab === 'browse' && (
        <>
          <div
            className="rr-category-strip"
            role="tablist"
            aria-label="Material categories"
          >
            <button
              type="button"
              role="tab"
              aria-selected={category === 'all'}
              className={`rr-cat-chip ${category === 'all' ? 'rr-cat-chip--active' : ''}`}
              onClick={() => {
                setCategory('all');
                setPage(1);
              }}
            >
              <Recycle size={15} />
              <span>All Materials</span>
            </button>

            {LISTING_CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat] || Box;
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`rr-cat-chip ${active ? 'rr-cat-chip--active' : ''}`}
                  onClick={() => {
                    setCategory(cat);
                    setPage(1);
                  }}
                >
                  <Icon size={15} />
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>

          <section
            className="rr-seeker-filters"
            aria-label="Search and filter materials"
          >
            <div className="rr-seeker-filters__top">
              <Input
                label="Search surplus materials"
                placeholder="Search by title, material type, description, or location..."
                leftIcon={<Search size={16} />}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />

              <Select
                label="Sort by"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="qty_desc">Highest Available Qty</option>
              </Select>

              <Button
                variant="outline"
                leftIcon={<SlidersHorizontal size={15} />}
                onClick={() => setShowFilters((prev) => !prev)}
              >
                {showFilters ? 'Hide Filters' : 'More Filters'}
              </Button>
            </div>

            {showFilters && (
              <div className="rr-seeker-filters__panel">
                <Select
                  label="Condition"
                  value={condition}
                  onChange={(e) => {
                    setCondition(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="all">Any condition</option>
                  {LISTING_CONDITIONS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </Select>

                <Input
                  label="Location"
                  placeholder="City or workshop..."
                  leftIcon={<MapPin size={15} />}
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    setPage(1);
                  }}
                />

                <Input
                  label="Min Price ($)"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0"
                  value={minPrice}
                  onChange={(e) => {
                    setMinPrice(e.target.value);
                    setPage(1);
                  }}
                />

                <Input
                  label="Max Price ($)"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Any"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(e.target.value);
                    setPage(1);
                  }}
                />

                <Button
                  variant="ghost"
                  onClick={resetFilters}
                  disabled={!hasActiveFilters}
                >
                  Reset Filters
                </Button>
              </div>
            )}
          </section>

          {errorMsg && (
            <div className="rr-auth-alert rr-auth-alert--error" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          {loading ? (
            <Card padding="lg" aria-label="Loading marketplace">
              <div className="rr-seeker-skeleton-grid">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <div key={item} className="rr-seeker-skeleton-card">
                    <Skeleton height={150} />
                    <Skeleton height={20} width="72%" />
                    <Skeleton height={14} width="92%" />
                    <Skeleton height={14} width="58%" />
                  </div>
                ))}
              </div>
            </Card>
          ) : listings.length === 0 ? (
            <Card padding="lg" style={{ textAlign: 'center' }}>
              <Package size={32} color="var(--color-primary-700)" />
              <h3 style={{ marginTop: 12, fontSize: 18, fontWeight: 700 }}>
                {hasActiveFilters
                  ? 'No surplus materials match your filters'
                  : 'No active surplus listings yet'}
              </h3>
              <p
                style={{
                  marginTop: 8,
                  color: 'var(--color-text-secondary)',
                  fontSize: 14.5,
                  maxWidth: 480,
                  marginInline: 'auto',
                }}
              >
                {hasActiveFilters
                  ? 'Try clearing or broadening your search terms, price range, or category.'
                  : 'When providers publish surplus materials with available stock, they will appear here automatically.'}
              </p>
              {hasActiveFilters && (
                <div style={{ marginTop: 18 }}>
                  <Button variant="outline" onClick={resetFilters}>
                    Clear All Filters
                  </Button>
                </div>
              )}
            </Card>
          ) : (
            <>
              <section
                className="rr-material-grid"
                aria-label="Available surplus materials"
              >
                {listings.map((item, index) => {
                  const CatIcon = CATEGORY_ICONS[item.category] || Box;
                  const providerLabel =
                    item.provider?.organizationName ||
                    item.provider?.name ||
                    'Registered Provider';

                  return (
                    <Reveal key={item._id} delay={(index % 9) * 45}>
                    <Card hoverable className="rr-material-card">
                      <div className="rr-material-card__media">
                        {item.imageUrls?.[0] ? (
                          <img
                            src={item.imageUrls[0]}
                            alt={item.title}
                            className="rr-material-card__img"
                            loading="lazy"
                            onError={(event) => {
                              event.currentTarget.style.display = 'none';
                              event.currentTarget.nextElementSibling?.removeAttribute('hidden');
                            }}
                          />
                        ) : null}
                        {item.imageUrls?.[0] ? (
                          <div className="rr-material-card__placeholder" hidden>
                            <CatIcon size={34} strokeWidth={1.7} />
                            <span>{item.category}</span>
                          </div>
                        ) : (
                          <div className="rr-material-card__placeholder">
                            <CatIcon size={34} strokeWidth={1.7} />
                            <span>{item.category}</span>
                          </div>
                        )}
                        <span className="rr-material-card__price-tag">
                          {formatPrice(item.price)}
                        </span>
                      </div>

                      <div className="rr-material-card__body">
                        <div className="rr-material-card__meta-top">
                          <Badge variant="emerald">{item.category}</Badge>
                          <span className="rr-material-card__condition">
                            {CONDITION_LABELS[item.condition] || item.condition}
                          </span>
                        </div>

                        <h3 className="rr-material-card__title">{item.title}</h3>
                        <p className="rr-material-card__desc">{item.description}</p>

                        <div className="rr-material-card__details">
                          <div className="rr-material-card__row">
                            <Boxes size={15} color="var(--color-primary-700)" />
                            <span>
                              <strong>
                                {item.availableQuantity} {item.unit}
                              </strong>{' '}
                              available
                            </span>
                          </div>
                          <div className="rr-material-card__row">
                            <MapPin size={15} color="var(--color-text-muted)" />
                            <span>{item.location}</span>
                          </div>
                          <div className="rr-material-card__row">
                            <User size={15} color="var(--color-text-muted)" />
                            <span>{providerLabel}</span>
                          </div>
                        </div>

                        <div className="rr-material-card__cta">
                          <Button
                            variant="secondary"
                            fullWidth
                            onClick={() => handleOpenDetails(item)}
                          >
                            View Details
                          </Button>
                        </div>
                      </div>
                    </Card>
                    </Reveal>
                  );
                })}
              </section>

              <div className="rr-pagination">
                <span>
                  Page {pagination.page} of {pagination.totalPages} (
                  {pagination.total} available listings)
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

      {/* TAB 2: MY REQUESTS */}
      {activeTab === 'requests' && (
        <>
          {actionBanner && (
            <div className="rr-auth-alert rr-auth-alert--success" role="status">
              <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{actionBanner}</span>
            </div>
          )}

          {requestsError && (
            <div className="rr-auth-alert rr-auth-alert--error" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{requestsError}</span>
            </div>
          )}

          {requestsLoading ? (
            <Card padding="lg" aria-label="Loading your requests">
              <div className="rr-skeleton-stack">
                <Skeleton height={20} width="34%" />
                <Skeleton height={58} />
                <Skeleton height={58} />
              </div>
            </Card>
          ) : activeRequestsList.length === 0 ? (
            <Card padding="lg" style={{ textAlign: 'center' }}>
              <ClipboardList size={30} color="var(--color-primary-700)" />
              <h3 style={{ marginTop: 12, fontSize: 18, fontWeight: 700 }}>
                No material requests yet
              </h3>
              <p
                style={{
                  marginTop: 8,
                  color: 'var(--color-text-secondary)',
                  fontSize: 14.5,
                }}
              >
                Browse the marketplace and request surplus materials for your
                projects.
              </p>
              <div style={{ marginTop: 16 }}>
                <Button
                  variant="primary"
                  onClick={() => setActiveTab('browse')}
                >
                  Browse Materials
                </Button>
              </div>
            </Card>
          ) : (
            <div className="rr-table-wrap">
              <table className="rr-table">
                <thead>
                  <tr>
                    <th>Material</th>
                    <th>Provider</th>
                    <th>Requested Qty</th>
                    <th>Status</th>
                    <th>Message</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {activeRequestsList.map((reqItem) => {
                    const statusMeta =
                      REQUEST_STATUS_META[reqItem.status] ||
                      REQUEST_STATUS_META.pending;
                    const canCancel =
                      reqItem.status === 'pending' ||
                      reqItem.status === 'accepted';
                    return (
                      <tr key={reqItem._id}>
                        <td>
                          <div className="rr-listing-title">
                            {reqItem.listing?.title || 'Listing'}
                          </div>
                          <div className="rr-listing-sub">
                            {reqItem.listing?.location || '—'}
                          </div>
                        </td>
                        <td>
                          <div>{reqItem.provider?.name || 'Provider'}</div>
                          {reqItem.provider?.organizationName && (
                            <div className="rr-listing-sub">
                              {reqItem.provider.organizationName}
                            </div>
                          )}
                        </td>
                        <td>
                          <strong>
                            {reqItem.requestedQuantity} {reqItem.unit}
                          </strong>
                        </td>
                        <td>
                          <Badge variant={statusMeta.variant}>
                            {statusMeta.label}
                          </Badge>
                        </td>
                        <td style={{ maxWidth: 220 }}>
                          <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
                            {reqItem.message || '—'}
                          </span>
                        </td>
                        <td>
                          {canCancel ? (
                            <Button
                              variant="outline"
                              size="sm"
                              leftIcon={<XCircle size={14} />}
                              onClick={() => setCancellingRequest(reqItem)}
                            >
                              Cancel
                            </Button>
                          ) : (
                            <span style={{ fontSize: 12.5, color: 'var(--color-text-muted)' }}>
                              No actions
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* TAB 3: COMPLETED EXCHANGES */}
      {activeTab === 'completed' && (
        <>
          {requestsLoading ? (
            <Card padding="lg" aria-label="Loading completed exchanges">
              <div className="rr-skeleton-stack">
                <Skeleton height={20} width="34%" />
                <Skeleton height={58} />
              </div>
            </Card>
          ) : completedExchangesList.length === 0 ? (
            <Card padding="lg" style={{ textAlign: 'center' }}>
              <PackageCheck size={30} color="var(--color-primary-700)" />
              <h3 style={{ marginTop: 12, fontSize: 18, fontWeight: 700 }}>
                No completed exchanges yet
              </h3>
              <p
                style={{
                  marginTop: 8,
                  color: 'var(--color-text-secondary)',
                  fontSize: 14.5,
                }}
              >
                Once a provider marks your accepted material pickup as
                completed, it will appear here.
              </p>
            </Card>
          ) : (
            <div className="rr-table-wrap">
              <table className="rr-table">
                <thead>
                  <tr>
                    <th>Material</th>
                    <th>Provider</th>
                    <th>Quantity Collected</th>
                    <th>Status</th>
                    <th>Completed On</th>
                  </tr>
                </thead>
                <tbody>
                  {completedExchangesList.map((ex) => (
                    <tr key={ex._id}>
                      <td>
                        <div className="rr-listing-title">
                          {ex.listing?.title || 'Material'}
                        </div>
                        <div className="rr-listing-sub">
                          {ex.listing?.category}
                        </div>
                      </td>
                      <td>
                        <div>{ex.provider?.name}</div>
                        {ex.provider?.organizationName && (
                          <div className="rr-listing-sub">
                            {ex.provider.organizationName}
                          </div>
                        )}
                      </td>
                      <td>
                        <strong>
                          {ex.requestedQuantity} {ex.unit}
                        </strong>
                      </td>
                      <td>
                        <Badge variant="emerald">Completed</Badge>
                      </td>
                      <td>{new Date(ex.updatedAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* Material Details & Request Modal */}
      <Modal
        isOpen={Boolean(selectedListing)}
        onClose={() => setSelectedListing(null)}
        title={selectedListing?.title || 'Material Details'}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', gap: 8, flexWrap: 'wrap' }}>
            {selectedListing && !isOwnListing ? (
              <div style={{ display: 'flex', gap: 8 }}>
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<Flag size={14} />}
                  onClick={() => {
                    setReportError('');
                    setReportSuccess('');
                    setReportTarget({
                      targetType: 'listing',
                      targetId: selectedListing._id,
                      label: selectedListing.title,
                    });
                  }}
                >
                  Report Listing
                </Button>
                {selectedListing.provider?._id && (
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Flag size={14} />}
                    onClick={() => {
                      setReportError('');
                      setReportSuccess('');
                      setReportTarget({
                        targetType: 'user',
                        targetId: selectedListing.provider._id,
                        label: selectedListing.provider.name,
                      });
                    }}
                  >
                    Report Provider
                  </Button>
                )}
              </div>
            ) : <span />}
            <Button variant="outline" onClick={() => setSelectedListing(null)}>
              Close
            </Button>
          </div>
        }
      >
        {selectedListing && (
          <div>
            {detailLoading && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 12,
                  fontSize: 13,
                  color: 'var(--color-text-muted)',
                }}
              >
                <Loader2 size={14} className="rr-spin" />
                <span>Refreshing latest availability...</span>
              </div>
            )}

            <div className="rr-detail-hero">
              {selectedListing.imageUrls?.[0] ? (
                <img
                  src={selectedListing.imageUrls[0]}
                  alt={selectedListing.title}
                />
              ) : (
                <div className="rr-material-card__placeholder">
                  <Package size={40} />
                  <span>{selectedListing.category}</span>
                </div>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                flexWrap: 'wrap',
                marginBottom: 12,
              }}
            >
              <Badge variant="emerald">{selectedListing.category}</Badge>
              <Badge variant="neutral">
                {CONDITION_LABELS[selectedListing.condition] ||
                  selectedListing.condition}
              </Badge>
              <Badge variant="sky">{formatPrice(selectedListing.price)}</Badge>
            </div>

            <p
              style={{
                fontSize: 14.5,
                color: 'var(--color-text-secondary)',
                lineHeight: 1.65,
              }}
            >
              {selectedListing.description}
            </p>

            <div className="rr-detail-specs">
              <div className="rr-detail-spec">
                <div className="rr-detail-spec__label">Available Quantity</div>
                <div className="rr-detail-spec__val">
                  {selectedListing.availableQuantity} {selectedListing.unit} (of{' '}
                  {selectedListing.quantity} {selectedListing.unit})
                </div>
              </div>
              <div className="rr-detail-spec">
                <div className="rr-detail-spec__label">Material Type</div>
                <div className="rr-detail-spec__val">
                  {selectedListing.materialType || 'Not specified'}
                </div>
              </div>
              <div className="rr-detail-spec">
                <div className="rr-detail-spec__label">Pickup Location</div>
                <div className="rr-detail-spec__val">
                  {selectedListing.location}
                </div>
              </div>
              <div className="rr-detail-spec">
                <div className="rr-detail-spec__label">Provider</div>
                <div className="rr-detail-spec__val">
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Building2 size={14} color="var(--color-primary-700)" />
                    {selectedListing.provider?.organizationName
                      ? `${selectedListing.provider.name} (${selectedListing.provider.organizationName})`
                      : selectedListing.provider?.name || 'Registered Provider'}
                  </span>
                </div>
              </div>
            </div>

            {isOwnListing ? (
              <div className="rr-auth-alert rr-auth-alert--error">
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  This is your own listing. You cannot submit a material request
                  for your own surplus.
                </span>
              </div>
            ) : (
              <form
                onSubmit={handleSubmitRequest}
                style={{
                  marginTop: 18,
                  paddingTop: 18,
                  borderTop: '1px solid var(--color-border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <h4 style={{ fontSize: 15, fontWeight: 700 }}>
                  Request This Material
                </h4>

                <Input
                  label={`Requested Quantity (${selectedListing.unit})`}
                  type="number"
                  min="0.01"
                  max={selectedListing.availableQuantity}
                  step="any"
                  placeholder={`Max ${selectedListing.availableQuantity} ${selectedListing.unit}`}
                  value={requestQty}
                  onChange={(e) => setRequestQty(e.target.value)}
                  required
                />

                <Textarea
                  label="Message to Provider (optional)"
                  placeholder="Share how you plan to reuse this material or preferred pickup timing..."
                  value={requestMsg}
                  onChange={(e) => setRequestMsg(e.target.value)}
                />

                {requestError && (
                  <div className="rr-auth-alert rr-auth-alert--error" role="alert">
                    <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{requestError}</span>
                  </div>
                )}

                {requestSuccess && (
                  <div className="rr-auth-alert rr-auth-alert--success" role="status">
                    <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{requestSuccess}</span>
                  </div>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  disabled={requestSubmitting}
                  leftIcon={
                    requestSubmitting ? (
                      <Loader2 size={15} className="rr-spin" />
                    ) : (
                      <Send size={15} />
                    )
                  }
                >
                  {requestSubmitting ? 'Submitting Request...' : 'Request Material'}
                </Button>
              </form>
            )}
          </div>
        )}
      </Modal>

      {/* Cancel Request Confirmation Modal */}
      <Modal
        isOpen={Boolean(cancellingRequest)}
        onClose={() => !cancelBusy && setCancellingRequest(null)}
        title="Cancel Material Request"
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setCancellingRequest(null)}
              disabled={cancelBusy}
            >
              Keep Request
            </Button>
            <Button
              variant="danger"
              onClick={handleConfirmCancel}
              disabled={cancelBusy}
              leftIcon={cancelBusy ? <Loader2 size={15} className="rr-spin" /> : null}
            >
              {cancelBusy ? 'Cancelling...' : 'Yes, Cancel Request'}
            </Button>
          </>
        }
      >
        <p style={{ fontSize: 14.5, color: 'var(--color-text-secondary)' }}>
          Are you sure you want to cancel your request for{' '}
          <strong style={{ color: 'var(--color-text)' }}>
            {cancellingRequest?.requestedQuantity} {cancellingRequest?.unit}
          </strong>{' '}
          of{' '}
          <strong style={{ color: 'var(--color-text)' }}>
            {cancellingRequest?.listing?.title}
          </strong>
          ?
          {cancellingRequest?.status === 'accepted'
            ? ' Because this request was already accepted, cancelling will restore the reserved stock to the listing.'
            : ''}
        </p>
      </Modal>

      {/* Report Listing / User Modal */}
      <Modal
        isOpen={Boolean(reportTarget)}
        onClose={() => !reportBusy && setReportTarget(null)}
        title={
          reportTarget?.targetType === 'user'
            ? `Report Provider: ${reportTarget.label}`
            : `Report Listing: ${reportTarget?.label || ''}`
        }
        size="sm"
      >
        {reportTarget && (
          <form onSubmit={handleSubmitReport} className="rr-listing-form">
            <Input
              label="Reason"
              placeholder="e.g., Misleading quantity, unsafe material, spam..."
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              required
            />
            <Textarea
              label="Additional Details (optional)"
              placeholder="Provide any context for administrators..."
              value={reportDesc}
              onChange={(e) => setReportDesc(e.target.value)}
            />
            {reportError && (
              <div className="rr-auth-alert rr-auth-alert--error" role="alert">
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{reportError}</span>
              </div>
            )}
            {reportSuccess && (
              <div className="rr-auth-alert rr-auth-alert--success" role="status">
                <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{reportSuccess}</span>
              </div>
            )}
            <div className="rr-listing-form__actions">
              <Button
                variant="outline"
                onClick={() => setReportTarget(null)}
                disabled={reportBusy}
              >
                Close
              </Button>
              <Button
                type="submit"
                variant="danger"
                disabled={reportBusy}
                leftIcon={reportBusy ? <Loader2 size={15} className="rr-spin" /> : <Flag size={15} />}
              >
                {reportBusy ? 'Submitting...' : 'Submit Report'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
