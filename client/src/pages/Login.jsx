import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import Modal from '../components/Modal.jsx';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const returnToCheckout = new URLSearchParams(location.search).get('redirect') === '/checkout';
  const authQuery = returnToCheckout ? '?redirect=/checkout' : '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotError, setForgotError] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/customer/me')
      .then((response) => (response.ok ? response.json() : { authenticated: false }))
      .then((data) => {
        if (!active) return;
        if (data.authenticated) {
          navigate(returnToCheckout ? '/checkout' : '/', {
            replace: true,
            state: { signedIn: true, username: data.username },
          });
        } else {
          setCheckingSession(false);
        }
      })
      .catch(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, [navigate, returnToCheckout]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/customer/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, rememberMe }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed. Please verify credentials.');
      }
      navigate(returnToCheckout ? '/checkout' : '/', {
        replace: true,
        state: { signedIn: true, username: data.username },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendResetCode = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setForgotError('');
    try {
      const res = await fetch('/api/customer/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send reset code');
      setForgotStep(2);
    } catch (err) {
      setForgotError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setForgotError('');
    try {
      const res = await fetch('/api/customer/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: forgotEmail,
          otp: forgotOtp,
          newPassword: forgotNewPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reset password');
      setForgotSuccess('Password updated successfully. You can now sign in.');
      setTimeout(() => {
        setShowForgotModal(false);
        setForgotStep(1);
        setForgotEmail('');
        setForgotOtp('');
        setForgotNewPassword('');
        setForgotSuccess('');
      }, 1800);
    } catch (err) {
      setForgotError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-paper text-ink flex items-center justify-center">
        <div className="flex items-center gap-3 text-[13px] text-ink-muted font-medium">
          <div className="w-5 h-5 rounded-full border-2 border-ink border-t-transparent animate-spin" />
          <span>Checking member session…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone text-ink flex flex-col selection:bg-ink selection:text-bone">
      <Navbar />

      <main className="min-h-[calc(100dvh-96px)] relative flex items-center justify-center py-6 px-4 sm:px-6 overflow-hidden bg-ink">
        <img
          src="/images/hero/kitverse-stitch-lookbook.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-55 grayscale contrast-115 scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/75 via-ink/55 to-ink/85" />
        <div className="relative z-10 w-full max-w-[900px] mx-auto grid grid-cols-1 lg:grid-cols-12 rounded-[22px] border border-bone/15 bg-paper shadow-[0_32px_80px_-16px_rgba(0,0,0,0.65)] overflow-hidden">
          {/* Editorial Black Panel */}
          <div className="hidden lg:flex lg:col-span-5 bg-ink text-bone flex-col justify-between p-9 border-r border-ink/10">

            <div className="relative z-10">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-paper/10 backdrop-blur-sm border border-bone/15 text-xs uppercase tracking-[0.14em] text-border font-semibold">
                Member Access
              </span>
              <h2 className="text-[32px] font-semibold tracking-[-0.04em] leading-[1.06] text-bone mt-5">
                Welcome back to the archive.
              </h2>
              <p className="text-[13.5px] text-border leading-relaxed mt-3">
                Sign in to manage orders, track matchday dispatches, and access limited seasonal drops.
              </p>
            </div>

            <div className="relative z-10 py-6 border-y border-bone/15 flex flex-col gap-3 text-[13px] text-border">
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Dispatch</span>
                <span className="font-medium text-bone">Express Global</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Grades</span>
                <span className="font-medium text-bone">Player · Master · Fan</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Checkout</span>
                <span className="font-medium text-bone">Saved Addresses</span>
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-between text-xs uppercase tracking-[0.12em] text-ink-muted">
              <span>Tokyo — Milan — Amsterdam</span>
              <span>Est. 2026</span>
            </div>
          </div>

          {/* Sign In Form */}
          <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
            <div className="mb-6">
              <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold">
                Account Sign In
              </span>
              <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.04em] text-ink mt-1">
                Sign in to Kitverse
              </h1>
              {returnToCheckout && (
                <p className="mt-1.5 text-[13px] text-ink-muted">
                  Sign in to continue to express checkout.
                </p>
              )}
            </div>

            {error && (
              <div role="alert" className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-[13px]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 px-4 rounded-xl bg-paper border border-ink/15 text-[14px] text-ink placeholder-ink-muted focus:outline-none focus:border-ink transition-colors"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.12em] text-ink-muted font-semibold">Password</span>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(email);
                      setShowForgotModal(true);
                    }}
                    className="text-[12px] font-medium text-ink-muted hover:text-ink underline underline-offset-4 cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 pl-4 pr-16 rounded-xl bg-paper border border-ink/15 text-[14px] text-ink placeholder-ink-muted focus:outline-none focus:border-ink transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs uppercase tracking-wider font-semibold text-ink-muted hover:text-ink cursor-pointer px-2 py-1"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 accent-ink cursor-pointer"
                />
                <span className="text-[13px] text-ink-muted">Keep me signed in on this device</span>
              </label>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 mt-1 rounded-[54px] bg-ink hover:bg-ink text-bone text-[13px] font-semibold uppercase tracking-[0.08em] transition-all disabled:opacity-40 cursor-pointer"
              >
                {isLoading ? 'Signing in…' : 'Sign In →'}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-ink/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-ink-muted">
              <span>New to Kitverse?</span>
              <Link
                to={`/signup${authQuery}`}
                className="font-semibold text-ink underline underline-offset-4 hover:text-ink-muted"
              >
                Create an account →
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {showForgotModal && (
        <Modal label="Reset Password" className="w-[min(440px,92vw)] p-6 sm:p-8" onClose={() => setShowForgotModal(false)}>
          <span className="text-xs uppercase tracking-[0.14em] text-ink-muted font-semibold">Account Recovery</span>
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-ink mt-1 mb-2 pr-8">
            Reset your password
          </h2>
          <p className="text-[13px] text-ink-muted mb-5">
            {forgotStep === 1
              ? 'Enter your account email and we will send a 6-digit verification code.'
              : `Enter the 6-digit code sent to ${forgotEmail} and choose a new password.`}
          </p>

          {forgotError && (
            <div role="alert" className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-[13px]">
              {forgotError}
            </div>
          )}
          {forgotSuccess && (
            <div role="status" className="mb-4 px-3.5 py-2.5 rounded-xl bg-green-50 border border-green-200 text-green-800 text-[13px]">
              {forgotSuccess}
            </div>
          )}

          {forgotStep === 1 ? (
            <form onSubmit={handleSendResetCode} className="flex flex-col gap-4">
              <input
                type="email"
                required
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-11 px-4 rounded-xl border border-ink/15 text-[14px] focus:outline-none focus:border-ink"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="h-11 rounded-[54px] bg-ink text-bone text-[12px] font-semibold uppercase tracking-[0.08em] hover:bg-ink disabled:opacity-40 cursor-pointer"
              >
                {isLoading ? 'Sending…' : 'Send Reset Code'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
              <input
                type="text"
                required
                value={forgotOtp}
                onChange={(e) => setForgotOtp(e.target.value)}
                placeholder="6-digit code"
                className="h-11 px-4 rounded-xl border border-ink/15 text-[14px] tabular-nums focus:outline-none focus:border-ink"
              />
              <input
                type="password"
                required
                value={forgotNewPassword}
                onChange={(e) => setForgotNewPassword(e.target.value)}
                placeholder="New password"
                className="h-11 px-4 rounded-xl border border-ink/15 text-[14px] focus:outline-none focus:border-ink"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="h-11 rounded-[54px] bg-ink text-bone text-[12px] font-semibold uppercase tracking-[0.08em] hover:bg-ink disabled:opacity-40 cursor-pointer"
              >
                {isLoading ? 'Updating…' : 'Update Password'}
              </button>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
}
