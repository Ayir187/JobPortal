import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Briefcase, UserCheck, ArrowRight } from 'lucide-react';
import AuthSplitShell from '../components/AuthSplitShell';
import MagneticButton from '../components/MagneticButton';
import { useApp, isRecruiterRole } from '../context/AppContext';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { registerUser, addToast } = useApp();

  const [form, setForm] = useState({
    role: 'job_seeker',
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    phone: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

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
    setLoading(true);
    try {
      const user = await registerUser(form);
      if (isRecruiterRole(user.role)) {
        navigate('/recruiter/dashboard');
      } else {
        navigate('/jobseeker/dashboard');
      }
    } catch (err) {
      const msg = err.message || 'Could not complete registration.';
      setErrorMsg(msg);
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitShell
      eyebrow="Create Account"
      title="Join JobPortal"
      subtitle="Select your workspace role and create your account on JobPortal."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* 1. Account Role Selector (Job Seeker / Recruiter distinctive interactive cards) */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#59483E]">
            Account Role
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              data-role-card="true"
              onClick={() => updateField('role', 'job_seeker')}
              className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                form.role === 'job_seeker'
                  ? 'border-[#926142] bg-[#EDE2D6]/65 ring-2 ring-[#926142]/20'
                  : 'border-[#E4D5C7] bg-[#FFFDF9] hover:border-[#BE8352]'
              }`}
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                  form.role === 'job_seeker'
                    ? 'bg-[#926142] text-[#FFFDF9]'
                    : 'bg-[#EDE2D6] text-[#926142]'
                }`}
              >
                <UserCheck className="h-4 w-4" />
              </div>
              <span className="mt-3 text-sm font-semibold text-[#41261E]">Job Seeker</span>
              <span className="mt-0.5 text-xs text-[#88766A]">
                Apply, track & manage resumes
              </span>
            </button>

            <button
              type="button"
              data-role-card="true"
              onClick={() => updateField('role', 'recruiter')}
              className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                form.role === 'recruiter'
                  ? 'border-[#926142] bg-[#EDE2D6]/65 ring-2 ring-[#926142]/20'
                  : 'border-[#E4D5C7] bg-[#FFFDF9] hover:border-[#BE8352]'
              }`}
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                  form.role === 'recruiter'
                    ? 'bg-[#926142] text-[#FFFDF9]'
                    : 'bg-[#EDE2D6] text-[#926142]'
                }`}
              >
                <Briefcase className="h-4 w-4" />
              </div>
              <span className="mt-3 text-sm font-semibold text-[#41261E]">Recruiter</span>
              <span className="mt-0.5 text-xs text-[#88766A]">
                Post roles, interview & hire
              </span>
            </button>
          </div>
        </div>

        {/* 2 & 3. First Name & Last Name */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="first_name"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#59483E]"
            >
              First Name
            </label>
            <input
              id="first_name"
              name="first_name"
              type="text"
              required
              value={form.first_name}
              onChange={(e) => updateField('first_name', e.target.value)}
              placeholder="Aarav"
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] placeholder-[#88766A] focus:border-[#926142] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="last_name"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#59483E]"
            >
              Last Name
            </label>
            <input
              id="last_name"
              name="last_name"
              type="text"
              required
              value={form.last_name}
              onChange={(e) => updateField('last_name', e.target.value)}
              placeholder="Mehta"
              className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] placeholder-[#88766A] focus:border-[#926142] focus:outline-none"
            />
          </div>
        </div>

        {/* 4. Username */}
        <div>
          <label
            htmlFor="username"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#59483E]"
          >
            Username
          </label>
          <input
            id="username"
            name="username"
            type="text"
            required
            value={form.username}
            onChange={(e) => updateField('username', e.target.value)}
            placeholder="aarav_mehta"
            className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] placeholder-[#88766A] focus:border-[#926142] focus:outline-none"
          />
        </div>

        {/* 5. Email Address */}
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#59483E]"
          >
            Email Address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            placeholder="aarav@example.com"
            className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] placeholder-[#88766A] focus:border-[#926142] focus:outline-none"
          />
        </div>

        {/* 6. Phone Number */}
        <div>
          <label
            htmlFor="phone"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#59483E]"
          >
            Phone Number
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            value={form.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            placeholder="+91 98204 51120"
            className="w-full rounded-xl border border-[#E4D5C7] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#41261E] placeholder-[#88766A] focus:border-[#926142] focus:outline-none"
          />
        </div>

        {/* 7. Password with show/hide toggle */}
        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#59483E]"
          >
            Password
          </label>
          <div className="relative w-full">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              placeholder="Minimum 6 characters"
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
          {loading
            ? 'Creating Account...'
            : `Create ${form.role === 'recruiter' ? 'Recruiter' : 'Job Seeker'} Account`}
          <ArrowRight className="h-4 w-4" />
        </MagneticButton>

        <p className="pt-2 text-center text-sm text-[#88766A]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#926142] hover:text-[#6B412C]">
            Sign in here
          </Link>
        </p>
      </form>
    </AuthSplitShell>
  );
}
