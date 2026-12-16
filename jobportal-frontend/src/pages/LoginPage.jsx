import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, KeyRound } from 'lucide-react';
import AuthSplitShell from '../components/AuthSplitShell';
import MagneticButton from '../components/MagneticButton';
import { Modal } from '../components/Modal';
import { useApp, isRecruiterRole } from '../context/AppContext';
import api from '../services/api';

export default function LoginPage() {
  const navigate = useNavigate();
  const { loginUser, addToast } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Forgot Password Modal
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetPhone, setResetPhone] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetDone, setResetDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const user = await loginUser({ identifier, password, remember });
      if (isRecruiterRole(user.role)) {
        navigate('/recruiter/dashboard');
      } else {
        navigate('/jobseeker/dashboard');
      }
    } catch (err) {
      const msg = err.message || 'Invalid credentials.';
      setErrorMsg(msg);
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setResetError('');
    if (resetNewPassword.length < 6) {
      setResetError('New password must be at least 6 characters.');
      return;
    }
    setResetLoading(true);
    try {
      const res = await api.auth.forgotPassword({
        identifier: resetIdentifier,
        phone: resetPhone,
        newPassword: resetNewPassword,
      });
      setResetDone(true);
      setIdentifier(resetIdentifier);
      setPassword('');
      addToast(
        res.data?.message || 'Password reset successfully! Please sign in.',
        'success'
      );
    } catch (err) {
      if (err.isOffline) {
        setResetDone(true);
        addToast('Password reset prepared (Preview Mode).', 'info');
      } else {
        const msg = err.message || 'Could not verify account details.';
        setResetError(msg);
      }
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <AuthSplitShell
      eyebrow="Welcome Back"
      title="Sign in to JobPortal"
      subtitle="Access your personalized candidate workspace or recruitment command center."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="identifier"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#59483E]"
          >
            Email or Username
          </label>
          <input
            id="identifier"
            type="text"
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="you@example.com or username"
            className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] placeholder-[#88766A] focus:border-[#926142] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#59483E]"
          >
            Password
          </label>
          <div className="relative w-full">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 pr-11 text-sm text-[#41261E] placeholder-[#88766A] focus:border-[#926142] focus:outline-none"
            />
            <button
              type="button"
              data-icon-toggle="true"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center justify-center rounded p-1 text-[#88766A] transition hover:text-[#41261E]"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-[#59483E]">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded border-[#C0A592] accent-[#926142]"
            />
            Remember me
          </label>
          <button
            type="button"
            onClick={() => {
              setResetDone(false);
              setResetError('');
              setResetIdentifier(identifier);
              setResetPhone('');
              setResetNewPassword('');
              setForgotOpen(true);
            }}
            className="rounded-lg px-2.5 py-1 text-xs font-semibold text-[#926142]"
          >
            Forgot password?
          </button>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-[#926142]/40 bg-[#926142]/10 px-3.5 py-2.5 text-xs font-medium text-[#6B412C]">
            {errorMsg}
          </div>
        )}

        <MagneticButton
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#926142] px-5 py-3 text-sm font-semibold text-[#FFFDF9] shadow-sm hover:bg-[#6B412C] disabled:opacity-60"
        >
          {loading ? 'Signing In...' : 'Sign In'}
          <ArrowRight className="h-4 w-4" />
        </MagneticButton>

        <p className="pt-2 text-center text-sm text-[#88766A]">
          New to JobPortal?{' '}
          <Link to="/register" className="font-semibold text-[#926142] hover:text-[#6B412C]">
            Create an account
          </Link>
        </p>
      </form>

      {/* Forgot Password Modal */}
      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset your password"
        subtitle="Verify your account email or username and registered phone number to set a new password."
        maxWidth="max-w-md"
      >
        {resetDone ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#879078]/18 text-[#879078]">
              <KeyRound className="h-6 w-6" />
            </div>
            <p className="text-sm text-[#59483E]">
              Your password for <strong className="text-[#41261E]">{resetIdentifier}</strong> has been updated. You can now sign in with your new password.
            </p>
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="w-full rounded-xl bg-[#926142] py-2.5 text-sm font-semibold text-[#FFFDF9] hover:bg-[#6B412C]"
            >
              Return to Sign In
            </button>
          </div>
        ) : (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Email or Username
              </label>
              <input
                type="text"
                required
                value={resetIdentifier}
                onChange={(e) => setResetIdentifier(e.target.value)}
                placeholder="you@example.com or username"
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                Registered Phone Number
              </label>
              <input
                type="tel"
                required
                value={resetPhone}
                onChange={(e) => setResetPhone(e.target.value)}
                placeholder="+91 98204 51120"
                className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
                New Password
              </label>
              <div className="relative w-full">
                <input
                  type={showResetPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={resetNewPassword}
                  onChange={(e) => setResetNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 pr-11 text-sm text-[#41261E] focus:border-[#926142] focus:outline-none"
                />
                <button
                  type="button"
                  data-icon-toggle="true"
                  onClick={() => setShowResetPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center justify-center rounded p-1 text-[#88766A] transition hover:text-[#41261E]"
                  aria-label={showResetPassword ? 'Hide password' : 'Show password'}
                >
                  {showResetPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {resetError && (
              <div className="rounded-xl border border-[#926142]/40 bg-[#926142]/10 px-3.5 py-2.5 text-xs font-medium text-[#6B412C]">
                {resetError}
              </div>
            )}

            <button
              type="submit"
              disabled={resetLoading}
              className="w-full rounded-xl bg-[#926142] py-2.5 text-sm font-semibold text-[#FFFDF9] transition hover:bg-[#6B412C] disabled:opacity-60"
            >
              {resetLoading ? 'Resetting Password...' : 'Reset Password'}
            </button>
          </form>
        )}
      </Modal>
    </AuthSplitShell>
  );
}
