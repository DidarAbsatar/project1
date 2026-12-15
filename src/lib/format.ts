const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']
const WEEKDAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']

export function toISODate(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDays(d: Date, days: number) {
  const copy = new Date(d)
  copy.setDate(copy.getDate() + days)
  return copy
}

export function parseISODate(s: string) {
  const [y, m, d] = s.slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function formatDay(s: string, withWeekday = false) {
  const d = parseISODate(s)
  const base = `${d.getDate()} ${MONTHS[d.getMonth()]}`
  return withWeekday ? `${WEEKDAYS[d.getDay()]}, ${base}` : base
}

export function formatTime(s: string) {
  return s.slice(11, 16)
}

export function formatMoney(n: number) {
  return `${n.toLocaleString('ru-RU').replace(/ /g, ' ')} ₸`
}

export function formatNumber(n: number) {
  return n.toLocaleString('ru-RU').replace(/ /g, ' ')
}

export function initials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
}
