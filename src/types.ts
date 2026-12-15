export type Status = 'booked' | 'done' | 'cancelled' | 'no_show'

export interface Doctor {
  id: number
  name: string
  specialty: string
  price: number
  work_start: string
  work_end: string
  slot_minutes: number
  work_days: string
}

export interface Appointment {
  id: number
  starts_at: string // "2026-12-15T09:30"
  status: Status
  doctor_id: number
  doctor_name: string
  specialty: string
  price: number
  patient_tg_id: number
  patient_name: string
  phone: string
}

export interface Question {
  id: number
  patient_tg_id: number | null
  text: string
  answer: string | null
  escalated: number
  created_at: string
}

export interface Stats {
  period_days: number
  by_day: { day: string; total: number }[]
  by_status: Partial<Record<Status, number>>
  by_doctor: { name: string; specialty: string; total: number; revenue: number }[]
  questions: { total: number; escalated: number; answered_by_ai: number }
}

export interface AppointmentFilters {
  day?: string
  status?: Status
  doctor_id?: number
}
