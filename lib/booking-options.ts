export const bookingServices = [
  'Individual counselling',
  'Couples & marriage counselling',
  'Trauma & grief support',
  'Personal development & wellness',
  'Adolescent & youth counselling',
  'Corporate mental health',
  'IV Drip Bar / Lounge',
] as const

export const bookingTimes = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00'] as const

export function southAfricaToday() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Johannesburg',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

export function formatAppointmentDate(date: string) {
  return new Intl.DateTimeFormat('en-ZA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Africa/Johannesburg',
  }).format(new Date(`${date}T12:00:00+02:00`))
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
