import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { cookieOptions: { secure: process.env.NODE_ENV === 'production' } },
  )
}

export type BookingStatus = 'pending' | 'approved' | 'declined' | 'cancelled'

export type Booking = {
  id: string
  user_id: string
  contact_name: string
  contact_email: string
  contact_phone: string
  service: string
  therapist_preference: string
  appointment_date: string
  appointment_time: string
  session_type: 'in_person' | 'online'
  status: BookingStatus
  created_at: string
  updated_at: string
}

export const bookingServices = [
  'Individual counselling',
  'Couples & marriage counselling',
  'Trauma & grief support',
  'Personal development & wellness',
  'Adolescent & youth counselling',
  'Corporate mental health',
  'IV Drip Bar / Lounge',
] as const

export const bookingTimeSlots = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00'] as const

export function formatBookingDate(date: string) {
  return new Intl.DateTimeFormat('en-ZA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Africa/Johannesburg',
  }).format(new Date(`${date}T12:00:00+02:00`))
}

export function formatBookingTime(time: string) {
  return time.slice(0, 5)
}

export function bookingStatusLabel(status: BookingStatus) {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

export function localBookingDate() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg' }).format(new Date())
}

export function safeNextPath(value: string | null, fallback = '/dashboard') {
  return value?.startsWith('/') && !value.startsWith('//') ? value : fallback
}

export function authRedirectUrl() {
  return process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`
}

export function friendlyAuthError(code: string | undefined, fallback: string) {
  if (code === 'invalid_credentials' || code === 'user_not_found') return 'The email or password is not correct.'
  if (code === 'email_not_confirmed') return 'Please confirm your email using the link we sent before signing in.'
  if (code === 'weak_password') return 'Choose a stronger password with at least 8 characters.'
  if (code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit') return 'Too many attempts. Please wait a little and try again.'
  if (code === 'email_address_invalid') return 'Enter a valid email address.'
  if (code === 'user_already_exists') return 'An account may already exist for that email. Try signing in or resetting your password.'
  return fallback
}

export function isBookingConflict(code: string | undefined) {
  return code === '23505'
}

export const bookingSelect = 'id,user_id,contact_name,contact_email,contact_phone,service,therapist_preference,appointment_date,appointment_time,session_type,status,created_at,updated_at'

export function statusTone(status: BookingStatus) {
  return `status-${status}`
}

export function authNameFromMetadata(metadata: Record<string, unknown> | undefined, email: string) {
  const name = metadata?.full_name
  return typeof name === 'string' && name.trim() ? name.trim() : email.split('@')[0] ?? 'there'
}

export function normalizedEmail(value: string) {
  return value.trim().toLowerCase()
}

export function isValidPhone(value: string) {
  return /^[+0-9()\s-]{7,30}$/.test(value.trim())
}

export function isValidBookingDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T12:00:00+02:00`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function isSunday(value: string) {
  return new Date(`${value}T12:00:00+02:00`).getDay() === 0
}

export function bookingSessionLabel(session: Booking['session_type']) {
  return session === 'online' ? 'Online session' : 'In person'
}

export function bookingReference(id: string) {
  return id.slice(0, 8).toUpperCase()
}

export function bookingErrorMessage(message: string) {
  if (message.includes('bookings_active_slot_unique_idx') || message.includes('duplicate key')) {
    return 'That time has just been requested. Please choose another available time.'
  }
  return 'We could not save your request right now. Please try again.'
}

export function authActionRedirect(next: string) {
  return `/auth/callback?next=${encodeURIComponent(safeNextPath(next))}`
}

export const defaultTherapistPreference = 'No preference'

export function isFutureBookingDate(date: string) {
  return isValidBookingDate(date) && date >= localBookingDate() && !isSunday(date)
}

export function isBookingStatus(value: string): value is BookingStatus {
  return ['pending', 'approved', 'declined', 'cancelled'].includes(value)
}

export function isSessionType(value: string): value is Booking['session_type'] {
  return value === 'in_person' || value === 'online'
}

export function cleanFormText(value: FormDataEntryValue | null, maxLength: number) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

export function bookingStatusDescription(status: BookingStatus) {
  switch (status) {
    case 'pending': return 'Your request is with our team.'
    case 'approved': return 'Your appointment has been approved.'
    case 'declined': return 'Please contact Osana to discuss another time.'
    case 'cancelled': return 'This request is no longer active.'
  }
}

export function statusBadgeClass(status: BookingStatus) {
  return `status-badge ${statusTone(status)}`
}

export function bookingHasPersonalData(booking: Booking) {
  return Boolean(booking.contact_email && booking.contact_phone)
}

export function userDisplayName(name: string | undefined, email: string) {
  return name?.trim() || email.split('@')[0] || 'there'
}

export function formatStatus(status: BookingStatus) {
  return bookingStatusLabel(status)
}

export function statusSortOrder(status: BookingStatus) {
  return status === 'pending' ? 0 : status === 'approved' ? 1 : status === 'declined' ? 2 : 3
}

export function isActiveStatus(status: BookingStatus) {
  return status === 'pending' || status === 'approved'
}

export function bookingDateTime(date: string, time: string) {
  return `${formatBookingDate(date)} · ${formatBookingTime(time)}`
}

export function emailRedirectTarget() {
  return `${window.location.origin}/auth/callback`
}

export function authRedirectTarget() {
  return process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || emailRedirectTarget()
}

export function isAllowedService(value: string) {
  return bookingServices.some((service) => service === value)
}

export function statusHelpText(status: BookingStatus) {
  return status === 'pending' ? 'Awaiting team review' : status === 'approved' ? 'Confirmed by Osana' : status === 'declined' ? 'Not approved' : 'Cancelled'
}

export function formatBookingCreatedAt(date: string) {
  return new Intl.DateTimeFormat('en-ZA', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Johannesburg' }).format(new Date(date))
}

export function getBookingContactName(booking: Booking) {
  return booking.contact_name || 'Patient'
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export function normalizeTime(value: string) {
  return value.slice(0, 5)
}

export function serverSafeError() {
  return 'Something went wrong. Please try again.'
}

export function getBookingStatusLabel(status: BookingStatus) {
  return bookingStatusLabel(status)
}

export function getBookingSessionLabel(session: Booking['session_type']) {
  return bookingSessionLabel(session)
}

export function getBookingDate(date: string) {
  return formatBookingDate(date)
}

export function getBookingTime(time: string) {
  return formatBookingTime(time)
}

export function getStatusTone(status: BookingStatus) {
  return statusTone(status)
}

export function validStatusTransition(status: BookingStatus) {
  return status === 'pending'
}

export function toDateInputValue(date: Date) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg' }).format(date)
}

export function getSafeNextPath(value: string | null) {
  return safeNextPath(value)
}

export function isWhitespaceOnly(value: string) {
  return value.trim().length === 0
}

export function bookingTimeSlotsForForm() {
  return [...bookingTimeSlots]
}

export function isBookingDateAvailable(value: string) {
  return isFutureBookingDate(value)
}

export function getFriendlyAuthError(code: string | undefined, fallback: string) {
  return friendlyAuthError(code, fallback)
}

export function getBookingRef(id: string) {
  return bookingReference(id)
}

export function validateBookingPhone(value: string) {
  return isValidPhone(value)
}

export function validateBookingService(value: string) {
  return isAllowedService(value)
}

export function validateBookingTime(value: string) {
  return bookingTimeSlots.some((slot) => slot === value)
}

export function validateSessionType(value: string) {
  return isSessionType(value)
}

export function validateEmail(value: string) {
  return isEmail(value)
}

export function trimFormValue(value: FormDataEntryValue | null, maxLength: number) {
  return cleanFormText(value, maxLength)
}

export function getBookingErrorMessage(message: string) {
  return bookingErrorMessage(message)
}

export function getBookingStatusDescription(status: BookingStatus) {
  return bookingStatusDescription(status)
}

export function getStatusBadgeClass(status: BookingStatus) {
  return statusBadgeClass(status)
}

export function getLocalBookingDate() {
  return localBookingDate()
}

export function isBookingSunday(value: string) {
  return isSunday(value)
}

export function getBookingSortOrder(status: BookingStatus) {
  return statusSortOrder(status)
}

export function isBookingActive(status: BookingStatus) {
  return isActiveStatus(status)
}

export function hasBookingPersonalData(booking: Booking) {
  return bookingHasPersonalData(booking)
}

export function getUserDisplayName(name: string | undefined, email: string) {
  return userDisplayName(name, email)
}

export function formatCreatedAt(date: string) {
  return formatBookingCreatedAt(date)
}

export function normalizationEmail(value: string) {
  return normalizedEmail(value)
}

export function getBookingDateTime(date: string, time: string) {
  return bookingDateTime(date, time)
}

export function getTherapistDefault() {
  return defaultTherapistPreference
}

export function isBookingSlotValid(value: string) {
  return validateBookingTime(value)
}

export function authRedirectForPath(next: string) {
  return authActionRedirect(next)
}

export function authRedirectHref() {
  return authRedirectUrl()
}

export function getBookingServices() {
  return [...bookingServices]
}

export function getBookingSlots() {
  return [...bookingTimeSlots]
}

export function canUserCancelBooking(status: BookingStatus) {
  return status === 'pending'
}

export function getDateMinimum() {
  return localBookingDate()
}

export function getSessionValue(session: Booking['session_type']) {
  return session
}
