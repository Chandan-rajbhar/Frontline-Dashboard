import { useState, type FormEvent } from 'react';
import { AuthLayout } from '@/components/AuthLayout';
import { Button } from '@/components/ui/button';
import { useDashboard } from '@/context/DashboardContext';

export function LoginPage() {
  const { login, setAuthView, showToast } = useDashboard();
  const [email, setEmail] = useState('mint@frontlinecoinsusa.com');
  const [password, setPassword] = useState('frontline2026');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      showToast('Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 4) {
      showToast('Password must be at least 4 characters.');
      return;
    }
    login(trimmedEmail);
  };

  return (
    <AuthLayout>
      <div className="text-center mb-6">
        <h1 className="font-head text-[22px] font-bold text-ink leading-tight">
          Login to your account
        </h1>
        <p className="text-[13px] text-mute mt-1">
          Enter your email below to login to your account
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid gap-4">
        <div>
          <label htmlFor="login-email" className="block text-[13px] font-semibold text-ink mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-mute">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </span>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full rounded-[6px] border border-line bg-[#f4f6f9] pl-9 pr-3 py-2 text-[14px] text-ink placeholder:text-mute focus:bg-white transition-colors"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-[13px] font-semibold text-ink mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-mute">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </span>
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-[6px] border border-line bg-[#f4f6f9] pl-9 pr-9 py-2 text-[14px] text-ink placeholder:text-mute focus:bg-white transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-2.5 flex items-center text-mute hover:text-ink"
            >
              {showPassword ? (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <Button type="submit" variant="primary" className="w-full py-2.5 mt-1">
          Login
        </Button>
      </form>

      <div className="mt-5 pt-4 border-t border-line text-center text-[13px] text-mute">
        Don&apos;t have an account?{' '}
        <button
          type="button"
          onClick={() => setAuthView('register')}
          className="font-semibold text-navy hover:underline"
        >
          Register
        </button>
      </div>
    </AuthLayout>
  );
}
