'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, Check, Leaf, LoaderCircle, ShieldCheck } from 'lucide-react'
import { bookingServices, bookingTimes, formatAppointmentDate, southAfricaToday } from '@/lib/booking-options'
import { createClient } from '@/lib/supabase/client'

type BookingFormProps = { userId: string; email: string; fullName: string; initialService?: string }

export function BookingForm({ userId, email, fullName, initialService = '' }: BookingFormProps) {
  const router = useRouter()
  const [service, setService] = useState(bookingServices.includes(initialService as (typeof bookingServices)[number]) ? initialService : '')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [error, setError] = useState('')
  const [complete, setComplete] = useState<{ date: string; time: string; service: string } | null>(null)
  const [pending, setPending] = useState(false)
  const today = southAfricaToday()
  const dayOfWeek = date ? new Date(`${date}T12:00:00+02:00`).getUTCDay() : -1
  const availableTimes = bookingTimes.filter((slot) => dayOfWeek !== 6 || slot !== '09:00')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') ?? '').trim()
    const phone = String(form.get('phone') ?? '').trim()
    const therapist = String(form.get('therapist') ?? 'No preference')
    const session = String(form.get('session') ?? 'in_person')

    if (!bookingServices.includes(service as (typeof bookingServices)[number])) {
      setError('Choose a service to continue.')
      return
    }
    if (!date || date < today || !time) {
      setError('Choose a future date and an appointment time.')
      return
    }
    if (new Date(`${date}T12:00:00+02:00`).getUTCDay() === 0) {
      setError('Osana is closed on Sundays. Please choose another day.')
      return
    }
    if (name.length < 1 || name.length > 120 || phone.length < 7 || phone.length > 30) {
      setError('Please check your name and mobile number.')
      return
    }

    setPending(true)
    const supabase = createClient()
    const { error: insertError } = await supabase.from('bookings').insert({
      user_id: userId,
      contact_name: name,
      contact_email: email,
      contact_phone: phone,
      service,
      therapist_preference: therapist,
      appointment_date: date,
      appointment_time: time,
      session_type: session,
    })

    if (insertError) {
      setError(insertError.code === '23505'
        ? 'That time was just requested by someone else. Please choose another appointment time.'
        : 'We couldn’t save your request just now. Please try again or contact Osana directly.')
      setPending(false)
      return
    }

    setComplete({ date, time, service })
    setPending(false)
  }

  if (complete) {
    return (
      <section className="booking-panel booking-confirmation" aria-live="polite">
        <span className="booking-confirmation-icon"><Check size={25} /></span>
        <span className="mini-label">REQUEST RECEIVED</span>
        <h1>One small step. <em>Well done.</em></h1>
        <p>Your appointment request is in your patient space. The Osana team will review it and update its status there.</p>
        <div className="booking-receipt"><span>Service</span><strong>{complete.service}</strong><span>Preferred time</span><strong>{formatAppointmentDate(complete.date)} · {complete.time}</strong><span>Current status</span><strong><span className="status-badge status-pending">Awaiting review</span></strong></div>
        <Link className="button button-primary" href="/dashboard">View my appointments <ArrowRight size={16} /></Link>
      </section>
    )
  }

  return (
    <main className="booking-shell">
      <header className="auth-header"><Link href="/" className="brand" aria-label="Osana Wellness home"><span className="brand-mark"><Leaf size={19} strokeWidth={1.7} /></span><span className="brand-copy"><span className="brand-name">osana</span><span className="brand-caption">PSYCHOLOGICAL & WELLNESS CENTRE</span></span></Link><Link className="auth-back-link" href="/dashboard"><ArrowLeft size={15} /> My appointments</Link></header>
      <div className="booking-page-intro"><span className="auth-eyebrow"><span className="eyebrow-dot" /> A PLACE TO BEGIN</span><h1>Request an <em>appointment.</em></h1><p>Share only the details Osana needs to arrange a first conversation. You can discuss anything personal directly with your practitioner.</p></div>
      <form className="booking-panel booking-request-form" onSubmit={submit}>
        <div className="booking-panel-head"><span className="booking-panel-icon"><CalendarDays size={20} /></span><div><span className="mini-label">APPOINTMENT REQUEST</span><h2>A time that works for you.</h2></div></div>
        <fieldset className="booking-fieldset"><legend>Your contact details</legend><div className="booking-fields"><label>Full name<input name="name" defaultValue={fullName} autoComplete="name" maxLength={120} required /></label><label>Email address<input type="email" value={email} readOnly aria-describedby="booking-email-note" /><small id="booking-email-note">Your verified sign-in email</small></label><label className="booking-field-wide">Mobile number<input name="phone" type="tel" autoComplete="tel" pattern="[+0-9() -]{7,30}" minLength={7} maxLength={30} placeholder="+27 00 000 0000" required /></label></div></fieldset>
        <fieldset className="booking-fieldset"><legend>Your appointment</legend><div className="booking-fields"><label className="booking-field-wide">Service<select value={service} onChange={(event) => { setService(event.target.value); setError('') }} required><option value="" disabled>Select a service</option>{bookingServices.map((option) => <option key={option} value={option}>{option}</option>)}</select></label><label className="booking-field-wide">Preferred therapist<select name="therapist" defaultValue="No preference"><option>No preference</option><option>Please recommend someone</option></select></label><label>Preferred date<input type="date" min={today} value={date} onChange={(event) => { setDate(event.target.value); setTime(''); setError('') }} required /></label><label>Session type<select name="session" defaultValue="in_person"><option value="in_person">In person</option><option value="online">Online</option></select></label>
          <fieldset className="booking-time-field booking-field-wide"><legend>Preferred time</legend>{date ? new Date(`${date}T12:00:00+02:00`).getUTCDay() === 0 ? <p className="booking-inline-note">Osana is closed on Sundays. Please choose another date.</p> : <div className="booking-time-grid">{availableTimes.map((slot) => <label className={`booking-time-option${time === slot ? ' selected' : ''}`} key={slot}><input type="radio" name="time" value={slot} checked={time === slot} onChange={() => { setTime(slot); setError('') }} required /><span>{slot}</span></label>)}</div> : <p className="booking-inline-note">Choose a date to select a preferred time.</p>}</fieldset>
        </div></fieldset>
        <p className="booking-privacy-note"><ShieldCheck size={16} /> This form is for appointment coordination, not emergencies or clinical notes. Your request is private to your account and authorised Osana staff.</p>
        {error && <p className="auth-alert" role="alert">{error}</p>}
        <button className="button button-primary booking-submit" type="submit" disabled={pending || !time}>{pending ? <LoaderCircle className="auth-spinner" size={17} /> : null}{pending ? 'Sending request…' : 'Send appointment request'} {!pending && <ArrowRight size={16} />}</button>
      </form>
      <p className="booking-help">Need help first? <a href="tel:+27656846304">Call Osana on +27 (0)65 684 6304</a> or <a href="mailto:info@osanawellness.co.za">send an email</a>.</p>
    </main>
  )
}
