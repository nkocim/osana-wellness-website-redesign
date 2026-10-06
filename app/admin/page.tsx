import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft, Leaf } from 'lucide-react'
import { AdminBookings } from '@/components/admin-bookings'
import { SignOutButton } from '@/components/account-actions'
import type { Booking } from '@/lib/booking-options'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Staff appointment queue | Osana Wellness' }

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/auth/login?next=${encodeURIComponent('/admin')}`)

  const { data: membership } = await supabase.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle()
  if (!membership) redirect('/dashboard?access=staff')

  const { data, error } = await supabase.from('bookings').select('id,user_id,contact_name,contact_email,contact_phone,service,therapist_preference,appointment_date,appointment_time,session_type,status,created_at,updated_at').order('created_at', { ascending: false })

  return <main className="workspace-shell admin-workspace">
    <header className="workspace-header"><Link href="/" className="brand" aria-label="Osana Wellness home"><span className="brand-mark"><Leaf size={19} strokeWidth={1.7} /></span><span className="brand-copy"><span className="brand-name">osana</span><span className="brand-caption">TEAM WORKSPACE</span></span></Link><nav className="workspace-actions" aria-label="Staff account"><Link href="/" className="auth-back-link"><ArrowLeft size={15} /> Public site</Link><SignOutButton /></nav></header>
    <section className="workspace-intro"><span className="auth-eyebrow"><span className="eyebrow-dot" /> OSANA · TEAM VIEW</span><h1>Appointment requests.</h1><p>Review patient preferences and update request status. Your changes are recorded in the booking history.</p></section>
    <section className="workspace-panel admin-workspace-panel" aria-label="Appointment queue">{error ? <div className="dashboard-empty"><strong>We couldn’t load the appointment queue.</strong><p>Refresh the page or check your staff access.</p></div> : <AdminBookings bookings={(data ?? []) as Booking[]} />}</section>
    <p className="workspace-contact-note">Patient details are confidential. Share them only with the Osana care team.</p>
  </main>
}
