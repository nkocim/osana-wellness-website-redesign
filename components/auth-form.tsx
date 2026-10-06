'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, Leaf, LoaderCircle, ShieldCheck } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

type AuthMode = 'login' | 'sign-up' | 'forgot-password' | 'reset-password'

type AuthFormProps = {
  mode: AuthMode
  nextPath?: string
  errorMessage?: string
}

function safeNext(path?: string) {
  if (!path) return '/dashboard'
  try {
    const target = new URL(path, window.location.origin)
    return target.origin === window.location.origin ? `${target.pathname}${target.search}${target.hash}` : '/dashboard'
  } catch {
    return '/dashboard'
  }
}

function authRedirect(next: string) {
  const base = process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}/auth/callback`
  const callback = new URL(base)
  callback.searchParams.set('next', safeNext(next))
  return callback.toString()
}

const copy = {
  login: { eyebrow: 'WELCOME BACK', title: 'Make a little room for you.', intro: 'Sign in to see your appointments and continue at your own pace.' },
  'sign-up': { eyebrow: 'A PLACE TO BEGIN', title: 'Your next step starts here.', intro: 'Create a private patient account to request and manage appointments.' },
  'forgot-password': { eyebrow: 'ACCOUNT SUPPORT', title: 'Let’s get you back in.', intro: 'Enter your email and we’ll send a secure password-reset link.' },
  'reset-password': { eyebrow: 'ACCOUNT SUPPORT', title: 'Choose a new password.', intro: 'Use at least 8 characters and keep your password private.' },
} satisfies Record<AuthMode, { eyebrow: string; title: string; intro: string }>

export function AuthForm({ mode, nextPath, errorMessage }: AuthFormProps) {
  const router = useRouter()
  const [message, setMessage] = useState('')
  const [error, setError] = useState(errorMessage ?? '')
  const [pending, setPending] = useState(false)
  const content = copy[mode]

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setMessage('')
    setError('')
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim().toLowerCase()
    const password = String(form.get('password') ?? '')
    const supabase = createClient()
    let resultError: { code?: string; status?: number; message: string } | null = null

    if (mode === 'login') {
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
      resultError = authError
      if (!resultError) {
        router.replace(safeNext(nextPath))
        router.refresh()
      }
    } else if (mode === 'sign-up') {
      const fullName = String(form.get('fullName') ?? '').trim()
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: authRedirect(safeNext(nextPath)),
        },
      })
      resultError = authError
      if (!resultError && data.session) {
        router.replace(safeNext(nextPath))
        router.refresh()
      } else if (!resultError) {
        setMessage('Check your inbox for a confirmation link. You can sign in after confirming your email.')
      }
    } else if (mode === 'forgot-password') {
      const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: authRedirect(`/auth/reset-password${nextPath ? `?continue=${encodeURIComponent(safeNext(nextPath))}` : ''}`),
      })
      resultError = authError
      if (!resultError) setMessage('If an account exists for that email, a secure reset link is on its way.')
    } else {
      const { error: authError } = await supabase.auth.updateUser({ password })
      resultError = authError
      if (!resultError) {
        setMessage('Your password has been updated. You can now sign in with it.')
        await supabase.auth.signOut()
      }
    }

    if (resultError) {
      const code = resultError.code ?? ''
      if (code === 'email_not_confirmed' || code === 'user_not_confirmed') {
        setError('Please confirm your email using the link we sent before signing in.')
      } else if (code === 'weak_password') {
        setError('Choose a stronger password that meets the password requirements, then try again.')
      } else if (resultError.status === 429) {
        setError('There have been too many attempts. Please wait a moment and try again.')
      } else if (mode === 'login') {
        setError('We couldn’t sign you in with those details. Check your email and password, then try again.')
      } else {
        setError('We couldn’t complete that request. Please check the details and try again.')
      }
    }
    setPending(false)
  }

  return (
    <main className="auth-shell">
      <header className="auth-header">
        <Link href="/" className="brand" aria-label="Osana Wellness home">
          <span className="brand-mark"><Leaf size={19} strokeWidth={1.7} /></span>
          <span className="brand-copy"><span className="brand-name">osana</span><span className="brand-caption">PSYCHOLOGICAL & WELLNESS CENTRE</span></span>
        </Link>
        <Link className="auth-back-link" href="/"><ArrowLeft size={15} /> Back to Osana</Link>
      </header>
      <div className="auth-layout">
        <aside className="auth-story">
          <span className="auth-eyebrow"><span className="eyebrow-dot" /> {content.eyebrow}</span>
          <h1>{content.title}</h1>
          <p>{content.intro}</p>
          <div className="auth-promise"><ShieldCheck size={19} /><span><strong>Your space is private.</strong><small>Your appointments are visible only to you and authorised Osana staff.</small></span></div>
          <span className="auth-story-decoration" aria-hidden="true"><Leaf size={148} strokeWidth={0.6} /></span>
        </aside>
        <section className="auth-card" aria-labelledby="auth-title">
          <div className="auth-card-heading"><span className="mini-label">{content.eyebrow}</span><h2 id="auth-title">{mode === 'login' ? 'Sign in' : mode === 'sign-up' ? 'Create your account' : mode === 'forgot-password' ? 'Reset your password' : 'Set a new password'}</h2><p>{content.intro}</p></div>
          {message ? <div className="auth-feedback" role="status"><span className="auth-feedback-icon"><Check size={19} /></span><strong>{message}</strong>{mode === 'reset-password' && <Link href={`/auth/login${nextPath ? `?next=${encodeURIComponent(safeNext(nextPath))}` : ''}`} className="button button-primary">Go to sign in <ArrowRight size={16} /></Link>}</div> : <form className="auth-form" onSubmit={handleSubmit}>
            {mode === 'sign-up' && <label>Full name<input name="fullName" autoComplete="name" maxLength={120} required placeholder="Your name" /></label>}
            {(mode === 'login' || mode === 'sign-up' || mode === 'forgot-password') && <label>Email address<input type="email" name="email" autoComplete="email" maxLength={320} required placeholder="you@example.com" /></label>}
            {(mode === 'login' || mode === 'sign-up' || mode === 'reset-password') && <label>{mode === 'reset-password' ? 'New password' : 'Password'}<input type="password" name="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={8} required placeholder="At least 8 characters" /></label>}
            {mode === 'sign-up' && <p className="auth-consent">By creating an account, you agree to use this space for appointment coordination only. Please don&apos;t submit emergency requests or clinical notes here.</p>}
            {error && <p className="auth-alert" role="alert">{error}</p>}
            <button className="button button-primary auth-submit" type="submit" disabled={pending}>{pending ? <LoaderCircle className="auth-spinner" size={17} /> : null}{pending ? 'Please wait…' : mode === 'login' ? 'Sign in securely' : mode === 'sign-up' ? 'Create account' : mode === 'forgot-password' ? 'Send reset link' : 'Update password'} {!pending && <ArrowRight size={16} />}</button>
          </form>}
          <div className="auth-links">
            {mode === 'login' && <><Link href={`/auth/forgot-password${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ''}`}>Forgot password?</Link><span>New to Osana? <Link href={`/auth/sign-up${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ''}`}>Create an account</Link></span></>}
            {mode === 'sign-up' && <span>Already have an account? <Link href={`/auth/login${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ''}`}>Sign in</Link></span>}
            {mode === 'forgot-password' && <Link href="/auth/login">Return to sign in</Link>}
            {mode === 'reset-password' && !message && <Link href="/auth/login">Return to sign in</Link>}
          </div>
          <p className="auth-privacy"><ShieldCheck size={14} /> Protected by Osana&apos;s private patient sign-in</p>
        </section>
      </div>
      <footer className="auth-footer"><span>© {new Date().getFullYear()} Osana Wellness</span><Link href="mailto:info@osanawellness.co.za">Need help? Contact Osana</Link></footer>
    </main>
  )
}
