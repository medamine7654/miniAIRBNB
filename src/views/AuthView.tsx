import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';

export const AuthView: React.FC = () => {
  const { signInAsUser, signInWithForm } = useApp();

  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState('Ahmed Mansouri');
  const [role, setRole] = useState<UserRole>('Client');
  const [email, setEmail] = useState('ahmed.mansouri@tunisia.tn');
  const [password, setPassword] = useState('tunisstay2026');
  const [showPassword, setShowPassword] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    signInWithForm(email, fullName, role, isSignUp);
  };

  return (
    <div className="flex-1 flex items-center justify-center py-gutter-xl">
      <section className="w-full max-w-[460px] bg-light-surface-container-lowest border border-light-outline-variant rounded p-8 flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-md text-light-on-surface">
            {isSignUp ? 'Create your Mini Airbnb account' : 'Welcome back to Mini Airbnb'}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Sign in to manage your stays, messages, and host listings.
          </p>
        </div>

        {/* Mode Switch: Sign In / Create Account */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="grid grid-cols-2 p-1 rounded-sm bg-light-surface-container border border-light-outline-variant gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isSignUp}
            onClick={() => setIsSignUp(false)}
            className={`py-2 rounded-sm font-label text-label-md transition-colors cursor-pointer ${
              !isSignUp
                ? 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isSignUp}
            onClick={() => setIsSignUp(true)}
            className={`py-2 rounded-sm font-label text-label-md transition-colors cursor-pointer ${
              isSignUp
                ? 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          {isSignUp && (
            <div className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Full name</span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ahmed Mansouri"
                  className="w-full px-3.5 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Account role</span>
                <div className="grid grid-cols-2 gap-gutter-sm">
                  <label
                    className={`flex items-center gap-2 p-3 rounded-sm border cursor-pointer ${
                      role === 'Client'
                        ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                        : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="Client"
                      checked={role === 'Client'}
                      onChange={() => setRole('Client')}
                      className="text-light-primary focus:ring-light-primary"
                    />
                    <span className="font-label text-label-md">Client (Guest)</span>
                  </label>
                  <label
                    className={`flex items-center gap-2 p-3 rounded-sm border cursor-pointer ${
                      role === 'Propriétaire'
                        ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                        : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value="Propriétaire"
                      checked={role === 'Propriétaire'}
                      onChange={() => setRole('Propriétaire')}
                      className="text-light-primary focus:ring-light-primary"
                    />
                    <span className="font-label text-label-md">Propriétaire (Host)</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Email */}
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface">Email address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            />
          </label>

          {/* Password with Reveal Toggle */}
          <label className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface">Password</span>
              <button
                type="button"
                onClick={() => setResetSent(true)}
                className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative flex items-center">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-3.5 pr-11 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 p-1 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
            {resetSent && (
              <span className="font-body text-body-sm text-success">
                Password reset instructions sent to {email || 'your email'}.
              </span>
            )}
          </label>

          <button
            type="submit"
            className="mt-2 w-full inline-flex items-center justify-center gap-gutter-sm px-5 py-3 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
          >
            <span>{isSignUp ? 'Create Account' : 'Sign In as Ahmed'}</span>
          </button>
        </form>

        {/* Divider & Quick Role Switch */}
        <div className="flex items-center gap-gutter-sm">
          <div className="flex-1 h-px bg-light-outline-variant" />
          <span className="font-body text-body-sm text-light-on-surface-variant">
            or continue with
          </span>
          <div className="flex-1 h-px bg-light-outline-variant" />
        </div>

        <div className="grid grid-cols-2 gap-gutter-sm">
          <button
            type="button"
            onClick={() => signInAsUser('user-sara', 'host-studio')}
            className="inline-flex items-center justify-center gap-gutter-sm px-4 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md hover:border-light-primary transition-colors duration-state-change cursor-pointer whitespace-nowrap"
          >
            <span
              className="material-symbols-outlined text-title-md text-light-primary"
              aria-hidden="true"
            >
              home_work
            </span>
            <span>Host Demo (Sara)</span>
          </button>
          <button
            type="button"
            onClick={() => signInAsUser('user-nabil', 'admin')}
            className="inline-flex items-center justify-center gap-gutter-sm px-4 py-2.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md hover:border-light-primary transition-colors duration-state-change cursor-pointer whitespace-nowrap"
          >
            <span
              className="material-symbols-outlined text-title-md text-light-primary"
              aria-hidden="true"
            >
              admin_panel_settings
            </span>
            <span>Admin Console</span>
          </button>
        </div>
      </section>
    </div>
  );
};
