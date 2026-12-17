import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  GraduationCap,
  IdCard,
  Lock,
  Mail,
  User,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useMarketplace } from '../context/useMarketplace';
import { extractErrorMessage } from '../utils/constants';

export default function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useMarketplace();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    studentId: '',
    department: 'Computer Science & Engg.',
    year: '2nd Year',
    hostel: '',
    password: '',
    confirmPassword: '',
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (form.password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        studentId: form.studentId.trim(),
        department: form.department,
        year: form.year,
        hostel: form.hostel.trim(),
        password: form.password,
      });
      showToast('Account registered! Welcome to Campus Cart.', 'success');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrorMsg(
        extractErrorMessage(err, 'Registration failed. Please check your details.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-content auth-page-wrap">
      <div className="auth-card auth-card-wide">
        <div className="auth-header">
          <span className="auth-icon-badge">
            <GraduationCap size={24} />
          </span>
          <h1>Create Campus Account</h1>
          <p>Join your verified college marketplace in under a minute</p>
        </div>

        {errorMsg && (
          <div className="form-alert-error" role="alert">
            {errorMsg}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-two-col">
            <div className="form-field">
              <label htmlFor="reg-name">Full Name</label>
              <div className="input-with-icon">
                <User size={17} />
                <input
                  id="reg-name"
                  type="text"
                  placeholder="e.g. Priya Verma"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="reg-email">College Email</label>
              <div className="input-with-icon">
                <Mail size={17} />
                <input
                  id="reg-email"
                  type="email"
                  placeholder="priya@college.edu"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="reg-id">Roll / Student ID</label>
              <div className="input-with-icon">
                <IdCard size={17} />
                <input
                  id="reg-id"
                  type="text"
                  placeholder="e.g. CS24B1021"
                  value={form.studentId}
                  onChange={(e) => updateField('studentId', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="reg-hostel">Hostel / Campus Zone</label>
              <div className="input-with-icon">
                <Building2 size={17} />
                <input
                  id="reg-hostel"
                  type="text"
                  placeholder="e.g. Sarojini Hall · Wing 1"
                  value={form.hostel}
                  onChange={(e) => updateField('hostel', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="reg-dept">Department</label>
              <select
                id="reg-dept"
                value={form.department}
                onChange={(e) => updateField('department', e.target.value)}
              >
                <option>Computer Science &amp; Engg.</option>
                <option>Electronics &amp; Comm.</option>
                <option>Mechanical Engineering</option>
                <option>Electrical Engineering</option>
                <option>Civil Engineering</option>
                <option>Chemical Engineering</option>
                <option>Architecture / Design</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="reg-year">Year of Study</label>
              <select
                id="reg-year"
                value={form.year}
                onChange={(e) => updateField('year', e.target.value)}
              >
                <option>1st Year</option>
                <option>2nd Year</option>
                <option>3rd Year</option>
                <option>4th Year</option>
                <option>Postgraduate / PhD</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="reg-pass">Password</label>
              <div className="input-with-icon">
                <Lock size={17} />
                <input
                  id="reg-pass"
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={form.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="reg-confirm">Confirm Password</label>
              <div className="input-with-icon">
                <Lock size={17} />
                <input
                  id="reg-confirm"
                  type="password"
                  placeholder="Re-enter password"
                  value={form.confirmPassword}
                  onChange={(e) =>
                    updateField('confirmPassword', e.target.value)
                  }
                  required
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-electric btn-block"
            disabled={submitting}
          >
            <UserPlus size={18} />
            <span>
              {submitting ? 'Creating Account...' : 'Create Student Account'}
            </span>
          </button>
        </form>

        <p className="auth-switch-text">
          Already registered? <Link to="/login">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
