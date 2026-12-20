import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useAuth } from '../context/AuthContext';
import { loginFormSchema, registerFormSchema } from '../lib/validation';

export function AuthPage({ initialMode = 'login', onModeChange, onBackHome }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  function switchMode(nextMode) {
    setMode(nextMode);
    setErrors({});
    if (onModeChange) onModeChange(nextMode);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const schema = mode === 'login' ? loginFormSchema : registerFormSchema;
    const input = mode === 'login' ? { email, password } : { name, email, password };
    const parsed = schema.safeParse(input);

    if (!parsed.success) {
      const fieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] || 'form';
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(parsed.data);
      } else {
        await register(parsed.data);
      }
    } catch (err) {
      setErrors({
        ...(err.errors || {}),
        form: err.message || 'Authentication failed.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-mybrand-soft/55 flex items-center justify-center p-4 sm:p-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] bg-white border border-hairline rounded-3xl shadow-lift overflow-hidden"
      >
        <div className="relative p-8 lg:p-10 bg-mybrand-soft border-b lg:border-b-0 lg:border-r border-mybrand-tint flex flex-col justify-between hidden sm:flex">
          <div className="flex items-center gap-2.5">
            <BrandMark className="w-8 h-8" />
            <span className="text-lg font-extrabold tracking-tight text-mybrand-ink">Sweety</span>
          </div>

          <div className="my-6">
            <div className="rounded-3xl overflow-hidden border-4 border-white shadow-card aspect-square max-w-[290px] mx-auto bg-mybrand-soft">
              <img
                src="/images/character-green.jpg"
                alt="Friendly illustrated Sweety character"
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="mt-5 flex items-center justify-center -space-x-2">
              <img
                src="/images/character-yellow.jpg"
                alt=""
                className="w-10 h-10 rounded-full object-cover object-top border-2 border-white shadow-xs"
              />
              <img
                src="/images/character-green.jpg"
                alt=""
                className="w-10 h-10 rounded-full object-cover object-top border-2 border-white shadow-xs"
              />
              <img
                src="/images/character-orange.jpg"
                alt=""
                className="w-10 h-10 rounded-full object-cover object-top border-2 border-white shadow-xs"
              />
            </div>

            <p className="mt-5 text-center text-2xl font-extrabold leading-snug text-mybrand-ink">
              Simplifying life with daily glucose logs.
            </p>
          </div>

          <div className="text-center text-[11px] font-bold text-mybrand-shade">
            4 daily slots · 3 report windows
          </div>
        </div>

        <div className="p-7 sm:p-10 flex flex-col justify-center">
          <div className="flex items-center justify-between mb-5">
            {onBackHome ? (
              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-muted hover:text-mybrand-ink transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to home</span>
              </button>
            ) : (
              <span />
            )}
            <div className="flex sm:hidden items-center gap-2">
              <BrandMark className="w-6 h-6" />
              <span className="text-sm font-extrabold text-mybrand-ink">Sweety</span>
            </div>
          </div>

          <div className="mb-6">
            <h1 className="text-3xl font-extrabold text-mybrand-ink tracking-tight leading-tight">
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </h1>
            <p className="text-xs text-muted font-body mt-1.5">
              {mode === 'login'
                ? 'Access your daily readings, trend charts, and reports.'
                : 'Set up your personal glucose tracker in under a minute.'}
            </p>
          </div>

          <div className="grid grid-cols-2 p-1 rounded-full bg-[#F3F4F6] text-xs font-bold mb-6">
            {['login', 'register'].map((tab) => {
              const active = mode === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => switchMode(tab)}
                  className="relative py-2 rounded-full transition-colors"
                >
                  {active && (
                    <motion.span
                      layoutId="auth-pill"
                      className="absolute inset-0 rounded-full bg-mybrand shadow-xs"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    />
                  )}
                  <span className={`relative z-10 ${active ? 'text-mybrand-ink' : 'text-muted'}`}>
                    {tab === 'login' ? 'Sign in' : 'Create account'}
                  </span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {errors.form && (
              <div
                role="alert"
                className="px-3.5 py-2.5 rounded-xl border border-[#F7BDBA] bg-myhypo-soft text-xs font-bold text-[#B3362F]"
              >
                {errors.form}
              </div>
            )}

            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-bold text-ink mb-1.5">
                  Full name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                  }}
                  placeholder="Maya Patel"
                  className={`w-full h-11 px-3.5 rounded-xl border bg-white text-sm text-ink placeholder:text-muted/60 ${
                    errors.name ? 'border-myhypo' : 'border-hairline focus:border-mybrand-dark'
                  }`}
                />
                {errors.name && (
                  <p className="mt-1.5 text-xs font-medium text-[#B3362F]" role="alert">
                    {errors.name}
                  </p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-bold text-ink mb-1.5">
                Email address
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                }}
                placeholder="you@example.com"
                className={`w-full h-11 px-3.5 rounded-xl border bg-white text-sm text-ink placeholder:text-muted/60 ${
                  errors.email ? 'border-myhypo' : 'border-hairline focus:border-mybrand-dark'
                }`}
              />
              {errors.email && (
                <p className="mt-1.5 text-xs font-medium text-[#B3362F]" role="alert">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs font-bold text-ink mb-1.5">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
                }}
                placeholder={mode === 'login' ? 'Enter password' : 'At least 8 characters'}
                className={`w-full h-11 px-3.5 rounded-xl border bg-white text-sm text-ink placeholder:text-muted/60 ${
                  errors.password ? 'border-myhypo' : 'border-hairline focus:border-mybrand-dark'
                }`}
              />
              {errors.password && (
                <p className="mt-1.5 text-xs font-medium text-[#B3362F]" role="alert">
                  {errors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-mysugr w-full h-11 text-sm disabled:opacity-60 shadow-xs"
            >
              {submitting
                ? mode === 'login'
                  ? 'Signing in…'
                  : 'Creating account…'
                : mode === 'login'
                ? 'Sign in'
                : 'Create account'}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
