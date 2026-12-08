import { useState, type FormEvent } from 'react';
import { ArrowRight, Building2, Eye, EyeOff, Lock, ShieldCheck, User } from 'lucide-react';
import type { DealerRecord, PortalInfo, PortalMeta } from '../types/dealer';
import { AdaniLogo } from './AdaniLogo';
import { ThemeToggle } from './ThemeToggle';

interface LoginScreenProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  portalInfo: PortalInfo | null;
  onAuthenticated: (token: string, dealer: DealerRecord, meta: PortalMeta) => void;
}

const HERO_IMAGE = '/src/assets/images/adani_architectural_concrete_1796714682209.jpg';

export function LoginScreen({
  theme,
  onToggleTheme,
  portalInfo,
  onAuthenticated,
}: LoginScreenProps) {
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedCode = code.trim();
    if (!trimmedCode || !password) {
      setError('Enter both your dealer code and password.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: trimmedCode, password }),
      });

      const payload = (await res.json()) as {
        error?: string;
        token?: string;
        dealer?: DealerRecord;
        meta?: PortalMeta;
      };

      if (!res.ok || !payload.token || !payload.dealer || !payload.meta) {
        setError(payload.error || 'Invalid dealer code or password');
        return;
      }

      onAuthenticated(payload.token, payload.dealer, payload.meta);
    } catch {
      setError('Unable to reach the dealer portal service. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function applySampleCode(sampleCode: string) {
    setCode(sampleCode);
    setError('');
  }

  return (
    <div className="min-h-screen flex flex-col lg:grid lg:grid-cols-12 bg-[#F7F8FA] dark:bg-[#0A0F1A] text-[#0B1526] dark:text-[#F3F6FA]">
      {/* Top signature Adani spectrum hairline */}
      <div className="fixed top-0 inset-x-0 h-[3px] adani-spectrum-line z-50" aria-hidden="true" />

      {/* Left Editorial Brand Panel */}
      <aside className="relative hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between overflow-hidden bg-[#071426] p-12 xl:p-16">
        {!imgFailed ? (
          <img
            src={HERO_IMAGE}
            alt="Modern architectural concrete infrastructure representing Adani Cement"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        ) : (
          <div
            className="absolute inset-0 bg-gradient-to-br from-[#07172C] via-[#0B2A4A] to-[#1D1635]"
            aria-hidden="true"
          />
        )}

        {/* Measured contrast scrim ensuring > 4.5:1 readability */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#061121]/95 via-[#061121]/55 to-[#061121]/40"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center justify-between">
          <div className="inline-flex items-center gap-3 text-white/90">
            <Building2 className="h-5 w-5 text-[#38A3E5]" />
            <span className="font-display text-sm font-semibold tracking-tight">
              Adani Cement · Jharkhand Network
            </span>
          </div>
          <span className="font-mono text-xs text-white/75 tabular-nums">
            Snapshot {portalInfo?.snapshot || '2026-11-23'}
          </span>
        </div>

        <div className="relative z-10 max-w-xl space-y-6">
          <p className="text-sm font-medium text-[#7DD3FC]">
            Verified Dealer Intelligence
          </p>
          <h1
            className="font-display text-4xl xl:text-5xl font-bold tracking-tight text-white leading-[1.12]"
            style={{ textWrap: 'balance' }}
          >
            JH Dealer Performance Portal
          </h1>
          <p className="text-base text-slate-200/90 leading-relaxed max-w-lg">
            Access your monthly targets, growth scheme slabs, premium product payout
            projections, interactive volume simulator, and Miles &amp; Smiles tracker in one
            focused dealer-only workspace.
          </p>

          <div className="pt-6 border-t border-white/15 grid grid-cols-3 gap-6">
            <div>
              <div className="font-mono text-2xl font-semibold text-white tabular-nums">
                {portalInfo ? new Intl.NumberFormat('en-IN').format(portalInfo.dealerCount) : '2,138'}
              </div>
              <div className="mt-1 text-xs text-slate-300">Active Jharkhand dealers</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-semibold text-white tabular-nums">
                ACC · ACL
              </div>
              <div className="mt-1 text-xs text-slate-300">Operating companies</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-semibold text-white tabular-nums">
                8 Modules
              </div>
              <div className="mt-1 text-xs text-slate-300">KPIs, simulator &amp; coach</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-slate-300/80">
          <span>Developed by Yousuf Ansari</span>
          <span>Data through 23 November 2026</span>
        </div>
      </aside>

      {/* Right Minimalist Authentication Panel */}
      <main className="flex-1 lg:col-span-6 xl:col-span-5 flex flex-col justify-between px-6 py-8 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <AdaniLogo size="sm" />
          </div>
          <div className="hidden lg:block text-xs text-slate-500 dark:text-slate-400">
            Dealer-Only Access
          </div>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>

        <div className="w-full max-w-[420px] mx-auto my-auto py-8">
          <div className="mb-8">
            <div className="hidden lg:block mb-6">
              <AdaniLogo size="md" />
            </div>
            <p className="text-xs font-medium text-[#0066A1] dark:text-[#38A3E5] mb-1.5">
              Verified Dealer Intelligence
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1526] dark:text-[#F3F6FA]">
              Sign in to your scorecard
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Enter your authorized dealer code and portal password to open your dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} autoComplete="off" className="space-y-5">
            <div>
              <label
                htmlFor="dealer-code"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Dealer code
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500"
                  aria-hidden="true"
                />
                <input
                  id="dealer-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="username"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="e.g. 9110033481"
                  aria-label="Dealer code"
                  className="w-full h-12 pl-10 pr-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-mono tabular-nums text-[#0B1526] dark:text-[#F3F6FA] placeholder:font-sans placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0066A1] dark:focus:border-[#38A3E5] focus:ring-2 focus:ring-[#0066A1]/15 dark:focus:ring-[#38A3E5]/20 transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="dealer-password"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500"
                  aria-hidden="true"
                />
                <input
                  id="dealer-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter portal password"
                  aria-label="Password"
                  className="w-full h-12 pl-10 pr-12 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-[#0B1526] dark:text-[#F3F6FA] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0066A1] dark:focus:border-[#38A3E5] focus:ring-2 focus:ring-[#0066A1]/15 dark:focus:ring-[#38A3E5]/20 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 accent-[#0066A1]"
                />
                <span>Show password</span>
              </label>

              {!portalInfo?.customPasscodeEnabled && (
                <span className="text-slate-500 dark:text-slate-400">
                  Password: <strong className="font-mono text-slate-800 dark:text-slate-200">Adani@123</strong>
                </span>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-700 dark:text-rose-300"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 px-5 rounded-xl bg-[#0066A1] hover:bg-[#005587] dark:bg-[#0B7EC2] dark:hover:bg-[#1991D6] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066A1] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0A0F1A] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              <span>{submitting ? 'Verifying dealer code...' : 'Open Dashboard'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Discreet quick-fill sample codes from authentic workbook for convenience */}
          {portalInfo && portalInfo.sampleDealers.length > 0 && (
            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Quick-fill sample dealer codes
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500">
                  All {new Intl.NumberFormat('en-IN').format(portalInfo.dealerCount)} codes supported
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {portalInfo.sampleDealers.map((sample) => (
                  <button
                    key={sample.code}
                    type="button"
                    onClick={() => applySampleCode(sample.code)}
                    className="text-left px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-[#0066A1] dark:hover:border-[#38A3E5] transition-colors cursor-pointer group"
                  >
                    <div className="font-mono text-xs font-medium text-[#0B1526] dark:text-[#F3F6FA] group-hover:text-[#0066A1] dark:group-hover:text-[#38A3E5] tabular-nums">
                      {sample.code}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {sample.opco} · {sample.district}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-slate-200/80 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400">
          <div className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0066A1] dark:text-[#38A3E5]" />
            <span>Dealer-isolated workbook session</span>
          </div>
          <span>Developed by Yousuf Ansari</span>
        </footer>
      </main>
    </div>
  );
}
