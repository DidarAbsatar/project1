import { CalendarDays, LayoutDashboard, MessageCircleQuestion, Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { isDemo } from './api'
import { cn } from './components/ui'
import { Appointments } from './pages/Appointments'
import { Overview } from './pages/Overview'
import { Questions } from './pages/Questions'

const PAGES = [
  { id: 'overview', label: 'Обзор', icon: LayoutDashboard, Component: Overview },
  { id: 'appointments', label: 'Записи', icon: CalendarDays, Component: Appointments },
  { id: 'questions', label: 'Вопросы', icon: MessageCircleQuestion, Component: Questions },
] as const

type PageId = (typeof PAGES)[number]['id']

function readStored(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function initialTheme(): 'light' | 'dark' {
  const saved = readStored('theme')
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function initialPage(): PageId {
  const hash = window.location.hash.slice(1)
  return PAGES.some((p) => p.id === hash) ? (hash as PageId) : 'overview'
}

export default function App() {
  const [page, setPage] = useState<PageId>(initialPage)
  const [theme, setTheme] = useState(initialTheme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    try {
      localStorage.setItem('theme', theme)
    } catch {
      /* storage can be unavailable */
    }
  }, [theme])

  useEffect(() => {
    window.history.replaceState(null, '', `#${page}`)
  }, [page])

  const Current = PAGES.find((p) => p.id === page)!.Component

  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-zinc-200 bg-white md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:border-r md:border-b-0 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between px-5 py-4 md:py-6">
          <div className="flex items-center gap-2.5">
            <img src="/favicon.svg" alt="" className="size-7" />
            <div className="leading-tight">
              <p className="text-sm font-semibold">Densaulyq Plus</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Панель клиники</p>
            </div>
          </div>
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 md:hidden dark:hover:bg-zinc-800"
            aria-label="Сменить тему"
          >
            {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
          {PAGES.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setPage(id)}
              className={cn(
                'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors',
                page === id
                  ? 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-white'
                  : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-100',
              )}
            >
              <Icon className="size-4" />
              {label}
            </button>
          ))}
        </nav>

        <div className="mt-auto hidden space-y-3 p-5 md:block">
          {isDemo && (
            <p className="rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700 dark:bg-brand-500/10 dark:text-brand-100">
              Демо-режим: данные генерируются в браузере
            </p>
          )}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
            {theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
          </button>
        </div>
      </aside>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-8 md:py-8">
        <Current />
      </main>
    </div>
  )
}
