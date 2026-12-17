import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Copy, Eye, EyeOff, Lock, LogIn, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useMarketplace } from '../context/useMarketplace';
import { extractErrorMessage } from '../utils/constants';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useMarketplace();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from || '/dashboard';

  const demoEmail = 'campuscart.demo@gmail.com';
  const demoPassword = 'CampusCart@Demo2026';

  const fillDemoCredentials = () => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrorMsg('');
  };

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your college email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await login({ email: email.trim(), password });
      showToast(`Welcome back, ${data.user?.name || 'Student'}!`, 'success');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Login failed. Please try again.'));
    } finally {
      setSubmitting(false);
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

        <div className="demo-account-panel" aria-label="Reviewer demo account">
          <div className="demo-account-heading">
            <strong>Reviewer demo account</strong>
            <span>Use this account to explore student features</span>
          </div>
          <div className="demo-account-credentials">
            <span><b>Email:</b> {demoEmail}</span>
            <span><b>Password:</b> {demoPassword}</span>
          </div>
          <button
            type="button"
            className="btn btn-outline-navy btn-sm demo-fill-btn"
            onClick={fillDemoCredentials}
          >
            <Copy size={15} />
            Fill demo credentials
          </button>
          <small>Demo access is available after the backend demo seed has been run.</small>
        </div>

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
