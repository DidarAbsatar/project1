/**
 * Demo data, so the dashboard works on a static host without the backend.
 * It mirrors the seed of clinic-assistant-bot: same doctors and statuses.
 */
import type { Appointment, Doctor, Question, Status } from '../types'
import { addDays, toISODate } from '../lib/format'

export const doctors: Doctor[] = [
  { id: 1, name: 'Айгерим Сейткали', specialty: 'Терапевт', price: 8000, work_start: '09:00', work_end: '18:00', slot_minutes: 30, work_days: '0,1,2,3,4' },
  { id: 2, name: 'Ерлан Жумабаев', specialty: 'Кардиолог', price: 12000, work_start: '10:00', work_end: '17:00', slot_minutes: 30, work_days: '0,1,2,3,4' },
  { id: 3, name: 'Динара Абенова', specialty: 'Педиатр', price: 9000, work_start: '09:00', work_end: '18:00', slot_minutes: 30, work_days: '0,1,2,3,4,5' },
  { id: 4, name: 'Тимур Касымов', specialty: 'Стоматолог', price: 5000, work_start: '09:00', work_end: '18:00', slot_minutes: 60, work_days: '0,1,2,3,4' },
  { id: 5, name: 'Мадина Нурланова', specialty: 'Гинеколог', price: 11000, work_start: '09:00', work_end: '15:00', slot_minutes: 30, work_days: '0,1,2,3,4' },
]

const patients = [
  'Асель Тлеубаева', 'Нурсултан Беков', 'Камила Рахимова', 'Данияр Сарсенов', 'Алия Мукашева', 'Арман Кенжебаев',
  'Жанна Омарова', 'Ильяс Нурпеисов', 'Сабина Ермекова', 'Руслан Ахметов', 'Айжан Досова', 'Бекзат Жаксылыков',
]

// Small seeded random generator: the same demo data on every reload
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

function minutes(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

export function generateAppointments(today = new Date()): Appointment[] {
  const rand = rng(42)
  const result: Appointment[] = []
  const busy = new Set<string>() // a patient can't be at two doctors at once
  let id = 1

  for (let offset = -14; offset <= 7; offset++) {
    const day = addDays(today, offset)
    const weekday = (day.getDay() + 6) % 7 // Monday = 0, like in Python
    for (const doc of doctors) {
      if (!doc.work_days.split(',').includes(String(weekday))) continue
      const slots: string[] = []
      for (let t = minutes(doc.work_start); t + doc.slot_minutes <= minutes(doc.work_end); t += doc.slot_minutes) {
        slots.push(`${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`)
      }
      const count = 1 + Math.floor(rand() * Math.max(1, slots.length / 2))
      const picked = [...slots].sort(() => rand() - 0.5).slice(0, count).sort()
      for (const time of picked) {
        let status: Status = 'booked'
        if (offset < 0) {
          const r = rand()
          status = r < 0.8 ? 'done' : r < 0.88 ? 'no_show' : 'cancelled'
        } else if (rand() < 0.08) {
          status = 'cancelled'
        }
        let p = Math.floor(rand() * patients.length)
        while (busy.has(`${toISODate(day)}T${time}#${p}`)) p = (p + 1) % patients.length
        busy.add(`${toISODate(day)}T${time}#${p}`)
        result.push({
          id: id++,
          starts_at: `${toISODate(day)}T${time}`,
          status,
          doctor_id: doc.id,
          doctor_name: doc.name,
          specialty: doc.specialty,
          price: doc.price,
          patient_tg_id: 100000 + p,
          patient_name: patients[p],
          phone: `+7 70${p % 10} ${String(300 + p * 37).slice(0, 3)} ${String(10 + p * 7).slice(0, 2)} ${String(20 + p * 3).slice(0, 2)}`,
        })
      }
    }
  }
  return result.sort((a, b) => a.starts_at.localeCompare(b.starts_at))
}

const questionSamples: [string, string | null][] = [
  ['Сколько стоит приём терапевта?', 'Первичный приём терапевта стоит 8 000 тенге, повторный — 6 000 тенге.'],
  ['Где вы находитесь?', 'Мы на пр. Мангилик Ел, 55, 2 этаж. У входа есть бесплатная парковка.'],
  ['Работаете по ОСМС?', 'Клиника не работает по ОСМС, но принимает ДМС «Номад Иншуранс» и «Freedom Finance Life».'],
  ['Можно ли пить кофе перед анализом крови?', 'Анализ сдаётся натощак: можно только чистую воду, кофе лучше не пить.'],
  ['Какие таблетки пить от давления?', null],
  ['Есть ли у вас МРТ?', null],
  ['Сколько стоит справка 075?', 'Справка 075/у стоит 7 000 тенге и оформляется в день обращения.'],
  ['Работаете в субботу?', 'В субботу с 10:00 до 15:00 принимают терапевт и педиатр.'],
  ['Можно оплатить через Kaspi?', 'Да, можно оплатить наличными, картой или переводом Kaspi.'],
  ['Ребёнку нужна справка в бассейн, что взять?', 'Возьмите свидетельство о рождении ребёнка. Справку в бассейн выдаём в день приёма.'],
  ['Делаете УЗИ сердца?', null],
]

export function generateQuestions(now = new Date()): Question[] {
  const rand = rng(7)
  return Array.from({ length: 28 }, (_, i) => {
    const [text, answer] = questionSamples[Math.floor(rand() * questionSamples.length)]
    const created = new Date(now.getTime() - i * 5.3 * 3600 * 1000)
    return {
      id: 28 - i,
      patient_tg_id: 100000 + Math.floor(rand() * 12),
      text,
      answer,
      escalated: answer ? 0 : 1,
      created_at: created.toISOString().slice(0, 19).replace('T', ' '),
    }
  })
}
