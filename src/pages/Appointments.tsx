import { Check, Search, UserX, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { getAppointments, getDoctors, updateStatus } from '../api'
import { Card, cn, ErrorNote, inputClass, Skeleton, STATUS_LABEL, StatusBadge } from '../components/ui'
import { formatDay, formatMoney, formatTime, toISODate } from '../lib/format'
import { useAsync } from '../lib/useAsync'
import type { Status } from '../types'

const ACTIONS: { status: Status; label: string; icon: typeof Check; className: string }[] = [
  { status: 'done', label: 'Пришёл', icon: Check, className: 'hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-500/10' },
  { status: 'no_show', label: 'Не пришёл', icon: UserX, className: 'hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/10' },
  { status: 'cancelled', label: 'Отменить', icon: X, className: 'hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10' },
]

export function Appointments() {
  const [day, setDay] = useState(toISODate(new Date()))
  const [status, setStatus] = useState<Status | ''>('')
  const [doctorId, setDoctorId] = useState(0)
  const [search, setSearch] = useState('')
  const [saving, setSaving] = useState<number | null>(null)

  const doctors = useAsync(getDoctors, [])
  const list = useAsync(
    () => getAppointments({ day: day || undefined, status: status || undefined, doctor_id: doctorId || undefined }),
    [day, status, doctorId],
  )

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return list.data ?? []
    return (list.data ?? []).filter(
      (a) => a.patient_name.toLowerCase().includes(q) || a.phone.replace(/\s/g, '').includes(q.replace(/\s/g, '')),
    )
  }, [list.data, search])

  async function change(id: number, next: Status) {
    setSaving(id)
    try {
      await updateStatus(id, next)
      list.setData((prev) => prev?.map((a) => (a.id === id ? { ...a, status: next } : a)) ?? null)
    } finally {
      setSaving(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Записи</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Отмечайте, кто пришёл, — из этого считаются неявки и выручка
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <input type="date" value={day} onChange={(e) => setDay(e.target.value)} className={inputClass} aria-label="День" />
        <select value={status} onChange={(e) => setStatus(e.target.value as Status | '')} className={inputClass} aria-label="Статус">
          <option value="">Все статусы</option>
          {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
        <select value={doctorId} onChange={(e) => setDoctorId(Number(e.target.value))} className={inputClass} aria-label="Врач">
          <option value={0}>Все врачи</option>
          {doctors.data?.map((d) => (
            <option key={d.id} value={d.id}>
              {d.specialty} — {d.name}
            </option>
          ))}
        </select>
        <div className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Пациент или телефон"
            className={cn(inputClass, 'w-full pl-9')}
          />
        </div>
      </div>

      {list.error && <ErrorNote message={list.error} onRetry={list.reload} />}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-left text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <th className="px-5 py-3 font-medium">Время</th>
                <th className="px-3 py-3 font-medium">Пациент</th>
                <th className="px-3 py-3 font-medium">Врач</th>
                <th className="px-3 py-3 text-right font-medium">Стоимость</th>
                <th className="px-3 py-3 font-medium">Статус</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {list.loading &&
                Array.from({ length: 6 }, (_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-5 py-3">
                      <Skeleton className="h-5" />
                    </td>
                  </tr>
                ))}
              {!list.loading &&
                rows.map((a) => (
                  <tr key={a.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                    <td className="px-5 py-3 whitespace-nowrap">
                      <div className="font-medium tabular-nums">{formatTime(a.starts_at)}</div>
                      {!day && <div className="text-xs text-zinc-500">{formatDay(a.starts_at)}</div>}
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-medium whitespace-nowrap">{a.patient_name}</div>
                      <div className="text-xs whitespace-nowrap text-zinc-500 tabular-nums dark:text-zinc-400">{a.phone}</div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="whitespace-nowrap">{a.doctor_name}</div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400">{a.specialty}</div>
                    </td>
                    <td className="px-3 py-3 text-right whitespace-nowrap tabular-nums">{formatMoney(a.price)}</td>
                    <td className="px-3 py-3">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        {ACTIONS.filter((x) => x.status !== a.status).map(({ status: next, label, icon: Icon, className }) => (
                          <button
                            key={next}
                            title={label}
                            aria-label={label}
                            disabled={saving === a.id}
                            onClick={() => change(a.id, next)}
                            className={cn(
                              'rounded-md p-1.5 text-zinc-400 transition-colors disabled:opacity-40',
                              className,
                            )}
                          >
                            <Icon className="size-4" />
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        {!list.loading && rows.length === 0 && (
          <p className="py-12 text-center text-sm text-zinc-500">По этим фильтрам записей нет</p>
        )}
        {!list.loading && rows.length > 0 && (
          <div className="border-t border-zinc-100 px-5 py-3 text-xs text-zinc-500 dark:border-zinc-800">
            Всего: {rows.length}
          </div>
        )}
      </Card>
    </div>
  )
}
