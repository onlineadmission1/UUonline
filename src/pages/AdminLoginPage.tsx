import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Lock,
  MailCheck,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';
import { firebaseAppConfig } from '../lib/firebase';
import { applyDefaultSiteSeo } from '../utils/seo';

type AuthView = 'login' | 'reset' | 'setup';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const {
    adminProfile,
    authReady,
    bootstrapLocked,
    checkingBootstrap,
    bootstrapError,
    pendingVerificationEmail,
    refreshState,
    registerFirstAdminWithEmail,
    completePendingEmailBootstrap,
    resendVerification,
    signInWithEmail,
    signInWithGoogle,
    sendResetPasswordEmail,
    logout,
  } = useFirebase();

  const [view, setView] = useState<AuthView>('login');
  const [adminName, setAdminName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [emailProviderDisabledHint, setEmailProviderDisabledHint] = useState(false);

  useEffect(() => {
    applyDefaultSiteSeo({
      title: 'Admin Login | Online Uttaranchal University CMS',
      description: 'Administrator authentication for Online Uttaranchal University Blog CMS.',
      noindex: true,
    });
  }, []);

  useEffect(() => {
    if (authReady && adminProfile) {
      navigate('/admin/', { replace: true });
    }
  }, [adminProfile, authReady, navigate]);

  const mapAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    const msg = err instanceof Error ? err.message : 'Authentication failed.';
    if (code === 'auth/operation-not-allowed') {
      setEmailProviderDisabledHint(true);
      return 'Email/Password sign-in is not yet enabled in Firebase Console. Enable it under Authentication -> Sign-in method, or use Google Sign-In below.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'An account with this email already exists. Please sign in instead.';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'Invalid email address or password.';
    }
    if (code === 'auth/weak-password') {
      return 'Password must be at least 6 characters long.';
    }
    if (code === 'auth/too-many-requests') {
      return 'Too many attempts. Please wait a few minutes and try again.';
    }
    return msg;
  };

  const handleBootstrapSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setEmailProviderDisabledHint(false);

    if (adminName.trim().length < 2) {
      setErrorMsg('Admin Name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const outcome = await registerFirstAdminWithEmail(adminName, email, password);
      if (outcome === 'verification_required') {
        setInfoMsg(
          'Account created! Please click the verification link sent to your email, then click "I Verified My Email" below to lock and enter the admin panel.'
        );
      } else {
        navigate('/admin/', { replace: true });
      }
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/email-already-in-use') {
        setView('login');
        setPassword('');
        setConfirmPassword('');
        setErrorMsg('');
        setInfoMsg(
          'This email already exists in Firebase Authentication. Sign in below with your password (or use Forgot password?) to enter the admin panel.'
        );
      } else {
        setErrorMsg(mapAuthError(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyComplete = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setSubmitting(true);
    try {
      const done = await completePendingEmailBootstrap(adminName);
      if (done) {
        navigate('/admin/', { replace: true });
      } else {
        setErrorMsg('Email is not verified yet. Please click the verification link in your inbox first.');
      }
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setEmailProviderDisabledHint(false);

    if (!email.trim() || !password) {
      setErrorMsg('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await signInWithEmail(email, password);
      navigate('/admin/', { replace: true });
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Enter your administrator email address.');
      return;
    }
    setSubmitting(true);
    try {
      await sendResetPasswordEmail(email);
      setInfoMsg('Password reset link sent to your email address.');
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setSubmitting(true);
    try {
      const result = await signInWithGoogle(adminName);
      if (result === 'admin') {
        navigate('/admin/', { replace: true });
      } else {
        setErrorMsg('Access denied: this Google account is not registered as an administrator.');
      }
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const firebaseAuthConsoleUrl = `https://console.firebase.google.com/project/${firebaseAppConfig.projectId}/authentication/providers`;

  return (
    <div className="theme-uu font-poppins min-h-screen bg-[#f5f5f5] flex flex-col">
      <div className="bg-white border-t-[3px] border-[#064290] border-b border-gray-200 px-4 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <Link to="/" className="h-11 flex items-center">
            <img
              src="/assets/images/24_onlineUU.webp"
              alt="Online Uttaranchal University"
              width={142}
              height={44}
              className="h-full w-auto object-contain"
            />
          </Link>
          <Link
            to="/"
            className="text-xs sm:text-sm font-semibold text-[#064290] hover:underline inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Website
          </Link>
        </div>
      </div>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white rounded-xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-5">
          {!authReady || checkingBootstrap ? (
            <div className="py-10 text-center space-y-3">
              <div className="w-8 h-8 border-3 border-[#064290] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm text-gray-600">Checking administrator workspace...</p>
            </div>
          ) : bootstrapError ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-11 h-11 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h1 className="text-lg font-bold text-gray-900">Workspace Connection Issue</h1>
              <p className="text-xs sm:text-sm text-gray-600">{bootstrapError}</p>
              <button
                type="button"
                onClick={() => refreshState()}
                className="w-full h-10 rounded-md bg-[#064290] hover:bg-[#0081cd] text-white text-sm font-semibold cursor-pointer"
              >
                Retry Connection
              </button>
            </div>
          ) : pendingVerificationEmail ? (
            <div className="space-y-4 text-center">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-[#064290] flex items-center justify-center mx-auto">
                <MailCheck className="w-6 h-6" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">Verify Your Email Address</h1>
              <p className="text-sm text-gray-600">
                We sent a verification link to{' '}
                <strong className="text-gray-900">{pendingVerificationEmail}</strong>. Open the
                link to verify your account, then confirm below.
              </p>

              {errorMsg && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700 text-left">
                  {errorMsg}
                </div>
              )}
              {infoMsg && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-700 text-left">
                  {infoMsg}
                </div>
              )}

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleVerifyComplete}
                  className="w-full h-11 rounded-md bg-[#c9001a] hover:bg-[#0081cd] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Checking...' : "I've Verified — Complete Setup"}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() =>
                    resendVerification()
                      .then(() => setInfoMsg('Verification email resent.'))
                      .catch((e) => setErrorMsg(mapAuthError(e)))
                  }
                  className="w-full h-10 rounded-md border border-gray-300 bg-white text-gray-700 text-sm font-medium hover:bg-gray-50 cursor-pointer"
                >
                  Resend Verification Email
                </button>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="text-xs text-gray-500 hover:text-gray-800 underline cursor-pointer pt-1"
                >
                  Sign out and use another account
                </button>
              </div>
            </div>
          ) : view === 'setup' && !bootstrapLocked ? (
            <>
              <div className="text-center space-y-1.5">
                <div className="w-11 h-11 rounded-full bg-blue-50 text-[#064290] flex items-center justify-center mx-auto">
                  <UserPlus className="w-5 h-5" />
                </div>
                <h1 className="text-xl font-bold text-gray-900">Create First Admin Account</h1>
                <p className="text-xs sm:text-sm text-gray-600">
                  Initial setup runs once and locks automatically after the first administrator is
                  registered.
                </p>
              </div>

              {errorMsg && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p>{errorMsg}</p>
                    {emailProviderDisabledHint && (
                      <a
                        href={firebaseAuthConsoleUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block font-semibold underline text-[#064290]"
                      >
                        Open Firebase Sign-in Providers Console
                      </a>
                    )}
                  </div>
                </div>
              )}

              <form onSubmit={handleBootstrapSubmit} className="space-y-3.5" noValidate>
                <div>
                  <label htmlFor="setup-name" className="block text-xs font-medium text-gray-700 mb-1">
                    Admin Name
                  </label>
                  <input
                    id="setup-name"
                    type="text"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    placeholder="ex: Dr. Rajesh Kumar"
                    className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#064290]"
                  />
                </div>

                <div>
                  <label htmlFor="setup-email" className="block text-xs font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    id="setup-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@onlineuu.in"
                    className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#064290]"
                  />
                </div>

                <div>
                  <label htmlFor="setup-password" className="block text-xs font-medium text-gray-700 mb-1">
                    Password (min 8 chars)
                  </label>
                  <input
                    id="setup-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create strong password"
                    className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#064290]"
                  />
                </div>

                <div>
                  <label htmlFor="setup-confirm" className="block text-xs font-medium text-gray-700 mb-1">
                    Confirm Password
                  </label>
                  <input
                    id="setup-confirm"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#064290]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 rounded-md bg-[#c9001a] hover:bg-[#0081cd] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Creating Administrator...' : 'Create Admin Account'}
                </button>
              </form>

              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-gray-200" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-gray-400">Or instant verified setup</span>
                </div>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleSignIn}
                className="w-full h-10 rounded-md border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <ShieldCheck className="w-4 h-4 text-[#064290]" />
                Bootstrap with Google Account
              </button>

              <button
                type="button"
                onClick={() => {
                  setView('login');
                  setErrorMsg('');
                  setInfoMsg('');
                }}
                className="w-full text-center text-xs font-semibold text-[#064290] hover:underline cursor-pointer"
              >
                Already have an account? Sign in instead
              </button>
            </>
          ) : view === 'reset' ? (
            <>
              <div className="text-center space-y-1.5">
                <div className="w-11 h-11 rounded-full bg-blue-50 text-[#064290] flex items-center justify-center mx-auto">
                  <KeyRound className="w-5 h-5" />
                </div>
                <h1 className="text-xl font-bold text-gray-900">Reset Admin Password</h1>
                <p className="text-xs sm:text-sm text-gray-600">
                  Enter your administrator email to receive a password reset link.
                </p>
              </div>

              {errorMsg && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700">
                  {errorMsg}
                </div>
              )}
              {infoMsg && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-700 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{infoMsg}</span>
                </div>
              )}

              <form onSubmit={handleResetSubmit} className="space-y-4" noValidate>
                <div>
                  <label htmlFor="reset-email" className="block text-xs font-medium text-gray-700 mb-1">
                    Administrator Email
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@onlineuu.in"
                    className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#064290]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-10 rounded-md bg-[#064290] hover:bg-[#0081cd] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Sending...' : 'Send Reset Email'}
                </button>
              </form>

              <button
                type="button"
                onClick={() => {
                  setView('login');
                  setErrorMsg('');
                  setInfoMsg('');
                }}
                className="w-full text-center text-xs font-semibold text-[#064290] hover:underline cursor-pointer"
              >
                Back to Admin Sign In
              </button>
            </>
          ) : (
            <>
              <div className="text-center space-y-1.5">
                <div className="w-11 h-11 rounded-full bg-blue-50 text-[#064290] flex items-center justify-center mx-auto">
                  <Lock className="w-5 h-5" />
                </div>
                <h1 className="text-xl font-bold text-gray-900">CMS Administrator Login</h1>
                <p className="text-xs sm:text-sm text-gray-600">
                  Authorized administrator access only.
                </p>
              </div>

              {errorMsg && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}
              {infoMsg && (
                <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 text-xs text-[#064290] flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{infoMsg}</span>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-3.5" noValidate>
                <div>
                  <label htmlFor="login-email" className="block text-xs font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@onlineuu.in"
                    className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#064290]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="login-password" className="block text-xs font-medium text-gray-700">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setView('reset');
                        setErrorMsg('');
                        setInfoMsg('');
                      }}
                      className="text-xs font-medium text-[#064290] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <input
                    id="login-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full h-10 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:border-[#064290]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 rounded-md bg-[#c9001a] hover:bg-[#0081cd] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Signing In...' : 'Sign In to Admin Panel'}
                </button>
              </form>

              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-gray-200" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-gray-400">Or</span>
                </div>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleSignIn}
                className="w-full h-10 rounded-md border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <ShieldCheck className="w-4 h-4 text-[#064290]" />
                Sign In with Google
              </button>

              {!bootstrapLocked && (
                <div className="pt-2 border-t border-gray-200 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setView('setup');
                      setErrorMsg('');
                      setInfoMsg('');
                    }}
                    className="text-xs font-semibold text-[#064290] hover:underline cursor-pointer"
                  >
                    New administrator without an account? Create First Admin
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
