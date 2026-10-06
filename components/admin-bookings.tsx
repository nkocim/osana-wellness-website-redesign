'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CalendarDays, Check, Clock3, LoaderCircle, Search, X } from 'lucide-react'
import { formatAppointmentDate, type Booking, type BookingStatus } from '@/lib/booking-options'
import { createClient } from '@/lib/supabase/client'

type AdminBookingsProps = { bookings: Booking[] }

const statuses: Array<'all' | BookingStatus> = ['all', 'pending', 'approved', 'declined', 'cancelled']
const labels: Record<BookingStatus, string> = { pending: 'Pending', approved: 'Approved', declined: 'Declined', cancelled: 'Cancelled' }

export function AdminBookings({ bookings: initialBookings }: AdminBookingsProps) {
  const router = useRouter()
  const [bookings, setBookings] = useState(initialBookings)
  const [status, setStatus] = useState<'all' | BookingStatus>('all')
  const [query, setQuery] = useState('')
  const [date, setDate] = useState('')
  const [pendingId, setPendingId] = useState('')
  const [error, setError] = useState('')

  const filtered = useMemo(() => bookings.filter((booking) => {
    const term = query.trim().toLowerCase()
    const matchesQuery = !term || `${booking.contact_name} ${booking.contact_email} ${booking.service}`.toLowerCase().includes(term)
    return matchesQuery && (status === 'all' || booking.status === status) && (!date || booking.appointment_date === date)
  }), [bookings, date, query, status])

  async function setBookingStatus(bookingId: string, nextStatus: 'approved' | 'declined') {
    setPendingId(bookingId)
    setError('')
    const supabase = createClient()
    const { data, error: updateError } = await supabase.from('bookings').update({ status: nextStatus }).eq('id', bookingId).eq('status', 'pending').select('id').maybeSingle()
    if (updateError || !data) {
      setError('This request may already have changed. Refresh the queue and try again.')
    } else {
      setBookings((current) => current.map((booking) => booking.id === bookingId ? { ...booking, status: nextStatus } : booking))
      router.refresh()
    }
    setPendingId('')
  }

  const pendingCount = bookings.filter((booking) => booking.status === 'pending').length
  const approvedCount = bookings.filter((booking) => booking.status === 'approved').length

  return <>
    <div className="admin-stats admin-live-stats"><article><span>Appointment requests <CalendarDays size={16} /></span><strong>{bookings.length}</strong><small>Across all statuses</small></article><article><span>Awaiting review <Clock3 size={16} /></span><strong>{pendingCount}</strong><small>Needs a team decision</small></article><article><span>Approved <Check size={16} /></span><strong>{approvedCount}</strong><small>Confirmed with patients</small></article><article><span>Other requests <X size={16} /></span><strong>{bookings.length - pendingCount - approvedCount}</strong><small>Declined or cancelled</small></article></div>
    <div className="admin-list-head"><div><h2>Appointment requests</h2><span>{filtered.length} {filtered.length === 1 ? 'request' : 'requests'}</span></div><div className="admin-filters"><label className="admin-search"><Search size={15} /><span className="sr-only">Search by patient or service</span><input type="search" placeholder="Search patient or service" value={query} onChange={(event) => setQuery(event.target.value)} /></label><label className="sr-only" htmlFor="admin-date-filter">Filter by appointment date</label><input id="admin-date-filter" type="date" value={date} onChange={(event) => setDate(event.target.value)} /><label className="sr-only" htmlFor="admin-status-filter">Filter by status</label><select id="admin-status-filter" value={status} onChange={(event) => setStatus(event.target.value as 'all' | BookingStatus)}><option value="all">All statuses</option>{statuses.filter((item): item is BookingStatus => item !== 'all').map((item) => <option key={item} value={item}>{labels[item]}</option>)}</select></div></div>
    {error && <p className="auth-alert" role="alert">{error}</p>}
    {filtered.length ? <div className="admin-table-wrap"><table className="admin-table admin-live-table"><thead><tr><th>Patient</th><th>Service</th><th>Preferred appointment</th><th>Status</th><th>Review</th></tr></thead><tbody>{filtered.map((booking) => <tr key={booking.id}><td><strong>{booking.contact_name}</strong><small><a href={`mailto:${booking.contact_email}`}>{booking.contact_email}</a></small><small><a href={`tel:${booking.contact_phone}`}>{booking.contact_phone}</a></small></td><td>{booking.service}<small>{booking.therapist_preference}</small></td><td>{formatAppointmentDate(booking.appointment_date)}<small>{booking.appointment_time.slice(0, 5)} · {booking.session_type === 'online' ? 'Online' : 'In person'}</small></td><td><span className={`status-badge status-${booking.status}`}>{labels[booking.status]}</span></td><td>{booking.status === 'pending' ? <div className="row-actions"><button type="button" onClick={() => setBookingStatus(booking.id, 'approved')} disabled={pendingId === booking.id}>{pendingId === booking.id ? <LoaderCircle className="auth-spinner" size={14} /> : <Check size={14} />} Approve</button><button type="button" className="admin-decline-action" onClick={() => setBookingStatus(booking.id, 'declined')} disabled={pendingId === booking.id}><X size={14} /> Decline</button></div> : <span className="admin-reviewed-note">No action required</span>}</td></tr>)}</tbody></table></div> : <div className="dashboard-empty admin-empty"><span className="empty-icon"><CalendarDays size={22} /></span><strong>{bookings.length ? 'No requests match those filters.' : 'Your queue is clear.'}</strong><p>{bookings.length ? 'Try a different search, status or date.' : 'New patient appointment requests will appear here.'}</p></div>}
  </>
}
