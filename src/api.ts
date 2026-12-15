/**
 * Data layer. With VITE_API_URL set it talks to the FastAPI backend of
 * clinic-assistant-bot; without it, it uses in-browser demo data so the
 * dashboard can be deployed as a static site.
 */
import { doctors as mockDoctors, generateAppointments, generateQuestions } from './data/mock'
import { addDays, toISODate } from './lib/format'
import type { Appointment, AppointmentFilters, Doctor, Question, Stats, Status } from './types'

const API_URL = import.meta.env.VITE_API_URL as string | undefined
const API_KEY = import.meta.env.VITE_API_KEY as string | undefined

export const isDemo = !API_URL

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(API_KEY ? { 'X-API-Key': API_KEY } : {}),
      ...init?.headers,
    },
  })
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  return res.json() as Promise<T>
}

function query(params: Record<string, string | number | undefined>) {
  const q = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') q.set(k, String(v))
  const s = q.toString()
  return s ? `?${s}` : ''
}

// ---------- demo backend ----------

const demo = {
  appointments: generateAppointments(),
  questions: generateQuestions(),
}

const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms))

function demoStats(days: number): Stats {
  const since = toISODate(addDays(new Date(), -(days - 1)))
  const inPeriod = demo.appointments.filter((a) => a.starts_at.slice(0, 10) >= since)
  const active = inPeriod.filter((a) => a.status !== 'cancelled')

  const byDay = new Map<string, number>()
  for (const a of active) byDay.set(a.starts_at.slice(0, 10), (byDay.get(a.starts_at.slice(0, 10)) ?? 0) + 1)

  const byStatus: Partial<Record<Status, number>> = {}
  for (const a of inPeriod) byStatus[a.status] = (byStatus[a.status] ?? 0) + 1

  const byDoctor = mockDoctors
    .map((d) => {
      const mine = active.filter((a) => a.doctor_id === d.id)
      return {
        name: d.name,
        specialty: d.specialty,
        total: mine.length,
        revenue: mine.filter((a) => a.status === 'done').length * d.price,
      }
    })
    .sort((a, b) => b.total - a.total)

  const qs = demo.questions.filter((q) => q.created_at.slice(0, 10) >= since)
  const escalated = qs.filter((q) => q.escalated).length

  return {
    period_days: days,
    by_day: [...byDay.entries()].sort().map(([day, total]) => ({ day, total })),
    by_status: byStatus,
    by_doctor: byDoctor,
    questions: { total: qs.length, escalated, answered_by_ai: qs.length - escalated },
  }
}

// ---------- public API ----------

export async function getDoctors(): Promise<Doctor[]> {
  if (isDemo) return delay().then(() => mockDoctors)
  return request('/api/doctors')
}

export async function getStats(days = 14): Promise<Stats> {
  if (isDemo) return delay().then(() => demoStats(days))
  return request(`/api/stats${query({ days })}`)
}

export async function getAppointments(filters: AppointmentFilters = {}): Promise<Appointment[]> {
  if (isDemo) {
    await delay()
    return demo.appointments.filter(
      (a) =>
        (!filters.day || a.starts_at.startsWith(filters.day)) &&
        (!filters.status || a.status === filters.status) &&
        (!filters.doctor_id || a.doctor_id === filters.doctor_id),
    )
  }
  return request(`/api/appointments${query({ ...filters })}`)
}

export async function updateStatus(id: number, status: Status): Promise<void> {
  if (isDemo) {
    await delay(150)
    const a = demo.appointments.find((x) => x.id === id)
    if (a) a.status = status
    return
  }
  await request(`/api/appointments/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) })
}

export async function getQuestions(escalatedOnly = false): Promise<Question[]> {
  if (isDemo) return delay().then(() => demo.questions.filter((q) => !escalatedOnly || q.escalated))
  return request(`/api/questions${query({ escalated: escalatedOnly ? 'true' : undefined })}`)
}
