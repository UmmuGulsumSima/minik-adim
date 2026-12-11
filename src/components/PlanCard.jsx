import { Link } from 'react-router-dom'
import { categoryOf, formatMinutes, planStats } from '../interfaces/plan'
import ProgressRing from './ProgressRing'

export default function PlanCard({ plan, onDelete }) {
  const stats = planStats(plan)
  const category = categoryOf(plan.category)

  return (
    <article className="card group relative p-5 transition hover:border-ink/15">
      <button
        type="button"
        onClick={() => onDelete(plan)}
        title="Planı sil"
        aria-label={`${plan.title} planını sil`}
        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg text-muted/70 transition hover:bg-clay-soft hover:text-clay"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
          <path
            d="M6 7h12M9.5 7V5.5h5V7M8 7l.8 12h6.4L16 7"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div className="flex items-start gap-4">
        <ProgressRing percent={stats.percent} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pr-8 text-[12px] text-muted">
            <span>
              {category.emoji} {category.label}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {stats.done}/{stats.total} adım
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {stats.complete ? 'tamamlandı' : `${formatMinutes(stats.remaining)} kaldı`}
            </span>
          </div>

          <h3 className="mt-1.5 text-[20px] font-semibold leading-snug">
            <Link to={`/plan/${plan.id}`} className="hover:text-moss-deep">
              {plan.title}
            </Link>
          </h3>

          {stats.next ? (
            <p className="mt-2 text-[13.5px] leading-snug text-muted">
              <span className="font-medium text-moss">Sıradaki:</span>{' '}
              <span className="text-ink/85">{stats.next.text}</span>{' '}
              <span className="whitespace-nowrap rounded-md bg-amber-soft px-1.5 text-[11.5px] font-medium text-amber">
                {stats.next.minutes} dk
              </span>
            </p>
          ) : (
            <p className="mt-2 text-[13.5px] font-medium text-amber">Hepsi bitti — iyi iş 🌾</p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {stats.next ? (
              <Link to={`/odak/${plan.id}`} className="btn-primary py-2 text-[13px]">
                Odak modu <span aria-hidden="true">→</span>
              </Link>
            ) : null}
            <Link to={`/plan/${plan.id}`} className="btn-ghost py-2 text-[13px]">
              {stats.next ? 'Detay' : 'Planı gör'}
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
