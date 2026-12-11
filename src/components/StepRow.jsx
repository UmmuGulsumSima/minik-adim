import { useEffect, useRef, useState } from 'react'
import { ENERGY } from '../interfaces/plan'

const IconButton = ({ label, onClick, children, disabled, danger }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={label}
    aria-label={label}
    className={[
      'flex h-8 w-8 items-center justify-center rounded-lg text-[13px] transition disabled:opacity-25',
      danger
        ? 'text-muted hover:bg-clay-soft hover:text-clay'
        : 'text-muted hover:bg-paper hover:text-ink',
    ].join(' ')}
  >
    {children}
  </button>
)

export default function StepRow({
  step,
  index,
  isFirst,
  isLast,
  onToggle,
  onUpdate,
  onDelete,
  onMove,
  onSplit,
}) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(step.text)
  const [minutes, setMinutes] = useState(step.minutes)
  const inputRef = useRef(null)

  useEffect(() => {
    setText(step.text)
    setMinutes(step.minutes)
  }, [step.text, step.minutes])

  useEffect(() => {
    if (editing) inputRef.current?.focus()
  }, [editing])

  const save = () => {
    const clean = text.trim()
    if (!clean) return
    onUpdate({ text: clean, minutes: Math.max(1, Math.min(180, Number(minutes) || step.minutes)) })
    setEditing(false)
  }

  const energy = ENERGY[step.energy] ?? ENERGY.mid

  return (
    <li
      className={[
        'group flex items-start gap-3 px-4 py-3 transition',
        step.done ? 'bg-paper/40' : 'hover:bg-paper/60',
      ].join(' ')}
    >
      <button
        type="button"
        onClick={onToggle}
        role="checkbox"
        aria-checked={step.done}
        aria-label={step.done ? 'Tamamlanmadı olarak işaretle' : 'Tamamlandı olarak işaretle'}
        className={[
          'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition',
          step.done
            ? 'border-moss bg-moss text-paper'
            : 'border-line bg-surface text-transparent hover:border-moss/60',
        ].join(' ')}
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
          <path
            d="M5 12.5l4.5 4.5L19 7.5"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div className="min-w-0 flex-1">
        {editing ? (
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              ref={inputRef}
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') save()
                if (event.key === 'Escape') setEditing(false)
              }}
              className="field py-2 text-[14px]"
              aria-label="Adım metni"
            />
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                max="180"
                value={minutes}
                onChange={(event) => setMinutes(event.target.value)}
                className="field w-20 py-2 text-center text-[14px] tabular-nums"
                aria-label="Süre (dakika)"
              />
              <button type="button" onClick={save} className="btn-primary px-3 py-2 text-[13px]">
                Kaydet
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="btn-ghost px-3 py-2 text-[13px]"
              >
                İptal
              </button>
            </div>
          </div>
        ) : (
          <>
            <p
              className={[
                'text-[14.5px] leading-snug',
                step.done ? 'text-muted line-through decoration-line' : 'text-ink',
              ].join(' ')}
            >
              <span className="mr-1.5 text-[12px] font-medium text-muted/70 tabular-nums">
                {index + 1}.
              </span>
              {step.text}
            </p>
            <div className="mt-1 flex items-center gap-2 text-[11.5px] text-muted">
              <span className="rounded-md bg-paper px-1.5 py-0.5 tabular-nums">
                {step.minutes} dk
              </span>
              <span className="inline-flex items-center gap-1">
                <span className={`h-1.5 w-1.5 rounded-full ${energy.dot}`} />
                {energy.label}
              </span>
            </div>
          </>
        )}
      </div>

      {!editing ? (
        <div className="flex shrink-0 items-center gap-0.5">
          <IconButton label="Bu adımı küçült (ikiye böl)" onClick={onSplit}>
            <span className="text-[15px] leading-none">÷</span>
          </IconButton>
          <IconButton label="Düzenle" onClick={() => setEditing(true)}>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
              <path
                d="M4 20h4l10-10a2.5 2.5 0 10-3.5-3.5L4.5 16.5 4 20z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
            </svg>
          </IconButton>
          <div className="flex flex-col">
            <IconButton label="Yukarı taşı" onClick={() => onMove(-1)} disabled={isFirst}>
              <span className="text-[11px] leading-none">▲</span>
            </IconButton>
            <IconButton label="Aşağı taşı" onClick={() => onMove(1)} disabled={isLast}>
              <span className="text-[11px] leading-none">▼</span>
            </IconButton>
          </div>
          <IconButton label="Adımı sil" onClick={onDelete} danger>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
              <path
                d="M6 7h12M9.5 7V5.5h5V7M8 7l.8 12h6.4L16 7"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </IconButton>
        </div>
      ) : null}
    </li>
  )
}
