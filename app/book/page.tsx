import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { BookingForm } from '@/components/booking-form'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Request an appointment | Osana Wellness' }

type BookPageProps = { searchParams: Promise<{ service?: string | string[] }> }

export default async function BookPage({ searchParams }: BookPageProps) {
  const [params, supabase] = await Promise.all([searchParams, createClient()])
  const { data: { user } } = await supabase.auth.getUser()
  const requestedNext = `/book${params.service ? `?service=${encodeURIComponent(Array.isArray(params.service) ? params.service[0] : params.service)}` : ''}`
  if (!user) redirect(`/auth/login?next=${encodeURIComponent(requestedNext)}`)

  const service = Array.isArray(params.service) ? params.service[0] : params.service
  const fullName = typeof user.user_metadata.full_name === 'string' ? user.user_metadata.full_name : ''

  return <BookingForm userId={user.id} email={user.email ?? ''} fullName={fullName} initialService={service} />
}
