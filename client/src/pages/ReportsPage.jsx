import { useEffect, useState } from 'react';
import { AlertCircle, Flag, Loader2 } from 'lucide-react';
import { Badge, Card } from '../components/ui';
import { reportService } from '../services/reportService';
import './DashboardPages.css';
import './ProviderPage.css';

export function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    reportService
      .getMyReports()
      .then((data) => {
        if (!active) return;
        setReports(data.reports || []);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err.response?.data?.message || 'Unable to load your submitted reports.'
        );
      })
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
          <Badge variant="emerald">Trust &amp; Safety</Badge>
          <h2 className="rr-page-banner__title">My Submitted Reports</h2>
          <p className="rr-page-banner__desc">
            Track the moderation status of listing or user reports you have
            submitted to ReRoute administrators.
          </p>
        </div>
      </section>

      {errorMsg && (
        <div className="rr-auth-alert rr-auth-alert--error" role="alert">
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{errorMsg}</span>
        </div>
      )}

      {loading ? (
        <Card padding="lg" style={{ textAlign: 'center' }}>
          <Loader2 size={24} className="rr-spin" color="var(--color-primary-700)" />
          <p style={{ marginTop: 10, color: 'var(--color-text-secondary)' }}>
            Loading your reports...
          </p>
        </Card>
      ) : reports.length === 0 ? (
        <Card padding="lg" style={{ textAlign: 'center' }}>
          <Flag size={30} color="var(--color-primary-700)" />
          <h3 style={{ marginTop: 12, fontSize: 18, fontWeight: 700 }}>
            No reports submitted
          </h3>
          <p style={{ marginTop: 8, color: 'var(--color-text-secondary)', fontSize: 14.5 }}>
            If you spot an inaccurate or unsafe listing, you can report it from
            its Material Details modal in the Seeker Marketplace.
          </p>
        </Card>
      ) : (
        <div className="rr-table-wrap">
          <table className="rr-table">
            <thead>
              <tr>
                <th>Target</th>
                <th>Type</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Admin Notes</th>
                <th>Submitted</th>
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
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>{rep.targetType}</td>
                  <td>
                    <div>{rep.reason}</div>
                    {rep.details && (
                      <div className="rr-listing-sub">{rep.details}</div>
                    )}
                  </td>
                  <td>
                    <Badge
                      variant={
                        rep.status === 'resolved'
                          ? 'emerald'
                          : rep.status === 'open' || rep.status === 'pending'
                            ? 'amber'
                            : 'neutral'
                      }
                    >
                      {rep.status}
                    </Badge>
                  </td>
                  <td>{rep.adminNotes || '—'}</td>
                  <td>{new Date(rep.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
