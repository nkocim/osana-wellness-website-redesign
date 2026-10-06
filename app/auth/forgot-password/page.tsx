import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth-form'

export const metadata: Metadata = { title: 'Reset password | Osana Wellness' }

type ForgotPasswordPageProps = { searchParams: Promise<{ next?: string }> }

export default async function ForgotPasswordPage({ searchParams }: ForgotPasswordPageProps) {
  const params = await searchParams
  return <AuthForm mode="forgot-password" nextPath={params.next} />
}
