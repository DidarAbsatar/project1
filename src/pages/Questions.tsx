import { Bot, UserRound } from 'lucide-react'
import { useState } from 'react'
import { getQuestions } from '../api'
import { Card, ErrorNote, Segmented, Skeleton } from '../components/ui'
import { formatDay } from '../lib/format'
import { useAsync } from '../lib/useAsync'

export function Questions() {
  const [filter, setFilter] = useState<'all' | 'escalated'>('all')
  const list = useAsync(() => getQuestions(filter === 'escalated'), [filter])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Вопросы пациентов</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Что спрашивают в боте и на что ему не хватило информации
          </p>
        </div>
        <Segmented
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'Все' },
            { value: 'escalated', label: 'Ждут ответа' },
          ]}
        />
      </div>

      {list.error && <ErrorNote message={list.error} onRetry={list.reload} />}

      {filter === 'escalated' && (
        <p className="rounded-lg bg-zinc-100 px-4 py-3 text-sm text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
          Если вопрос повторяется, добавьте ответ в базу знаний бота — в следующий раз он ответит сам.
        </p>
      )}

      <div className="space-y-3">
        {list.loading && Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        {!list.loading && list.data?.length === 0 && (
          <p className="py-12 text-center text-sm text-zinc-500">Вопросов нет</p>
        )}
        {!list.loading &&
          list.data?.map((q) => (
            <Card key={q.id} className="p-5">
              <div className="flex items-start justify-between gap-4">
                <p className="font-medium">{q.text}</p>
                <span className="shrink-0 text-xs text-zinc-500 tabular-nums">
                  {formatDay(q.created_at)}, {q.created_at.slice(11, 16)}
                </span>
              </div>
              {q.escalated ? (
                <div className="mt-3 flex items-center gap-2 text-sm text-amber-700 dark:text-amber-400">
                  <UserRound className="size-4" />
                  Передан администратору
                </div>
              ) : (
                <div className="mt-3 flex gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                  <Bot className="mt-0.5 size-4 shrink-0 text-brand-600" />
                  <p>{q.answer}</p>
                </div>
              )}
            </Card>
          ))}
      </div>
    </div>
  )
}
