import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth-form'

type SignUpPageProps = { searchParams: Promise<{ next?: string }> }
export const metadata: Metadata = { title: 'Create an account | Osana Wellness' }

export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const params = await searchParams
  return <AuthForm mode="sign-up" nextPath={params.next} />
}
