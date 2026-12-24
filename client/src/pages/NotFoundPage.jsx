import { ArrowLeft } from 'lucide-react';
import { Button, Card } from '../components/ui';

export function NotFoundPage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        backgroundColor: 'var(--color-bg)',
      }}
    >
      <Card padding="lg" style={{ maxWidth: 460, textAlign: 'center' }}>
        <p
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: 'var(--color-primary-700)',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          }}
        >
          404 · Page Not Found
        </p>
        <h1 style={{ marginTop: 8, fontSize: 26, fontWeight: 800 }}>
          We couldn&apos;t find that route
        </h1>
        <p
          style={{
            marginTop: 10,
            fontSize: 14.5,
            color: 'var(--color-text-secondary)',
          }}
        >
          The page you requested does not exist in the ReRoute application
          shell.
        </p>
        <div
          style={{
            marginTop: 22,
            display: 'flex',
            justifyContent: 'center',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <Button variant="primary" to="/" leftIcon={<ArrowLeft size={16} />}>
            Back to Home
          </Button>
          <Button variant="outline" to="/app">
            Open Dashboard
          </Button>
        </div>
      </Card>
    </div>
  );
}
