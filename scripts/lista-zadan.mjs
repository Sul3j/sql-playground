// Lista zadań do panelu szybkie-kursiki. Po zmianie zadań:
// node scripts/lista-zadan.mjs > ~/szybkie-kursiki/students/catalog/sql-playground.json
import { TASKS, TOPICS } from '../src/data/tasks.js'
const n = {}
const out = {}
for (const t of TASKS) { n[t.topic] = (n[t.topic] ?? 0) + 1; out[t.id] = `${TOPICS.find((x) => x.id === t.topic).label}, zad. ${n[t.topic]}: ${t.task.length > 110 ? t.task.slice(0, 107) + '…' : t.task}` }
console.log(JSON.stringify(out, null, 1))
