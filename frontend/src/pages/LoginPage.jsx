import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useMarketplace } from '../context/useMarketplace';
import { extractErrorMessage } from '../utils/constants';

const DEMO_CREDENTIALS = {
  email: 'campuscart.demo@gmail.com',
  password: 'CampusCart@Demo2026',
};

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useMarketplace();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedField, setCopiedField] = useState('');

  const performLogin = async (loginEmail, loginPassword) => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      const data = await login({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      showToast(`Welcome back, ${data.user?.name || 'Student'}!`, 'success');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Login failed. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your college email and password.');
      return;
    }
    await performLogin(email, password);
  };

  const handleDemoLogin = async () => {
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
    await performLogin(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password);
  };

  const copyCredential = async (field, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      showToast(`Demo ${field} copied`, 'success');
      setTimeout(() => setCopiedField(''), 1800);
    } catch {
      setEmail(DEMO_CREDENTIALS.email);
      setPassword(DEMO_CREDENTIALS.password);
      showToast('Credentials filled into login form', 'info');
    }
  };

  return (
    <div className="container page-content auth-page-wrap">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-icon-badge">
            <ShieldCheck size={24} />
          </span>
          <h1>Student Login</h1>
          <p>Sign in with your verified college email address</p>
        </div>

        <section className="demo-account-box" aria-label="Demo Account">
          <div className="demo-account-header">
            <Sparkles size={16} />
            <strong>Demo Account</strong>
          </div>


          <div className="demo-cred-list">
            <div className="demo-cred-row">
              <div>
                <span className="demo-cred-label">Email</span>
                <code>{DEMO_CREDENTIALS.email}</code>
              </div>
              <button
                type="button"
                className="demo-copy-btn"
                onClick={() => copyCredential('email', DEMO_CREDENTIALS.email)}
                aria-label="Copy demo email"
              >
                {copiedField === 'email' ? (
                  <Check size={14} />
                ) : (
                  <Copy size={14} />
                )}
                <span>{copiedField === 'email' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="demo-cred-row">
              <div>
                <span className="demo-cred-label">Password</span>
                <code>{DEMO_CREDENTIALS.password}</code>
              </div>
              <button
                type="button"
                className="demo-copy-btn"
                onClick={() =>
                  copyCredential('password', DEMO_CREDENTIALS.password)
                }
                aria-label="Copy demo password"
              >
                {copiedField === 'password' ? (
                  <Check size={14} />
                ) : (
                  <Copy size={14} />
                )}
                <span>{copiedField === 'password' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          <div className="demo-account-actions">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() =>
                copyCredential(
                  'credentials',
                  `Email: ${DEMO_CREDENTIALS.email}\nPassword: ${DEMO_CREDENTIALS.password}`
                )
              }
            >
              {copiedField === 'credentials' ? (
                <Check size={15} />
              ) : (
                <Copy size={15} />
              )}
              <span>
                {copiedField === 'credentials'
                  ? 'Credentials Copied'
                  : 'Copy Credentials'}
              </span>
            </button>

            <button
              type="button"
              className="btn btn-navy btn-sm"
              onClick={handleDemoLogin}
              disabled={submitting}
            >
              <LogIn size={16} />
              <span>
                {submitting ? 'Signing in...' : 'Sign In with Demo Account'}
              </span>
            </button>
          </div>
        </section>

        {errorMsg && (
          <div className="form-alert-error" role="alert">
            {errorMsg}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="login-email">College Email</label>
            <div className="input-with-icon">
              <Mail size={17} />
              <input
                id="login-email"
                type="email"
                placeholder="name@college.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Password</label>
            <div className="input-with-icon">
              <Lock size={17} />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-electric btn-block"
            disabled={submitting}
          >
            <LogIn size={18} />
            <span>
              {submitting ? 'Signing in...' : 'Sign In to Campus Cart'}
            </span>
          </button>
        </form>

        <p className="auth-switch-text">
          New to Campus Cart? <Link to="/register">Create Student Account</Link>
        </p>
      </div>
    </div>
  );
}
