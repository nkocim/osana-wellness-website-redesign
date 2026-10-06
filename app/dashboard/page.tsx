import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowRight, CalendarDays, Leaf } from 'lucide-react'
import { PatientBookings } from '@/components/patient-bookings'
import { SignOutButton } from '@/components/account-actions'
import type { Booking } from '@/lib/booking-options'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'My appointments | Osana Wellness' }

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/auth/login?next=${encodeURIComponent('/dashboard')}`)

  const { data, error } = await supabase.from('bookings').select('id,user_id,contact_name,contact_email,contact_phone,service,therapist_preference,appointment_date,appointment_time,session_type,status,created_at,updated_at').eq('user_id', user.id).order('created_at', { ascending: false })
  const fullName = typeof user.user_metadata.full_name === 'string' && user.user_metadata.full_name ? user.user_metadata.full_name : user.email?.split('@')[0] ?? 'there'

  return <main className="workspace-shell">
    <header className="workspace-header"><Link href="/" className="brand" aria-label="Osana Wellness home"><span className="brand-mark"><Leaf size={19} strokeWidth={1.7} /></span><span className="brand-copy"><span className="brand-name">osana</span><span className="brand-caption">PATIENT SPACE</span></span></Link><nav className="workspace-actions" aria-label="Patient account"><Link href="/book" className="button button-primary workspace-book-link">Request an appointment <ArrowRight size={15} /></Link><SignOutButton /></nav></header>
    <section className="workspace-intro"><span className="auth-eyebrow"><span className="eyebrow-dot" /> YOUR SPACE, AT A GLANCE</span><h1>Welcome, {fullName}.</h1><p>Keep track of your appointment requests and updates from the Osana team.</p></section>
    <section className="workspace-panel" aria-labelledby="appointments-title"><div className="workspace-panel-head"><div><span className="mini-label">YOUR APPOINTMENTS</span><h2 id="appointments-title">A little space for you.</h2></div><span className="patient-private-label"><CalendarDays size={16} /> Private to your account</span></div>
      {error ? <div className="dashboard-empty"><strong>We couldn’t load your appointments.</strong><p>Please refresh the page or contact Osana if the problem continues.</p></div> : <PatientBookings bookings={(data ?? []) as Booking[]} />}
    </section>
    <p className="workspace-contact-note">Need to change something? <a href="tel:+27656846304">Call Osana</a> or <a href="mailto:info@osanawellness.co.za">send an email</a>. In an emergency, contact local emergency services.</p>
  </main>
}
