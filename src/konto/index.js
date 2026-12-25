import { useSyncExternalStore } from 'react'
import { Account } from './sk-konto.js'
import { TASKS } from '../data/tasks'

const SOLVED = 'sqlpg:solved'

const readSolved = () => JSON.parse(localStorage.getItem(SOLVED) || '{}')
// Zadania bez automatycznego sprawdzenia uczeń odhacza sam
export const isSelfChecked = (task) => !task.verify && !/^\s*SELECT\b/i.test(task.solution)

export const account = new Account({
  tool: 'sql-playground',
  portal: import.meta.env.VITE_SK_PORTAL || undefined,
  guest: {
    read: () => {
      const solved = readSolved()
      return TASKS.filter((t) => solved[t.id]).map((t) => ({
        task: t.id, status: 'completed', score: 1, maxScore: 1, check: isSelfChecked(t) ? 'self' : 'auto',
      }))
    },
    clear: () => localStorage.removeItem(SOLVED),
  },
})

const subscribe = (fn) => account.subscribe(fn)
export const useAccount = () => useSyncExternalStore(subscribe, () => account.state)
