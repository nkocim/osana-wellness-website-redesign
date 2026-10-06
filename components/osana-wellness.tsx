'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Fragment, useMemo, useState, type FormEvent } from 'react'
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock3,
  Heart,
  Leaf,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Sprout,
  UsersRound,
  Video,
  X,
} from 'lucide-react'

const services = [
  {
    title: 'Individual counselling',
    description: 'A confidential space to understand what you are carrying and find a way forward that feels like yours.',
    benefits: ['Anxiety & stress', 'Life changes', 'Emotional wellbeing'],
    icon: Heart,
    tone: 'mint',
  },
  {
    title: 'Couples & marriage counselling',
    description: 'Make room for better conversations, renewed understanding and a stronger connection.',
    benefits: ['Communication', 'Conflict support', 'Reconnection'],
    icon: UsersRound,
    tone: 'sand',
  },
  {
    title: 'Trauma & grief support',
    description: 'Move at your own pace with support grounded in compassion, safety and care.',
    benefits: ['Grief & loss', 'Trauma-informed care', 'Resilience'],
    icon: ShieldCheck,
    tone: 'lavender',
  },
  {
    title: 'Personal development & wellness',
    description: 'Explore your values, build confidence and create small, sustainable shifts in your everyday life.',
    benefits: ['Self-awareness', 'Healthy boundaries', 'Personal growth'],
    icon: Sprout,
    tone: 'peach',
  },
  {
    title: 'Adolescent & youth counselling',
    description: 'A supportive, age-aware space for young people navigating school, relationships and change.',
    benefits: ['Growing confidence', 'School pressures', 'Family support'],
    icon: Sparkles,
    tone: 'sky',
  },
  {
    title: 'Corporate mental health',
    description: 'Practical wellbeing support that helps teams feel heard, cared for and better equipped.',
    benefits: ['Team wellbeing', 'Workshops', 'Employee support'],
    icon: MessageCircle,
    tone: 'mint',
  },
  {
    title: 'IV Drip Bar / Lounge',
    description: 'A comfortable wellness lounge experience. Speak with the team about suitability before booking.',
    benefits: ['Wellness lounge', 'Personal guidance', 'Comfort-first care'],
    icon: Leaf,
    tone: 'sand',
  },
]

const timeSlots = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00']
const navItems = [
  ['About Us', '#about'],
  ['Services', '#services'],
  ['Book Appointment', '/book'],
  ['Patient Dashboard', '/dashboard'],
  ['Blog', '#journal'],
  ['Contact', '#contact'],
]

type AppointmentStatus = 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed'
type Appointment = {
  id: string
  name: string
  email: string
  service: string
  therapist: string
  date: string
  time: string
  session: string
  status: AppointmentStatus
}

function formatDate(date: string) {
  if (!date) return 'Date to be selected'
  return new Intl.DateTimeFormat('en-ZA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${date}T12:00:00`))
}

function BrandMark() {
  return (
    <a href="#home" className="brand" aria-label="Osana Wellness home">
      <span className="brand-mark" aria-hidden="true"><Leaf size={19} strokeWidth={1.7} /></span>
      <span className="brand-copy">
        <span className="brand-name">osana</span>
        <span className="brand-caption">PSYCHOLOGICAL & WELLNESS CENTRE</span>
      </span>
    </a>
  )
}

function DemoNotice() {
  return (
    <div className="demo-notice" role="note">
      <ShieldCheck size={17} aria-hidden="true" />
      <p><strong>Your privacy matters.</strong> Use the secure patient space for appointment requests. This website contact preview does not transmit or save messages; please contact Osana directly for assistance.</p>
    </div>
  )
}

export function OsanaWellness() {
  const router = useRouter()
  const [bookingOpen, setBookingOpen] = useState(false)
  const [bookingService, setBookingService] = useState('')
  const [bookingDate, setBookingDate] = useState('')
  const [bookingError, setBookingError] = useState('')
  const [bookingComplete, setBookingComplete] = useState<Appointment | null>(null)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [contactPreview, setContactPreview] = useState(false)
  const [adminQuery, setAdminQuery] = useState('')
  const [adminDate, setAdminDate] = useState('')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [reschedulingId, setReschedulingId] = useState<string | null>(null)
  const [rescheduleError, setRescheduleError] = useState('')

  const activeAppointments = useMemo(() => appointments.filter((appointment) => appointment.status !== 'Cancelled'), [appointments])
  const uniquePatients = new Set(activeAppointments.map((appointment) => appointment.email.toLowerCase())).size
  const visibleAdminAppointments = useMemo(() => appointments.filter((appointment) => {
    const matchesQuery = `${appointment.name} ${appointment.email} ${appointment.service}`.toLowerCase().includes(adminQuery.toLowerCase())
    const matchesStatus = statusFilter === 'All statuses' || appointment.status === statusFilter
    const matchesDate = !adminDate || appointment.date === adminDate
    return matchesQuery && matchesStatus && matchesDate
  }), [adminDate, adminQuery, appointments, statusFilter])
  const servicePopularity = useMemo(() => services
    .map((service) => ({
      title: service.title,
      count: activeAppointments.filter((appointment) => appointment.service === service.title).length,
    }))
    .filter((service) => service.count > 0)
    .sort((first, second) => second.count - first.count), [activeAppointments])
  const maxServiceCount = Math.max(1, ...servicePopularity.map((service) => service.count))

  function openBooking(service = '') {
    const query = service ? `?service=${encodeURIComponent(service)}` : ''
    window.location.assign(`/book${query}`)
    setMobileNavOpen(false)
  }

  function updateAppointmentStatus(id: string, status: AppointmentStatus) {
    setAppointments((current) => current.map((appointment) => appointment.id === id ? { ...appointment, status } : appointment))
  }

  function saveReschedule(event: FormEvent<HTMLFormElement>, appointmentId: string) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const date = String(form.get('reschedule-date'))
    const time = String(form.get('reschedule-time'))
    const conflict = appointments.some((appointment) =>
      appointment.id !== appointmentId &&
      appointment.status !== 'Cancelled' &&
      appointment.date === date &&
      appointment.time === time,
    )
    if (conflict) {
      setRescheduleError('That preview time is already reserved. Choose another slot.')
      return
    }
    setAppointments((current) => current.map((appointment) => appointment.id === appointmentId ? { ...appointment, date, time } : appointment))
    setRescheduleError('')
    setReschedulingId(null)
  }

  function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const draft: Appointment = {
      id: `OS-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      name: String(form.get('name')),
      email: String(form.get('email')),
      service: String(form.get('service')),
      therapist: String(form.get('therapist')),
      date: String(form.get('date')),
      time: String(form.get('time')),
      session: String(form.get('session')),
      status: 'Pending',
    }
    const duplicate = appointments.some((appointment) =>
      appointment.status !== 'Cancelled' &&
      appointment.email.toLowerCase() === draft.email.toLowerCase() &&
      appointment.date === draft.date &&
      appointment.time === draft.time,
    )
    if (duplicate) {
      setBookingError('A preview request already uses this email, date and time. Choose another slot.')
      return
    }
    setBookingError('')
    setAppointments((current) => [...current, draft])
    setBookingComplete(draft)
  }

  function submitContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setContactPreview(true)
  }

  return (
    <main id="home">
      <div className="topline"><span>A little more room to feel like yourself.</span><a href="#contact">We&apos;re here to listen <ArrowUpRight size={13} /></a></div>
      <header className="site-header">
        <div className="header-inner">
          <BrandMark />
          <nav className="desktop-nav" aria-label="Main navigation">
            <a href="#home" className="active-link">Home</a>
            {navItems.map(([label, href]) => <a href={href} key={label}>{label}</a>)}
          </nav>
          <button className="mobile-menu-toggle" type="button" aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileNavOpen} onClick={() => setMobileNavOpen((open) => !open)}>
            {mobileNavOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <Link href="/auth/login" className="header-account-link">Patient sign in</Link>
          <button type="button" className="button button-primary header-cta" onClick={() => openBooking()}>
            Book a session <ArrowUpRight size={16} />
          </button>
        </div>
        {mobileNavOpen && (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            <a href="#home" onClick={() => setMobileNavOpen(false)}>Home</a>
            {navItems.map(([label, href]) => <a href={href} key={label} onClick={() => setMobileNavOpen(false)}>{label}</a>)}
          </nav>
        )}
      </header>

      <section className="hero-section" aria-labelledby="hero-heading">
        <div className="hero-copy">
          <span className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> YOUR WELLBEING, HELD WITH CARE</span>
          <h1 id="hero-heading">A softer place to start <em>feeling like you.</em></h1>
          <p>Life can ask a lot of us. Find a calm, confidential space to pause, untangle what&apos;s on your mind and take your next step with support.</p>
          <div className="hero-actions">
            <button type="button" className="button button-green" onClick={() => openBooking()}>Book an appointment <ArrowRight size={17} /></button>
            <a href="#services" className="text-link text-link-light">Explore our services <ArrowDownRight size={16} /></a>
          </div>
          <div className="hero-proof"><span className="proof-mark"><Heart size={15} /></span><span>Thoughtful support, at your pace.</span><span className="proof-separator" /><span>In-person & online</span></div>
        </div>
        <div className="hero-visual">
          <div className="hero-photo-frame">
            <Image src="/images/osana-hero.png" alt="A sunlit, welcoming counselling room with a sofa and leafy plants" fill priority sizes="(max-width: 800px) 100vw, 51vw" className="hero-photo" />
            <div className="photo-note"><span className="photo-note-icon"><Leaf size={17} /></span><span><strong>Space to breathe</strong><small>Support that starts with you</small></span></div>
          </div>
          <div className="hero-side-label">A LITTLE MORE WELLNESS, EVERY DAY</div>
          <span className="hero-orbit orbit-one" aria-hidden="true" /><span className="hero-orbit orbit-two" aria-hidden="true" />
        </div>
        <div className="hero-bottomline"><span>01 — 03</span><span className="hero-bottom-rule" /><span>BEGIN WHERE YOU ARE</span></div>
      </section>

      <div className="trust-strip" aria-label="Osana care values">
        <span><ShieldCheck size={17} /> Confidential by nature</span><span><Heart size={17} /> Compassion first</span><span><Video size={17} /> Flexible ways to meet</span><span><Sprout size={17} /> Your pace, your path</span>
      </div>

      <section className="intro-section section-pad" id="about" aria-labelledby="about-heading">
        <div className="section-label"><span className="label-line" /> A GOOD PLACE TO BEGIN</div>
        <div className="intro-grid">
          <div><h2 id="about-heading">You don&apos;t have to <span>figure it all out</span> on your own.</h2></div>
          <div className="intro-copy"><p>Asking for support can be a big first step. At Osana, we meet you with warmth, careful listening and a belief that wellbeing looks different for everyone.</p><p>There&apos;s no perfect way to begin. Just a conversation, at a pace that feels comfortable for you.</p><a className="text-link" href="#contact">Get to know Osana <ArrowRight size={16} /></a></div>
        </div>
        <div className="values-row">
          <article className="value-item"><span className="value-number">01</span><h3>Come as you are</h3><p>No judgement. Just a welcoming space to say what you need to say.</p></article>
          <article className="value-item"><span className="value-number">02</span><h3>Find your own pace</h3><p>We&apos;ll work with you, not rush you. Your story sets the pace.</p></article>
          <article className="value-item"><span className="value-number">03</span><h3>Take one next step</h3><p>Small steps count. We&apos;ll help you find a way forward that feels possible.</p></article>
        </div>
      </section>

      <section className="services-section section-pad" id="services" aria-labelledby="services-heading">
        <div className="section-label section-label-light"><span className="label-line" /> CARE THAT MEETS YOU HERE</div>
        <div className="services-heading-row"><div><h2 id="services-heading">Support for the <em>whole you.</em></h2><p>Explore the kinds of care we offer. Not sure where to start? We can help you find your fit.</p></div><button type="button" className="button button-outline-light" onClick={() => openBooking()}>Let&apos;s talk it through <ArrowUpRight size={16} /></button></div>
        <div className="services-grid">
          {services.map((service, index) => {
            const Icon = service.icon
            return <article className="service-card" key={service.title}>
              <div className="service-card-top"><span className={`service-icon icon-${service.tone}`}><Icon size={21} strokeWidth={1.7} /></span><span className="service-index">0{index + 1}</span></div>
              <h3>{service.title}</h3><p>{service.description}</p>
              <div className="benefit-list">{service.benefits.map((benefit) => <span key={benefit}>{benefit}</span>)}</div>
              <button type="button" className="card-link" onClick={() => openBooking(service.title)}>Book this service <ArrowRight size={15} /></button>
            </article>
          })}
        </div>
      </section>

      <section className="approach-section section-pad" aria-labelledby="approach-heading">
        <div className="approach-intro"><div className="section-label"><span className="label-line" /> TAKING THE FIRST STEP</div><h2 id="approach-heading">It starts with a <em>conversation.</em></h2><p>You don&apos;t need to have the right words. We&apos;ll take it from there, together.</p></div>
        <div className="steps-list">
          <article className="step-item"><span className="step-count">01</span><div><h3>Choose a time that works</h3><p>Tell us a little about what you&apos;re looking for and how you&apos;d like to meet.</p></div><CalendarDays size={21} /></article>
          <article className="step-item"><span className="step-count">02</span><div><h3>We&apos;ll be in touch</h3><p>Our team can help confirm your appointment and answer your questions.</p></div><MessageCircle size={21} /></article>
          <article className="step-item"><span className="step-count">03</span><div><h3>Begin at your own pace</h3><p>There&apos;s no pressure to have it all figured out before you arrive.</p></div><Sprout size={21} /></article>
        </div>
      </section>

      <section className="booking-banner" id="book" aria-labelledby="booking-heading">
        <div className="booking-banner-text"><span className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> WHEN YOU&apos;RE READY</span><h2 id="booking-heading">Your first step can be a small one.</h2><p>Start with a conversation. We&apos;ll help you find a time and kind of support that feels right.</p></div>
        <button type="button" className="button button-green booking-banner-button" onClick={() => openBooking()}>Find a time <ArrowRight size={17} /></button>
        <span className="banner-flower" aria-hidden="true"><Sprout size={112} strokeWidth={0.8} /></span>
      </section>

      <section className="dashboard-section section-pad" id="patient-dashboard" aria-labelledby="patient-heading" hidden>
        <div className="section-label"><span className="label-line" /> YOUR SPACE, AT A GLANCE</div>
        <div className="dashboard-heading-row"><div><h2 id="patient-heading">Your care, <em>in one place.</em></h2><p>A first look at the patient space for appointments and next steps.</p></div><span className="preview-pill"><span /> Preview workspace</span></div>
        <DemoNotice />
        <div className="dashboard-preview">
          <aside className="preview-sidebar"><div className="preview-user"><span className="preview-avatar">O</span><span><strong>Patient space</strong><small>Example workspace</small></span></div><span className="preview-nav-active"><CalendarDays size={16} /> Appointments</span><span className="preview-nav-item"><Heart size={16} /> My details</span><span className="preview-nav-item"><MessageCircle size={16} /> Messages</span><div className="preview-sidebar-bottom"><ShieldCheck size={15} /> Private care, always</div></aside>
          <div className="preview-content"><div className="preview-welcome"><div><span className="mini-label">YOUR APPOINTMENTS</span><h3>A little space for you.</h3></div><button type="button" className="button button-primary button-small" onClick={() => openBooking()}>Request a session <ArrowRight size={14} /></button></div>
            {appointments.length ? <div className="appointment-list">{appointments.map((appointment) => <div className="appointment-row" key={appointment.id}><span className="appointment-date"><strong>{new Date(`${appointment.date}T12:00:00`).toLocaleDateString('en-ZA', { day: '2-digit' })}</strong><small>{new Date(`${appointment.date}T12:00:00`).toLocaleDateString('en-ZA', { month: 'short' })}</small></span><span className="appointment-detail"><strong>{appointment.service}</strong><small>{formatDate(appointment.date)} · {appointment.time} · {appointment.session}</small></span><span className={`status-badge status-${appointment.status.toLowerCase()}`}>{appointment.status}</span><button className="quiet-icon-button" type="button" title="Cancel preview booking" aria-label={`Cancel ${appointment.service} preview booking`} onClick={() => updateAppointmentStatus(appointment.id, 'Cancelled')}><X size={16} /></button></div>)}</div> : <div className="dashboard-empty"><span className="empty-icon"><CalendarDays size={21} /></span><strong>Your next step starts here.</strong><p>Your appointment requests will appear here in this preview.</p><button type="button" className="text-link" onClick={() => openBooking()}>Request your first session <ArrowRight size={15} /></button></div>}
          </div>
        </div>
      </section>

      <section className="journal-section section-pad" id="journal" aria-labelledby="journal-heading">
        <div className="section-label"><span className="label-line" /> NOTES FOR THE JOURNEY</div>
        <div className="journal-heading-row"><div><h2 id="journal-heading">A few thoughts on <em>feeling well.</em></h2><p>Gentle reminders and practical ideas for everyday wellbeing.</p></div><span className="journal-note">A quiet corner of the internet</span></div>
        <div className="journal-grid">
          <article className="journal-card journal-feature"><div className="journal-art art-leaf"><span className="art-circle"><Sprout size={46} strokeWidth={1.2} /></span><span className="article-category">WELLBEING</span></div><div className="journal-body"><span className="article-meta">5 MIN READ <span /> MAKING SPACE</span><h3>What if rest didn&apos;t have to be earned?</h3><p>A gentle reminder that pausing can be a part of moving forward, too.</p><a href="#contact" className="card-link">Read the reflection <ArrowRight size={15} /></a></div></article>
          <article className="journal-card"><div className="journal-art art-sun"><span className="art-circle"><Heart size={42} strokeWidth={1.2} /></span><span className="article-category">SELF-KINDNESS</span></div><div className="journal-body"><span className="article-meta">4 MIN READ <span /> SMALL STEPS</span><h3>A kinder way to talk to yourself</h3><p>Small shifts in your inner voice can make a little more room to breathe.</p><a href="#contact" className="card-link">Read the reflection <ArrowRight size={15} /></a></div></article>
          <article className="journal-card"><div className="journal-art art-water"><span className="art-circle"><MessageCircle size={42} strokeWidth={1.2} /></span><span className="article-category">CONNECTION</span></div><div className="journal-body"><span className="article-meta">6 MIN READ <span /> EVERYDAY LIFE</span><h3>How to begin a conversation about support</h3><p>You don&apos;t need a perfect opening line. Here are a few places to start.</p><a href="#contact" className="card-link">Read the reflection <ArrowRight size={15} /></a></div></article>
        </div>
      </section>

      <section className="admin-section section-pad" id="admin-dashboard" aria-labelledby="admin-heading" hidden>
        <div className="admin-heading-row"><div><div className="section-label"><span className="label-line" /> TEAM WORKSPACE CONCEPT</div><h2 id="admin-heading">A clearer view of <em>every next step.</em></h2></div><span className="preview-pill"><span /> Non-secure prototype</span></div>
        <DemoNotice />
        <div className="admin-dashboard">
          <div className="admin-topbar"><div><span className="mini-label">OSANA · TEAM VIEW</span><h3>Appointment overview</h3></div><span className="today-label"><CalendarDays size={15} /> Live preview</span></div>
          <div className="admin-stats"><article><span>Total patients <UsersRound size={16} /></span><strong>{uniquePatients}</strong><small>From bookings in this tab</small></article><article><span>Appointments <CalendarDays size={16} /></span><strong>{appointments.length}</strong><small>Temporary preview records</small></article><article><span>Upcoming <Clock3 size={16} /></span><strong>{appointments.filter((item) => item.status === 'Pending' || item.status === 'Confirmed').length}</strong><small>Pending or confirmed</small></article><article><span>Completed <Check size={16} /></span><strong>{appointments.filter((item) => item.status === 'Completed').length}</strong><small>Marked in this tab</small></article></div>
          <div className="admin-list-head"><div><h4>Appointment requests</h4><span>{appointments.length} in this preview</span></div><div className="admin-filters"><label className="sr-only" htmlFor="booking-search">Search preview appointments</label><input id="booking-search" type="search" placeholder="Search appointments" value={adminQuery} onChange={(event) => setAdminQuery(event.target.value)} /><label className="sr-only" htmlFor="date-filter">Filter by appointment date</label><input id="date-filter" type="date" value={adminDate} onChange={(event) => setAdminDate(event.target.value)} /><label className="sr-only" htmlFor="status-filter">Filter by status</label><select id="status-filter" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option><option>Pending</option><option>Confirmed</option><option>Cancelled</option><option>Completed</option></select></div></div>
          {visibleAdminAppointments.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Patient</th><th>Service</th><th>Date & time</th><th>Status</th><th>Preview actions</th></tr></thead><tbody>{visibleAdminAppointments.map((appointment) => <Fragment key={appointment.id}><tr><td><strong>{appointment.name}</strong><small>{appointment.email}</small></td><td>{appointment.service}</td><td>{formatDate(appointment.date)}<small>{appointment.time} · {appointment.session}</small></td><td><span className={`status-badge status-${appointment.status.toLowerCase()}`}>{appointment.status}</span></td><td><div className="row-actions"><button type="button" onClick={() => updateAppointmentStatus(appointment.id, 'Confirmed')}>Confirm</button><button type="button" onClick={() => updateAppointmentStatus(appointment.id, 'Completed')}>Complete</button><button type="button" onClick={() => updateAppointmentStatus(appointment.id, 'Cancelled')}>Cancel</button><button type="button" aria-expanded={reschedulingId === appointment.id} onClick={() => { setReschedulingId(reschedulingId === appointment.id ? null : appointment.id); setRescheduleError('') }}>Reschedule</button></div></td></tr>{reschedulingId === appointment.id && <tr key={`${appointment.id}-reschedule`}><td colSpan={5}><form className="reschedule-form" onSubmit={(event) => saveReschedule(event, appointment.id)}><label>New date<input name="reschedule-date" type="date" min={new Date().toISOString().slice(0, 10)} defaultValue={appointment.date} required /></label><label>New time<select name="reschedule-time" defaultValue={appointment.time} required>{timeSlots.map((time) => <option key={time}>{time}</option>)}</select></label><button type="submit">Save preview change</button><button type="button" onClick={() => setReschedulingId(null)}>Keep current time</button>{rescheduleError && <span className="booking-error" role="alert">{rescheduleError}</span>}</form></td></tr>}</Fragment>)}</tbody></table></div> : <div className="admin-empty"><CalendarDays size={19} /><span>{appointments.length ? 'No preview bookings match those filters.' : 'New preview bookings will appear here.'}</span></div>}
          <section className="service-popularity" aria-labelledby="service-popularity-heading"><h4 id="service-popularity-heading">Service popularity <span>active preview requests</span></h4>{servicePopularity.length ? servicePopularity.slice(0, 4).map((service) => <div className="popularity-row" key={service.title}><span>{service.title}</span><span className="popularity-track"><span style={{ width: `${(service.count / maxServiceCount) * 100}%` }} /></span><strong>{service.count}</strong></div>) : <p>Service insights appear after sample requests are added in this tab.</p>}</section>
        </div>
      </section>

      <section className="contact-section section-pad" id="contact" aria-labelledby="contact-heading">
        <div className="contact-intro"><div className="section-label"><span className="label-line" /> WE&apos;RE HERE WHEN YOU&apos;RE READY</div><h2 id="contact-heading">Start with <em>hello.</em></h2><p>Questions about finding the right kind of support? Call, email or message Osana directly, or request a session and find a place to begin.</p><div className="contact-detail"><span><Clock3 size={17} /></span><div><strong>Office hours</strong><small>Mon–Fri · 09:00–18:00<br />Sat · 10:00–16:00 · Sun · Closed</small></div></div><div className="contact-detail"><span><MapPin size={17} /></span><div><strong>The Pink House, ERF 397</strong><small>Park Drive, Lusikisiki, behind Ingquza Hill Municipality</small></div></div><div className="contact-quick-links"><a href="tel:+27656846304"><Phone size={15} /> +27 (0)65 684 6304</a><a href="mailto:info@osanawellness.co.za"><MessageCircle size={15} /> info@osanawellness.co.za</a><a className="whatsapp-link" href="https://wa.me/27656846304?text=Hello%20Osana%2C%20I%27d%20like%20to%20ask%20about%20support." target="_blank" rel="noreferrer"><MessageCircle size={15} /> WhatsApp Osana <ArrowUpRight size={13} /></a></div><a href="https://www.osanawellness.co.za" target="_blank" rel="noreferrer" className="text-link">Visit osanawellness.co.za <ArrowUpRight size={15} /></a></div>
        <div className="contact-map"><iframe title="Google Maps location for Osana Wellness in Lusikisiki" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=The%20Pink%20House%20ERF%20397%20Park%20Drive%20Lusikisiki%20South%20Africa&z=15&output=embed" /></div>
        <div className="contact-form-card"><div className="contact-form-heading"><span className="contact-icon"><MessageCircle size={19} /></span><div><h3>Send us a note</h3><p>A low-pressure first hello.</p></div></div>{contactPreview ? <div className="contact-feedback" role="status"><span className="feedback-check"><Check size={18} /></span><strong>Thanks for stopping by.</strong><p>This preview doesn&apos;t send messages. Please use the official Osana website to contact the team.</p><a href="https://www.osanawellness.co.za" target="_blank" rel="noreferrer" className="text-link">Go to Osana&apos;s website <ArrowUpRight size={15} /></a></div> : <form className="contact-form" onSubmit={submitContact}><DemoNotice /><label>Your name<input name="contact-name" type="text" placeholder="How should we address you?" required /></label><label>Email address<input name="contact-email" type="email" placeholder="you@example.com" required /></label><label>What&apos;s on your mind?<textarea name="contact-message" placeholder="Share only what you feel comfortable sharing." rows={4} required /></label><button className="button button-primary" type="submit">Preview this message <ArrowRight size={16} /></button></form>}</div>
      </section>

      <footer className="site-footer"><div className="footer-main"><div className="footer-brand-column"><BrandMark /><p>Thoughtful psychological and wellness support, for wherever life finds you.</p><a href="https://www.osanawellness.co.za" target="_blank" rel="noreferrer" className="footer-external">Official website <ArrowUpRight size={14} /></a></div><div className="footer-link-column"><span>EXPLORE</span><a href="#about">About Osana</a><a href="#services">Our services</a><a href="#journal">Wellbeing notes</a></div><div className="footer-link-column"><span>YOUR NEXT STEP</span><button type="button" onClick={() => openBooking()}>Book an appointment</button><a href="/dashboard">Patient dashboard</a><a href="#contact">Contact</a></div><div className="footer-note"><span className="footer-leaf"><Leaf size={18} /></span><p>There&apos;s no perfect way to begin. We&apos;ll meet you where you are.</p></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Osana Wellness. A softer place to begin.</span><span>In an emergency, contact local emergency services.</span></div></footer>

      {bookingOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setBookingOpen(false) }}>
        <section className="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-modal-title" onKeyDown={(event) => { if (event.key === 'Escape') { setBookingOpen(false); return } if (event.key === 'Tab') { const focusable = event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]'); const first = focusable[0]; const last = focusable[focusable.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() } } }}>
          <button type="button" className="modal-close" aria-label="Close appointment request" onClick={() => setBookingOpen(false)}><X size={19} /></button>
          {bookingComplete ? <div className="booking-success" role="status"><span className="success-icon"><Check size={28} /></span><span className="mini-label">REQUEST PREVIEWED</span><h2 id="booking-modal-title">One small step. <em>Well done.</em></h2><p>Your example request is visible in the patient and team previews on this page. It has not been sent or saved to Osana.</p><div className="confirmation-card"><span>REFERENCE</span><strong>{bookingComplete.id}</strong><span>SESSION</span><strong>{bookingComplete.service}</strong><span>WHEN</span><strong>{formatDate(bookingComplete.date)} · {bookingComplete.time}</strong><span>STATUS</span><strong><span className="status-badge status-pending">Pending preview</span></strong></div><button type="button" className="button button-primary success-button" onClick={() => setBookingOpen(false)}>Back to Osana <ArrowRight size={16} /></button></div> : <>
            <div className="modal-heading"><span className="mini-label">A PLACE TO BEGIN</span><h2 id="booking-modal-title">Request an <em>appointment.</em></h2><p>Share a few details to preview the booking flow. Your information stays in this tab only; please don&apos;t use real or sensitive details.</p></div>
            <DemoNotice />
            <form className="booking-form" onSubmit={submitBooking}>
              <fieldset className="form-section"><legend>About you</legend><div className="form-grid"><label className="form-span-two">Full name<input name="name" autoFocus autoComplete="off" placeholder="e.g. Alex Example" required /></label><label>Email address<input name="email" type="email" autoComplete="off" placeholder="alex@example.com" required /></label><label>Mobile number<input name="phone" type="tel" autoComplete="off" pattern="[+0-9() -]{7,20}" placeholder="+27 00 000 0000" required /></label><label>Date of birth<input name="dob" type="date" max={new Date().toISOString().slice(0, 10)} required /></label><label>Gender <span className="optional-label">optional</span><select name="gender" defaultValue="Prefer not to say"><option>Prefer not to say</option><option>Woman</option><option>Man</option><option>Non-binary</option><option>Self-describe</option></select></label></div></fieldset>
              <fieldset className="form-section"><legend>Your appointment</legend><div className="form-grid"><label className="form-span-two">Service required<select name="service" value={bookingService} onChange={(event) => { setBookingService(event.target.value); setBookingError('') }} required><option value="" disabled>Select a service</option>{services.map((service) => <option key={service.title}>{service.title}</option>)}</select></label><label className="form-span-two">Preferred therapist<select name="therapist" defaultValue="No preference"><option>No preference</option><option>Please recommend someone</option></select></label><label>Preferred date<input name="date" type="date" min={new Date().toISOString().slice(0, 10)} required onChange={(event) => { const nextDate = event.currentTarget.value; setBookingDate(nextDate); setBookingError(''); const form = event.currentTarget.form; if (form) { const selected = form.querySelector<HTMLInputElement>('input[name="time"]:checked'); if (selected && appointments.some((item) => item.date === nextDate && item.time === selected.value && item.status !== 'Cancelled')) selected.checked = false } }} /></label><label>Session type<select name="session" defaultValue="In person"><option>In person</option><option>Online</option></select></label>              <div className="form-span-two"><span className="field-label">Preferred time</span><div className="time-slot-grid">{timeSlots.map((time) => {
                const booked = appointments.some((appointment) => appointment.date === bookingDate && appointment.time === time && appointment.status !== 'Cancelled')
                const closedSunday = bookingDate && new Date(`${bookingDate}T12:00:00`).getDay() === 0
                return <label key={time} className={`time-slot${booked || closedSunday ? ' time-slot-disabled' : ''}`}><input type="radio" name="time" value={time} disabled={!bookingDate || Boolean(closedSunday) || booked} required /><span>{time}{booked && <small>Busy</small>}</span></label>
              })}</div><p className="time-help">{bookingDate && new Date(`${bookingDate}T12:00:00`).getDay() === 0 ? 'Osana is closed on Sundays. Please choose another date.' : 'Choose a date to see available preview times.'}</p></div><label className="form-span-two">Notes / reason for visit <span className="optional-label">optional — keep this general in the preview</span><textarea name="notes" rows={3} placeholder="A sentence about what kind of support you are looking for." /></label></div></fieldset>

              {bookingError && <p className="booking-error" role="alert">{bookingError}</p>}<button type="submit" className="button button-primary booking-submit">Review request <ArrowRight size={16} /></button><p className="form-privacy-note"><ShieldCheck size={14} /> Preview only. Nothing here is transmitted or stored securely.</p>
            </form>
          </>}
        </section>
      </div>}
    </main>
  )
}

export default OsanaWellness
