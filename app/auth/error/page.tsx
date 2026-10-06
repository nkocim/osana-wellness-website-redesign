import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth-form'

export const metadata: Metadata = { title: 'Secure link expired | Osana Wellness' }

type AuthErrorPageProps = { searchParams: Promise<{ reason?: string }> }

export default async function AuthErrorPage({ searchParams }: AuthErrorPageProps) {
  const params = await searchParams
  const message = params.reason === 'expired'
    ? 'That secure link has expired or has already been used. Sign in, or request a fresh password reset link.'
    : 'We couldn’t verify that secure link. Please sign in or request a new reset link.'

  return <AuthForm mode="login" errorMessage={message} />
}
