'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, CalendarDays, Check, Clock3, LoaderCircle, X } from 'lucide-react'
import { formatAppointmentDate, type Booking, type BookingStatus } from '@/lib/booking-options'
import { createClient } from '@/lib/supabase/client'

type PatientBookingsProps = { bookings: Booking[] }

const statusLabels: Record<BookingStatus, string> = { pending: 'Awaiting review', approved: 'Approved', declined: 'Unable to confirm', cancelled: 'Cancelled' }

export function PatientBookings({ bookings: initialBookings }: PatientBookingsProps) {
  const router = useRouter()
  const [bookings, setBookings] = useState(initialBookings)
  const [pendingId, setPendingId] = useState('')
  const [error, setError] = useState('')

  async function cancelBooking(bookingId: string) {
    if (!window.confirm('Cancel this pending appointment request?')) return
    setPendingId(bookingId)
    setError('')
    const supabase = createClient()
    const { data, error: updateError } = await supabase.from('bookings').update({ status: 'cancelled' }).eq('id', bookingId).eq('status', 'pending').select('id').maybeSingle()
    if (updateError || !data) {
      setError('We couldn’t cancel this request. Refresh your appointments and try again.')
    } else {
      setBookings((current) => current.map((booking) => booking.id === bookingId ? { ...booking, status: 'cancelled' } : booking))
      router.refresh()
    }
    setPendingId('')
  }

  return <>
    {error && <p className="auth-alert" role="alert">{error}</p>}
    {bookings.length ? <div className="patient-booking-list">{bookings.map((booking) => <article className="patient-booking-card" key={booking.id}>
      <div className="patient-booking-icon"><CalendarDays size={19} /></div>
      <div className="patient-booking-content"><div className="patient-booking-top"><span className={`status-badge status-${booking.status}`}>{statusLabels[booking.status]}</span><span className="patient-booking-date"><Clock3 size={14} /> {formatAppointmentDate(booking.appointment_date)} · {booking.appointment_time.slice(0, 5)}</span></div><h2>{booking.service}</h2><p>{booking.session_type === 'online' ? 'Online session' : 'In person'} · {booking.therapist_preference}</p></div>
      {booking.status === 'pending' && <button type="button" className="patient-cancel-button" onClick={() => cancelBooking(booking.id)} disabled={pendingId === booking.id}>{pendingId === booking.id ? <LoaderCircle className="auth-spinner" size={15} /> : <X size={15} />} Cancel request</button>}
      {booking.status === 'approved' && <span className="patient-approved-note"><Check size={15} /> Confirmed by Osana</span>}
    </article>)}</div> : <div className="dashboard-empty"><span className="empty-icon"><CalendarDays size={22} /></span><strong>No appointments just yet.</strong><p>When you&apos;re ready, you can request a first conversation with the Osana team.</p><Link className="text-link" href="/book">Request an appointment <ArrowRight size={16} /></Link></div>}
  </>
}
