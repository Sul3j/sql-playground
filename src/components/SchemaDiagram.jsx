import { useState, useRef, useCallback } from 'react'
import { X, RotateCcw } from 'lucide-react'

// Początkowe pozycje tabel - wszystkie kolumny
const initialTables = [
  { id: 'kategorie', name: 'kategorie', x: 20, y: 20, cols: ['id', 'nazwa'] },
  { id: 'dostawcy', name: 'dostawcy', x: 20, y: 120, cols: ['id', 'nazwa', 'miasto', 'kraj', 'email', 'telefon'] },
  { id: 'produkty', name: 'produkty', x: 220, y: 20, cols: ['id', 'nazwa', 'kategoria_id →', 'dostawca_id →', 'cena', 'stan_magazynowy', 'stan_minimalny', 'data_dodania', 'aktywny'] },
  { id: 'promocje', name: 'promocje', x: 20, y: 320, cols: ['id', 'nazwa', 'rabat_procent', 'data_od', 'data_do'] },
  { id: 'produkty_promocje', name: 'produkty_promocje', x: 220, y: 280, cols: ['produkt_id →', 'promocja_id →'] },
  { id: 'opinie', name: 'opinie', x: 450, y: 20, cols: ['id', 'produkt_id →', 'klient_id →', 'ocena', 'tresc', 'data_dodania'] },
  { id: 'klienci', name: 'klienci', x: 680, y: 20, cols: ['id', 'imie', 'nazwisko', 'plec', 'email', 'telefon', 'miasto', 'data_urodzenia', 'data_rejestracji', 'punkty'] },
  { id: 'stanowiska', name: 'stanowiska', x: 20, y: 500, cols: ['id', 'nazwa', 'pensja_min', 'pensja_max'] },
  { id: 'pracownicy', name: 'pracownicy', x: 220, y: 420, cols: ['id', 'imie', 'nazwisko', 'stanowisko_id →', 'przelozony_id →', 'pensja', 'data_zatrudnienia', 'miasto', 'telefon'] },
  { id: 'zamowienia', name: 'zamówienia', x: 450, y: 250, cols: ['id', 'klient_id →', 'pracownik_id →', 'data_zamowienia', 'data_wysylki', 'status', 'sposob_dostawy'] },
  { id: 'rodzaje_dostawy', name: 'rodzaje_dostawy', x: 680, y: 280, cols: ['id', 'nazwa', 'cena', 'czas_dni'] },
  { id: 'pozycje_zamowienia', name: 'pozycje_zamowienia', x: 450, y: 450, cols: ['id', 'zamowienie_id →', 'produkt_id →', 'ilosc', 'cena_jednostkowa'] },
]

// Definicja relacji między tabelami
const relations = [
  { from: 'produkty', to: 'kategorie' },
  { from: 'produkty', to: 'dostawcy' },
  { from: 'produkty_promocje', to: 'produkty' },
  { from: 'produkty_promocje', to: 'promocje' },
  { from: 'opinie', to: 'produkty' },
  { from: 'opinie', to: 'klienci' },
  { from: 'pracownicy', to: 'stanowiska' },
  { from: 'pracownicy', to: 'pracownicy', selfJoin: true },
  { from: 'zamowienia', to: 'klienci' },
  { from: 'zamowienia', to: 'pracownicy' },
  { from: 'pozycje_zamowienia', to: 'zamowienia' },
  { from: 'pozycje_zamowienia', to: 'produkty' },
]

const TABLE_WIDTH = 180
const TABLE_HEADER_HEIGHT = 28
const TABLE_ROW_HEIGHT = 16

function getTableHeight(table) {
  return TABLE_HEADER_HEIGHT + table.cols.length * TABLE_ROW_HEIGHT + 10
}

function TableBox({ table, isDark, onMouseDown, isDragging }) {
  const height = getTableHeight(table)

  return (
    <g
      transform={`translate(${table.x}, ${table.y})`}
      onMouseDown={(e) => onMouseDown(e, table.id)}
      style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
    >
      {/* Cień */}
      <rect
        x={4}
        y={4}
        width={TABLE_WIDTH}
        height={height}
        rx={8}
        fill={isDark ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.08)'}
      />
      {/* Tło tabeli */}
      <rect
        width={TABLE_WIDTH}
        height={height}
        rx={8}
        fill={isDark ? '#18181b' : '#ffffff'}
        stroke={isDragging ? (isDark ? '#10b981' : '#059669') : (isDark ? '#3f3f46' : '#d4d4d8')}
        strokeWidth={isDragging ? 3 : 2}
      />
      {/* Nagłówek */}
      <rect
        width={TABLE_WIDTH}
        height={TABLE_HEADER_HEIGHT}
        rx={8}
        fill={isDark ? '#059669' : '#10b981'}
      />
      <rect
        y={TABLE_HEADER_HEIGHT - 8}
        width={TABLE_WIDTH}
        height={8}
        fill={isDark ? '#059669' : '#10b981'}
      />
      <text
        x={TABLE_WIDTH / 2}
        y={TABLE_HEADER_HEIGHT / 2 + 1}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="white"
        fontSize={13}
        fontWeight={700}
        fontFamily="ui-monospace, monospace"
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        {table.name}
      </text>
      {/* Kolumny */}
      {table.cols.map((col, i) => {
        const isFK = col.includes('→')
        const isPK = col === 'id'
        const cleanCol = col.replace(' →', '')

        return (
          <text
            key={col}
            x={12}
            y={TABLE_HEADER_HEIGHT + 14 + i * TABLE_ROW_HEIGHT}
            fontSize={11}
            fontFamily="ui-monospace, monospace"
            fill={
              isPK
                ? (isDark ? '#fbbf24' : '#b45309')
                : isFK
                  ? (isDark ? '#38bdf8' : '#0369a1')
                  : (isDark ? '#a1a1aa' : '#71717a')
            }
            fontWeight={isPK ? 700 : 400}
            style={{ pointerEvents: 'none', userSelect: 'none' }}
          >
            {isPK ? '🔑 ' : isFK ? '🔗 ' : '    '}{cleanCol}
          </text>
        )
      })}
    </g>
  )
}

function RelationLine({ relation, tables, isDark }) {
  const fromTable = tables.find(t => t.id === relation.from)
  const toTable = tables.find(t => t.id === relation.to)

  if (!fromTable || !toTable) return null

  const strokeColor = isDark ? '#52525b' : '#a1a1aa'
  const strokeWidth = 1.5

  const fromHeight = getTableHeight(fromTable)
  const toHeight = getTableHeight(toTable)

  // Self-join
  if (relation.selfJoin) {
    const x = fromTable.x + TABLE_WIDTH
    const y1 = fromTable.y + fromHeight / 3
    const y2 = fromTable.y + fromHeight * 2 / 3

    return (
      <path
        d={`M ${x} ${y1} C ${x + 25} ${y1}, ${x + 25} ${y2}, ${x} ${y2}`}
        fill="none"
        stroke={isDark ? '#a78bfa' : '#8b5cf6'}
        strokeWidth={strokeWidth}
        strokeDasharray="4 2"
        markerEnd="url(#arrow-purple)"
      />
    )
  }

  // Oblicz środki tabel
  const fromCX = fromTable.x + TABLE_WIDTH / 2
  const fromCY = fromTable.y + fromHeight / 2
  const toCX = toTable.x + TABLE_WIDTH / 2
  const toCY = toTable.y + toHeight / 2

  // Wybierz najlepsze punkty połączenia
  let x1, y1, x2, y2

  const dx = toCX - fromCX
  const dy = toCY - fromCY

  if (Math.abs(dx) > Math.abs(dy)) {
    // Połączenie poziome
    if (dx > 0) {
      x1 = fromTable.x + TABLE_WIDTH
      x2 = toTable.x
    } else {
      x1 = fromTable.x
      x2 = toTable.x + TABLE_WIDTH
    }
    y1 = fromCY
    y2 = toCY
  } else {
    // Połączenie pionowe
    if (dy > 0) {
      y1 = fromTable.y + fromHeight
      y2 = toTable.y
    } else {
      y1 = fromTable.y
      y2 = toTable.y + toHeight
    }
    x1 = fromCX
    x2 = toCX
  }

  // Krzywa Beziera
  const midX = (x1 + x2) / 2
  const midY = (y1 + y2) / 2

  let path
  if (Math.abs(dx) > Math.abs(dy)) {
    path = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`
  } else {
    path = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`
  }

  return (
    <path
      d={path}
      fill="none"
      stroke={strokeColor}
      strokeWidth={strokeWidth}
      markerEnd="url(#arrow)"
    />
  )
}

export default function SchemaDiagram({ open, onClose }) {
  const [tables, setTables] = useState(initialTables)
  const [dragging, setDragging] = useState(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const svgRef = useRef(null)

  const handleMouseDown = useCallback((e, tableId) => {
    e.preventDefault()
    const svg = svgRef.current
    if (!svg) return

    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const svgP = pt.matrixTransform(svg.getScreenCTM().inverse())

    const table = tables.find(t => t.id === tableId)
    if (table) {
      setDragOffset({ x: svgP.x - table.x, y: svgP.y - table.y })
      setDragging(tableId)
    }
  }, [tables])

  const handleMouseMove = useCallback((e) => {
    if (!dragging) return

    const svg = svgRef.current
    if (!svg) return

    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const svgP = pt.matrixTransform(svg.getScreenCTM().inverse())

    setTables(prev => prev.map(t =>
      t.id === dragging
        ? { ...t, x: Math.max(0, svgP.x - dragOffset.x), y: Math.max(0, svgP.y - dragOffset.y) }
        : t
    ))
  }, [dragging, dragOffset])

  const handleMouseUp = useCallback(() => {
    setDragging(null)
  }, [])

  const resetPositions = useCallback(() => {
    setTables(initialTables)
  }, [])

  if (!open) return null

  const isDark = document.documentElement.classList.contains('dark')

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative flex max-h-[95vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl dark:bg-zinc-900">
        {/* Nagłówek */}
        <div className="flex shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              Schemat bazy danych — sklep internetowy
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Przeciągnij tabele żeby zmienić układ
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={resetPositions}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              title="Resetuj pozycje"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
              aria-label="Zamknij"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Diagram SVG */}
        <div className="min-h-0 flex-1 overflow-auto bg-zinc-50 dark:bg-zinc-950">
          <svg
            ref={svgRef}
            viewBox="0 0 1100 750"
            className="h-auto w-full"
            style={{ minWidth: '1000px', minHeight: '700px' }}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <defs>
              {/* Mniejsze strzałki */}
              <marker
                id="arrow"
                markerWidth="6"
                markerHeight="5"
                refX="5"
                refY="2.5"
                orient="auto"
              >
                <polygon
                  points="0 0, 6 2.5, 0 5"
                  fill={isDark ? '#52525b' : '#a1a1aa'}
                />
              </marker>
              <marker
                id="arrow-purple"
                markerWidth="6"
                markerHeight="5"
                refX="5"
                refY="2.5"
                orient="auto"
              >
                <polygon
                  points="0 0, 6 2.5, 0 5"
                  fill={isDark ? '#a78bfa' : '#8b5cf6'}
                />
              </marker>
              {/* Siatka */}
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke={isDark ? '#27272a' : '#e4e4e7'}
                  strokeWidth="0.5"
                />
              </pattern>
            </defs>

            <rect width="100%" height="100%" fill="url(#grid)" />

            {/* Relacje */}
            {relations.map((rel, i) => (
              <RelationLine key={i} relation={rel} tables={tables} isDark={isDark} />
            ))}

            {/* Tabele */}
            {tables.map(table => (
              <TableBox
                key={table.id}
                table={table}
                isDark={isDark}
                onMouseDown={handleMouseDown}
                isDragging={dragging === table.id}
              />
            ))}
          </svg>
        </div>

        {/* Legenda */}
        <div className="shrink-0 border-t border-zinc-200 bg-white px-6 py-2.5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
            <span className="text-zinc-600 dark:text-zinc-400">🔑 PRIMARY KEY</span>
            <span className="text-zinc-600 dark:text-zinc-400">🔗 FOREIGN KEY</span>
            <span className="text-zinc-600 dark:text-zinc-400">→ Relacja N:1</span>
            <span className="text-purple-600 dark:text-purple-400">⤴ Self-join</span>
            <span className="ml-auto text-zinc-400">produkty_promocje = relacja N:M</span>
          </div>
        </div>
      </div>
    </div>
  )
}
