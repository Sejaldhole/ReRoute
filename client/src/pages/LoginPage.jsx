import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react';
import { Badge, Button, Card, Input } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errors = {};
    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Password is required.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    setSuccessMsg('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const data = await login({ email: email.trim(), password });
      setSuccessMsg('Signed in! Redirecting...');
      const isAdmin = data?.user?.accountType === 'admin';
      const fromPath = location.state?.from?.pathname;
      const target = isAdmin
        ? '/admin'
        : fromPath && !fromPath.startsWith('/admin')
          ? fromPath
          : '/app';
      navigate(target, { replace: true });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Unable to sign in. Please check your credentials and try again.';
      setApiError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card padding="lg" className="rr-auth-card">
      <div className="rr-auth-card__head">
        <Badge variant="emerald">Welcome Back</Badge>
        <h1 className="rr-auth-card__title">Sign in to ReRoute</h1>
        <p className="rr-auth-card__subtitle">
          Access your unified Provider and Seeker workspace.
        </p>
      </div>

      <form className="rr-auth-form" onSubmit={handleSubmit} noValidate>
        <Input
          label="Email address"
          type="email"
          placeholder="you@workshop.org"
          leftIcon={<Mail size={16} />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
          autoComplete="email"
          required
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Enter your password"
          leftIcon={<Lock size={16} />}
          rightElement={
            <button
              type="button"
              className="rr-eye-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          }
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
          autoComplete="current-password"
          required
        />

        {apiError && (
          <div className="rr-auth-alert rr-auth-alert--error" role="alert">
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{apiError}</span>
          </div>
        )}

        {successMsg && (
          <div className="rr-auth-alert rr-auth-alert--success" role="status">
            <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{successMsg}</span>
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={submitting}
          rightIcon={
            submitting ? (
              <Loader2 size={16} className="rr-spin" />
            ) : (
              <ArrowRight size={16} />
            )
          }
        >
          {submitting ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>

      <div className="rr-auth-footer">
        New to ReRoute? <Link to="/register">Create an account</Link>
      </div>
    </Card>
  );
}
