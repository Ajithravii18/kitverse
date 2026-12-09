import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import Modal from '../components/Modal.jsx';

export default function SignUp() {
  const navigate = useNavigate();
  const location = useLocation();
  const returnToCheckout = new URLSearchParams(location.search).get('redirect') === '/checkout';
  const authQuery = returnToCheckout ? '?redirect=/checkout' : '';

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('register');
  const [error, setError] = useState(null);
  const [resendNotice, setResendNotice] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [otpVals, setOtpVals] = useState(['', '', '', '', '', '']);

  const handleOtpChange = (index, value) => {
    if (value.length > 1) {
      const pasted = value.replace(/\D/g, '').slice(0, 6).split('');
      const newVals = [...otpVals];
      pasted.forEach((char, i) => {
        if (index + i < 6) newVals[index + i] = char;
      });
      setOtpVals(newVals);
      setOtp(newVals.join(''));
      const nextId = Math.min(5, index + pasted.length);
      document.getElementById(`otp-${nextId}`)?.focus();
      return;
    }

    const newVals = [...otpVals];
    newVals[index] = value.replace(/\D/g, '');
    setOtpVals(newVals);
    setOtp(newVals.join(''));

    if (newVals[index] && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpVals[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/customer/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      setStep('verify');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/customer/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Verification failed');
      setShowSuccessPopup(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setIsLoading(true);
    setError(null);
    setResendNotice('');
    try {
      const res = await fetch('/api/customer/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to resend code');
      setResendNotice(`A new 6-digit code has been sent to ${email}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f4f2] text-[#000000] flex flex-col selection:bg-[#000000] selection:text-[#ffffff]">
      <Navbar />

      <main className="min-h-[calc(100dvh-96px)] relative flex items-center justify-center py-6 px-4 sm:px-6 overflow-hidden bg-[#000000]">
        <img
          src="/images/hero/liverpool-launch.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-55 grayscale contrast-115 scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#000000]/75 via-[#000000]/55 to-[#000000]/85" />
        <div className="relative z-10 w-full max-w-[900px] mx-auto grid grid-cols-1 lg:grid-cols-12 rounded-[22px] border border-[#ffffff]/15 bg-[#ffffff] shadow-[0_32px_80px_-16px_rgba(0,0,0,0.65)] overflow-hidden">
          {/* Editorial Black Panel */}
          <div className="hidden lg:flex lg:col-span-5 bg-[#0a0a0a] text-[#ffffff] flex-col justify-between p-9 border-r border-[#000000]/10">

            <div className="relative z-10">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#ffffff]/10 backdrop-blur-sm border border-[#ffffff]/15 text-[10px] uppercase tracking-[0.14em] text-[#d4d4d4] font-semibold">
                Member Registration
              </span>
              <h2 className="text-[32px] font-semibold tracking-[-0.04em] leading-[1.06] text-[#ffffff] mt-5">
                Join the archive community.
              </h2>
              <p className="text-[13.5px] text-[#d4d4d4] leading-relaxed mt-3">
                Create a member profile for express checkout, automated order tracking, and priority access to seasonal drops.
              </p>
            </div>

            <div className="relative z-10 py-6 border-y border-[#ffffff]/15 flex flex-col gap-3 text-[13px] text-[#d4d4d4]">
              <div className="flex items-center justify-between">
                <span className="text-[#a3a3a3]">01</span>
                <span className="font-medium text-[#ffffff]">Express Razorpay Checkout</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#a3a3a3]">02</span>
                <span className="font-medium text-[#ffffff]">Live Courier Tracking</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#a3a3a3]">03</span>
                <span className="font-medium text-[#ffffff]">Archive Drop Alerts</span>
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-[#a3a3a3]">
              <span>Worldwide Dispatch</span>
              <span>Est. 2026</span>
            </div>
          </div>

          {/* Form Area */}
          <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
            <div className="mb-6">
              <span className="text-[11px] uppercase tracking-[0.14em] text-[#737373] font-semibold">
                {step === 'register' ? 'Step 01 · Profile' : 'Step 02 · Verification'}
              </span>
              <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.04em] text-[#000000] mt-1">
                {step === 'register' ? 'Create an account' : 'Verify your email'}
              </h1>
              {step === 'verify' && (
                <p className="text-[13px] text-[#525252] mt-1.5">
                  Enter the 6-digit code sent to <strong className="text-[#000000]">{email}</strong>.
                </p>
              )}
            </div>

            {error && (
              <div role="alert" className="mb-5 px-4 py-3 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] text-[13px]">
                {error}
              </div>
            )}

            {resendNotice && (
              <div role="status" className="mb-5 px-4 py-3 rounded-xl bg-[#f4f4f2] border border-[#000000]/10 text-[#000000] text-[13px]">
                {resendNotice}
              </div>
            )}

            {step === 'register' ? (
              <form onSubmit={handleRegister} className="flex flex-col gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] uppercase tracking-[0.12em] text-[#525252] font-semibold">Full Name</span>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Alex Mercer"
                    className="h-11 px-4 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[14px] text-[#000000] placeholder-[#a3a3a3] focus:outline-none focus:border-[#000000] transition-colors"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] uppercase tracking-[0.12em] text-[#525252] font-semibold">Email</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 px-4 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[14px] text-[#000000] placeholder-[#a3a3a3] focus:outline-none focus:border-[#000000] transition-colors"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] uppercase tracking-[0.12em] text-[#525252] font-semibold">Password</span>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full h-11 pl-4 pr-16 rounded-xl bg-[#ffffff] border border-[#000000]/15 text-[14px] text-[#000000] placeholder-[#a3a3a3] focus:outline-none focus:border-[#000000] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] uppercase tracking-wider font-semibold text-[#525252] hover:text-[#000000] cursor-pointer px-2 py-1"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </label>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 mt-1 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[13px] font-semibold uppercase tracking-[0.08em] transition-all disabled:opacity-40 cursor-pointer"
                >
                  {isLoading ? 'Creating account…' : 'Create Account →'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerify} className="flex flex-col gap-5">
                <div className="grid grid-cols-6 gap-2.5">
                  {otpVals.map((val, idx) => (
                    <input
                      key={idx}
                      id={`otp-${idx}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={val}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      aria-label={`Digit ${idx + 1}`}
                      className="h-13 rounded-xl border border-[#000000]/20 bg-[#f4f4f2] text-center text-[20px] font-semibold tabular-nums text-[#000000] focus:bg-[#ffffff] focus:border-[#000000] focus:outline-none transition-colors"
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={isLoading || otp.length < 6}
                  className="w-full h-11 rounded-[54px] bg-[#000000] hover:bg-[#222222] text-[#ffffff] text-[13px] font-semibold uppercase tracking-[0.08em] transition-all disabled:opacity-40 cursor-pointer"
                >
                  {isLoading ? 'Verifying…' : 'Verify & Continue →'}
                </button>

                <div className="flex items-center justify-between text-[13px] text-[#525252]">
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={isLoading}
                    className="font-semibold text-[#000000] underline underline-offset-4 hover:text-[#525252] cursor-pointer"
                  >
                    Resend code
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep('register')}
                    className="hover:text-[#000000] cursor-pointer"
                  >
                    Change email
                  </button>
                </div>
              </form>
            )}

            <div className="mt-6 pt-5 border-t border-[#000000]/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-[#525252]">
              <span>Already a member?</span>
              <Link
                to={`/login${authQuery}`}
                className="font-semibold text-[#000000] underline underline-offset-4 hover:text-[#525252]"
              >
                Sign in →
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {showSuccessPopup && (
        <Modal
          label="Account verified"
          className="w-[min(420px,92vw)] p-8 text-center"
          onClose={() => navigate(returnToCheckout ? '/checkout' : '/')}
        >
          <div className="w-12 h-12 rounded-full bg-[#000000] text-[#ffffff] flex items-center justify-center mx-auto mb-4 text-lg">
            ✓
          </div>
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-[#000000]">Account Verified</h2>
          <p className="text-[14px] text-[#525252] mt-2 mb-6">
            Your Kitverse member profile is active. You can now sign in and complete orders.
          </p>
          <button
            type="button"
            onClick={() => navigate(`/login${authQuery}`)}
            className="w-full h-11 rounded-[54px] bg-[#000000] text-[#ffffff] text-[12px] font-semibold uppercase tracking-[0.08em] cursor-pointer"
          >
            Continue to Sign In →
          </button>
        </Modal>
      )}
    </div>
  );
}
