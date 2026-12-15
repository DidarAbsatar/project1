import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getAppointments, getStats } from '../api'
import { Card, CardHeader, ErrorNote, Segmented, Skeleton, StatusBadge } from '../components/ui'
import { addDays, formatDay, formatMoney, formatNumber, formatTime, toISODate } from '../lib/format'
import { useAsync } from '../lib/useAsync'
import type { Stats } from '../types'

const PERIODS = [
  { value: 7, label: '7 дней' },
  { value: 14, label: '14 дней' },
  { value: 30, label: '30 дней' },
]

function fillDays(stats: Stats) {
  // the API skips days without visits; the chart should show them as 0
  const map = new Map(stats.by_day.map((d) => [d.day, d.total]))
  return Array.from({ length: stats.period_days }, (_, i) => {
    const day = toISODate(addDays(new Date(), i - stats.period_days + 1))
    return { day, label: formatDay(day), total: map.get(day) ?? 0 }
  })
}

function Kpi({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <Card className="p-5">
      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</p>
      <p className="mt-2 text-xl font-semibold tracking-tight whitespace-nowrap tabular-nums sm:text-2xl">{value}</p>
      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{note}</p>
    </Card>
  )
}

export function Overview() {
  const [days, setDays] = useState(14)
  const stats = useAsync(() => getStats(days), [days])
  const today = useAsync(() => getAppointments({ day: toISODate(new Date()) }), [])

  const s = stats.data
  const done = s?.by_status.done ?? 0
  const noShow = s?.by_status.no_show ?? 0
  const visits = s ? s.by_day.reduce((sum, d) => sum + d.total, 0) : 0
  const revenue = s ? s.by_doctor.reduce((sum, d) => sum + d.revenue, 0) : 0
  const noShowRate = done + noShow ? Math.round((noShow / (done + noShow)) * 100) : 0
  const aiRate = s?.questions.total ? Math.round((s.questions.answered_by_ai / s.questions.total) * 100) : 0
  const maxLoad = s ? Math.max(1, ...s.by_doctor.map((d) => d.total)) : 1

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Обзор</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Записи, загрузка врачей и работа бота за период
          </p>
        </div>
        <Segmented value={days} options={PERIODS} onChange={setDays} />
      </div>

      {stats.error && <ErrorNote message={stats.error} onRetry={stats.reload} />}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {s ? (
          <>
            <Kpi label="Визиты" value={formatNumber(visits)} note="без отменённых" />
            <Kpi label="Выручка" value={formatMoney(revenue)} note="по завершённым приёмам" />
            <Kpi label="Неявки" value={`${noShowRate}%`} note={`${noShow} из ${done + noShow} прошедших`} />
            <Kpi
              label="Бот ответил сам"
              value={`${aiRate}%`}
              note={`${s.questions.escalated} вопросов передано админу`}
            />
          </>
        ) : (
          Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-[108px] rounded-xl" />)
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="flex flex-col lg:col-span-2">
          <CardHeader title="Визиты по дням" hint="Включая будущие записи на сегодня" />
          <div className="h-64 flex-1 px-2 pt-4 pb-3 lg:h-auto lg:min-h-64">
            {s ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fillDays(s)} margin={{ left: -16, right: 8 }}>
                  <CartesianGrid vertical={false} stroke="currentColor" className="text-zinc-100 dark:text-zinc-800" />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: '#71717a' }}
                    interval={days > 14 ? 4 : days > 7 ? 1 : 0}
                  />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#71717a' }} />
                  <Tooltip
                    cursor={{ fill: 'rgba(18,162,122,0.08)' }}
                    contentStyle={{ borderRadius: 8, border: '1px solid #e4e4e7', fontSize: 12 }}
                    formatter={(v) => [v, 'Визиты']}
                    labelFormatter={(l) => String(l)}
                  />
                  <Bar dataKey="total" fill="#12a27a" radius={[4, 4, 0, 0]} maxBarSize={28} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Skeleton className="h-full" />
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Загрузка врачей" hint="Визиты и выручка за период" />
          <ul className="space-y-4 px-5 pt-4 pb-5">
            {s
              ? s.by_doctor.map((d) => (
                  <li key={d.name}>
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="truncate font-medium">{d.name}</span>
                      <span className="shrink-0 tabular-nums text-zinc-500 dark:text-zinc-400">{d.total}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-brand-500"
                        style={{ width: `${(d.total / maxLoad) * 100}%` }}
                      />
                    </div>
                    <div className="mt-1 flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
                      <span>{d.specialty}</span>
                      <span className="tabular-nums">{formatMoney(d.revenue)}</span>
                    </div>
                  </li>
                ))
              : Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-10" />)}
          </ul>
        </Card>
      </div>

      <Card>
        <CardHeader title="Сегодня" hint={formatDay(toISODate(new Date()), true)} />
        <div className="px-5 pt-3 pb-4">
          {today.loading && <Skeleton className="h-24" />}
          {today.data && today.data.length === 0 && (
            <p className="py-6 text-center text-sm text-zinc-500">Сегодня записей нет</p>
          )}
          {today.data && today.data.length > 0 && (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {today.data.slice(0, 8).map((a) => (
                <li key={a.id} className="flex items-center gap-4 py-2.5 text-sm">
                  <span className="w-12 font-medium tabular-nums">{formatTime(a.starts_at)}</span>
                  <span className="min-w-0 flex-1 truncate">{a.patient_name}</span>
                  <span className="hidden w-52 truncate text-zinc-500 sm:block dark:text-zinc-400">
                    {a.specialty} · {a.doctor_name}
                  </span>
                  <StatusBadge status={a.status} />
                </li>
              ))}
            </ul>
          )}
          {today.data && today.data.length > 8 && (
            <p className="pt-2 text-xs text-zinc-500">и ещё {today.data.length - 8} — во вкладке «Записи»</p>
          )}
        </div>
      </Card>
    </div>
  )
}
