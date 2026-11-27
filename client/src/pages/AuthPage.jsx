import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { attachFormAccessibility } from '../lib/formA11y';

export function AuthPage() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [mode, setMode] = useState('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const formRef = useRef(null);

  useEffect(() => {
    document.title = mode === 'signin' ? 'Sign In | Vespera Market' : 'Create Account | Vespera Market';
  }, [mode]);

  useEffect(() => {
    if (user) {
      navigate(redirectTo, { replace: true });
    }
  }, [user, navigate, redirectTo]);

  useEffect(() => {
    setServerError('');
    const form = formRef.current;
    if (!form) return undefined;
    return attachFormAccessibility(form);
  }, [mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = formRef.current;
    if (form && !form.checkValidity()) {
      const firstInvalid = form.querySelector(':invalid');
      firstInvalid?.focus();
      form.reportValidity();
      return;
    }

    setServerError('');
    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await login({ email, password });
      } else {
        await register({ name, email, password });
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setServerError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container auth-page">
      <div className="auth-card">
        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            className="auth-tab-btn"
            aria-selected={mode === 'signin'}
            onClick={() => setMode('signin')}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            className="auth-tab-btn"
            aria-selected={mode === 'signup'}
            onClick={() => setMode('signup')}
          >
            Create Account
          </button>
        </div>

        <h1 style={{ margin: '0 0 0.4rem', fontSize: '1.65rem' }}>
          {mode === 'signin' ? 'Welcome back' : 'Create your account'}
        </h1>
        <p className="hint" style={{ margin: '0 0 1.4rem' }}>
          {mode === 'signin'
            ? 'Sign in to sync your persistent shopping cart across sessions.'
            : 'Register a demo account stored securely in MongoDB.'}
        </p>

        {serverError ? (
          <div className="form-alert" role="alert">
            {serverError}
          </div>
        ) : null}

        <form ref={formRef} onSubmit={handleSubmit} noValidate>
          {mode === 'signup' ? (
            <div className="field">
              <label htmlFor="signup-name">Full name</label>
              <span id="signup-name-hint" className="hint">
                Enter your full name as you would like it displayed.
              </span>
              <input
                id="signup-name"
                name="name"
                type="text"
                className="input-control"
                autoComplete="name"
                required
                minLength={2}
                maxLength={80}
                enterKeyHint="next"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-describedby="signup-name-hint"
                data-error="signup-name-error"
              />
              <div id="signup-name-error" className="error-msg">
                <span role="img" aria-label="Error">
                  !
                </span>{' '}
                Please enter at least 2 characters for your name.
              </div>
            </div>
          ) : null}

          <div className="field">
            <label htmlFor="auth-email">Email address</label>
            <span id="auth-email-hint" className="hint">
              Format: you@example.com
            </span>
            <input
              id="auth-email"
              name="email"
              type="email"
              className="input-control"
              autoComplete="username"
              spellCheck={false}
              autoCapitalize="none"
              autoCorrect="off"
              required
              enterKeyHint="next"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-describedby="auth-email-hint"
              data-error="auth-email-error"
            />
            <div id="auth-email-error" className="error-msg">
              <span role="img" aria-label="Error">
                !
              </span>{' '}
              Enter an email address in the format you@example.com.
            </div>
          </div>

          <div className="field">
            <label htmlFor="auth-password">
              {mode === 'signin' ? 'Password' : 'New password'}
            </label>
            {mode === 'signup' ? (
              <ul id="auth-password-rules" className="rules-list">
                <li>At least 8 characters</li>
                <li>One uppercase and one lowercase letter</li>
                <li>One number and one special character</li>
              </ul>
            ) : (
              <span id="auth-password-rules" className="hint">
                Enter your account password.
              </span>
            )}
            <div className="password-wrap">
              <input
                id="auth-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className="input-control"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                required
                minLength={mode === 'signup' ? 8 : undefined}
                pattern={
                  mode === 'signup'
                    ? '(?=.*\\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[\\W_]).{8,}'
                    : undefined
                }
                enterKeyHint="done"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-describedby="auth-password-rules"
                data-error="auth-password-error"
              />
              <button
                type="button"
                className="password-toggle"
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
            <div id="auth-password-error" className="error-msg">
              <span role="img" aria-label="Error">
                !
              </span>{' '}
              {mode === 'signup'
                ? 'Password must satisfy all requirements listed above.'
                : 'Please enter your password.'}
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting
              ? mode === 'signin'
                ? 'Signing In…'
                : 'Creating Account…'
              : mode === 'signin'
                ? 'Sign In'
                : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
