import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth-form'

type LoginPageProps = { searchParams: Promise<{ next?: string; error?: string }> }
export const metadata: Metadata = { title: 'Sign in | Osana Wellness' }

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams
  const message = params.error === 'confirmation' ? 'That confirmation link may have expired. Please sign in or request a new link.' : undefined
  return <AuthForm mode="login" nextPath={params.next} errorMessage={message} />
}
