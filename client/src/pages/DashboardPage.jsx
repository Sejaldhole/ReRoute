import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  ClipboardList,
  PackagePlus,
  Search,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
  AnimatedCounter,
  Reveal,
} from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { activityService } from '../services/activityService';
import { listingService } from '../services/listingService';
import { requestService } from '../services/requestService';
import './DashboardPages.css';

export function DashboardPage() {
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [myListingsCount, setMyListingsCount] = useState(null);
  const [sentRequestsCount, setSentRequestsCount] = useState(null);
  const [availableQuantity, setAvailableQuantity] = useState(null);
  const [loading, setLoading] = useState(true);
  const activityStatusCounts = activities.reduce((counts, activity) => {
    const status = activity.status || 'unknown';
    counts[status] = (counts[status] || 0) + 1;
    return counts;
  }, {});
  const maxActivityStatusCount = Math.max(
    1,
    ...Object.values(activityStatusCounts)
  );

  useEffect(() => {
    let active = true;
    Promise.all([
      activityService.getMyActivity(),
      listingService.getMyListings({ page: 1, limit: 1 }),
      requestService.getSentRequests(),
    ])
      .then(([actData, listData, reqData]) => {
        if (!active) return;
        setActivities(actData.activities || []);
        setMyListingsCount(listData.summary?.totalListings ?? 0);
        setSentRequestsCount((reqData.requests || []).length);
        setAvailableQuantity(
          listData.summary?.availableMaterialQuantity ?? 0
        );
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <section className="rr-page-banner">
        <div>
          <Badge variant="emerald">
            Authenticated · {user?.accountType === 'admin' ? 'Admin' : 'Member'}
          </Badge>
          <h2 className="rr-page-banner__title">
            Welcome, {user?.name || 'Member'}
          </h2>
          <p className="rr-page-banner__desc">
            {user?.organizationName ? `${user.organizationName} — ` : ''}
            Your account includes both Provider and Seeker capabilities.
          </p>
        </div>

        <div className="rr-page-banner__actions">
          <Button
            variant="primary"
            to="/app/provider"
            leftIcon={<PackagePlus size={16} />}
          >
            Provider Hub
          </Button>
          <Button
            variant="outline"
            to="/app/seeker"
            leftIcon={<Search size={16} />}
          >
            Seeker Hub
          </Button>
        </div>
      </section>

      <section className="rr-overview-grid" aria-label="Workspace overview">
        <Card padding="md">
          {loading ? (
            <Skeleton height={88} />
          ) : (
            <div className="rr-overview-stat">
              <span className="rr-overview-stat__icon"><PackagePlus size={18} /></span>
              <div>
                <span className="rr-overview-stat__value">
                  <AnimatedCounter value={myListingsCount ?? 0} />
                </span>
                <span className="rr-overview-stat__label">Your listings</span>
              </div>
            </div>
          )}
        </Card>
        <Card padding="md">
          {loading ? (
            <Skeleton height={88} />
          ) : (
            <div className="rr-overview-stat">
              <span className="rr-overview-stat__icon"><ClipboardList size={18} /></span>
              <div>
                <span className="rr-overview-stat__value">
                  <AnimatedCounter value={sentRequestsCount ?? 0} />
                </span>
                <span className="rr-overview-stat__label">Submitted requests</span>
              </div>
            </div>
          )}
        </Card>
        <Card padding="md">
          {loading ? (
            <Skeleton height={88} />
          ) : (
            <div className="rr-overview-stat">
              <span className="rr-overview-stat__icon"><Search size={18} /></span>
              <div>
                <span className="rr-overview-stat__value">
                  <AnimatedCounter value={availableQuantity ?? 0} />
                </span>
                <span className="rr-overview-stat__label">Available material units</span>
              </div>
            </div>
          )}
        </Card>
      </section>

      {!loading && activities.length > 0 && (
        <Reveal>
          <Card padding="lg">
            <CardHeader>
              <div>
                <CardTitle>Activity Status Snapshot</CardTitle>
                <CardDescription>
                  Distribution of your current activity states from real MongoDB records.
                </CardDescription>
              </div>
            </CardHeader>
            <div className="rr-mini-chart">
              {Object.entries(activityStatusCounts).map(([status, count]) => (
                <div className="rr-mini-chart__row" key={status}>
                  <div className="rr-mini-chart__top">
                    <span>{status}</span>
                    <strong>{count}</strong>
                  </div>
                  <div className="rr-mini-chart__track">
                    <span
                      className="rr-mini-chart__fill"
                      style={{
                        width: `${Math.round((count / maxActivityStatusCount) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Reveal>
      )}

      <section className="rr-grid-2">
        <Card hoverable>
          <CardHeader>
            <div>
              <CardTitle>Provide Surplus Materials</CardTitle>
              <CardDescription>
                {myListingsCount !== null
                  ? `You currently have ${myListingsCount} surplus listing(s).`
                  : 'List offcuts, unused stock, or reusable packaging for local creators.'}
              </CardDescription>
            </div>
            <Badge variant="emerald">Provider</Badge>
          </CardHeader>
          <Button
            variant="secondary"
            size="sm"
            to="/app/provider"
            rightIcon={<ArrowRight size={14} />}
          >
            Open Provider Hub
          </Button>
        </Card>

        <Card hoverable>
          <CardHeader>
            <div>
              <CardTitle>Seek Materials for Reuse</CardTitle>
              <CardDescription>
                {sentRequestsCount !== null
                  ? `You have submitted ${sentRequestsCount} material request(s).`
                  : 'Browse available surplus listings and submit pickup requests.'}
              </CardDescription>
            </div>
            <Badge variant="emerald">Seeker</Badge>
          </CardHeader>
          <Button
            variant="secondary"
            size="sm"
            to="/app/seeker"
            rightIcon={<ArrowRight size={14} />}
          >
            Open Seeker Hub
          </Button>
        </Card>
      </section>

      <Card padding="lg">
        <CardHeader>
          <div>
            <CardTitle>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Activity size={18} color="var(--color-primary-700)" />
                Recent Activity
              </span>
            </CardTitle>
            <CardDescription>
              Your latest listings, submitted requests, approvals, and completed
              exchanges from MongoDB.
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            to="/app/reports"
            leftIcon={<ClipboardList size={15} />}
          >
            My Reports
          </Button>
        </CardHeader>

        {loading ? (
          <div className="rr-skeleton-stack" aria-label="Loading recent activity">
            <Skeleton height={54} />
            <Skeleton height={54} />
            <Skeleton height={54} />
          </div>
        ) : activities.length === 0 ? (
          <div className="rr-empty-box">
            No activity recorded yet. Create a surplus listing in the Provider
            Hub or request materials in the Seeker Marketplace to get started.
          </div>
        ) : (
          <div className="rr-activity-timeline">
            {activities.map((act, index) => (
              <Reveal key={act.id} delay={index * 55}>
                <div className="rr-activity-timeline__item">
                  <span className="rr-activity-timeline__dot" />
                  <div className="rr-activity-timeline__content">
                    <div className="rr-activity-timeline__title">{act.title}</div>
                    <div className="rr-activity-timeline__meta">
                      {act.subtitle} · {new Date(act.timestamp).toLocaleString()}
                    </div>
                  </div>
                  <Badge variant={act.status === 'completed' || act.status === 'active' ? 'emerald' : 'neutral'}>
                    {act.status}
                  </Badge>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
