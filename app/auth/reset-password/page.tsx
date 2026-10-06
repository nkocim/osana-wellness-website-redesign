import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Choose a new password | Osana Wellness' }
type ResetPasswordPageProps = { searchParams: Promise<{ continue?: string }> }

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const [params, supabase] = await Promise.all([searchParams, createClient()])
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/error?reason=expired')
  return <AuthForm mode="reset-password" nextPath={params.continue} />
}
