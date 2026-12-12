import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import Modal from '../components/Modal'
import PlanCard from '../components/PlanCard'
import { FILTERS, doneToday, formatMinutes, planStats } from '../interfaces/plan'
import { usePlans } from '../hooks/usePlans'
import { guessCategory } from '../utils/splitPlan'
import { notify } from '../utils/toast'

const EXAMPLES = ['Odayı topla', 'React ödevini bitir', 'Final sunumu', 'Kitabın 40 sayfası']

export default function HomePage() {
  const { plans, create, remove } = usePlans()
  const navigate = useNavigate()

  const [draft, setDraft] = useState('')
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [pendingDelete, setPendingDelete] = useState(null)

  const createFromDraft = (rawTitle) => {
    const title = (rawTitle ?? draft).trim()
    if (!title) return
    const plan = create({ title, category: guessCategory(title) })
    setDraft('')
    notify('Plan parçalandı — adımlar hazır ✓')
    navigate(`/plan/${plan.id}`)
  }

  const visiblePlans = useMemo(() => {
    const search = query.trim().toLocaleLowerCase('tr')
    return plans
      .filter((plan) => {
        const stats = planStats(plan)
        if (filter === 'active' && stats.complete) return false
        if (filter === 'done' && !stats.complete) return false
        if (search && !plan.title.toLocaleLowerCase('tr').includes(search)) return false
        return true
      })
      .sort((a, b) => {
        const doneA = planStats(a).complete ? 1 : 0
        const doneB = planStats(b).complete ? 1 : 0
        return doneA - doneB || b.updatedAt - a.updatedAt
      })
  }, [plans, filter, query])

  const active = plans.filter((plan) => !planStats(plan).complete)
  const remainingMinutes = active.reduce((sum, plan) => sum + planStats(plan).remaining, 0)

  return (
    <div className="space-y-6">
      {/* Hızlı yakalama */}
      <section className="card overflow-hidden">
        <div className="border-b border-line bg-gradient-to-b from-moss-soft/70 to-transparent px-6 pb-6 pt-7">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-moss">
            Beyin boşaltma
          </p>
          <h1 className="mt-2 text-[30px] leading-[1.12] sm:text-[34px]">
            Büyük işi yaz,{' '}
            <span className="italic text-moss-deep">minik adımlara</span> bölelim.
          </h1>
          <p className="mt-2 max-w-lg text-[14.5px] leading-relaxed text-muted">
            Tek bir iş ya da birden fazla hedef yaz. Ayrı işleri sıraya koyup küçük adımlara bölelim.
          </p>

          <form
            className="mt-5 flex flex-col gap-2 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault()
              createFromDraft()
            }}
          >
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Örn: final sunumunu hazırla"
              aria-label="Plan başlığı"
              className="field bg-surface"
            />
            <button type="submit" className="btn-primary shrink-0" disabled={!draft.trim()}>
              Parçala
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-[12px] text-muted">Hızlı dene:</span>
            {EXAMPLES.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => createFromDraft(example)}
                className="chip py-1 text-[12px]"
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        <dl className="grid grid-cols-3 divide-x divide-line text-center">
          <div className="px-3 py-3.5">
            <dt className="text-[11.5px] uppercase tracking-wide text-muted">Bugün</dt>
            <dd className="mt-0.5 font-display text-[19px] font-semibold tabular-nums">
              {doneToday(plans)} adım
            </dd>
          </div>
          <div className="px-3 py-3.5">
            <dt className="text-[11.5px] uppercase tracking-wide text-muted">Aktif plan</dt>
            <dd className="mt-0.5 font-display text-[19px] font-semibold tabular-nums">
              {active.length}
            </dd>
          </div>
          <div className="px-3 py-3.5">
            <dt className="text-[11.5px] uppercase tracking-wide text-muted">Kalan süre</dt>
            <dd className="mt-0.5 font-display text-[19px] font-semibold tabular-nums">
              {formatMinutes(remainingMinutes)}
            </dd>
          </div>
        </dl>
      </section>

      {/* Liste */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[19px] font-semibold">Planların</h2>
          <div className="ml-auto flex flex-wrap items-center gap-1.5">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                aria-pressed={filter === item.id}
                className={`chip py-1 text-[12.5px] ${filter === item.id ? 'chip-active' : ''}`}
              >
                {item.label}
              </button>
            ))}
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Ara…"
              aria-label="Planlarda ara"
              className="field w-32 py-1.5 text-[13px] sm:w-40"
            />
          </div>
        </div>

        {visiblePlans.length === 0 ? (
          <EmptyState
            title={plans.length === 0 ? 'Henüz plan yok' : 'Bu filtrede plan yok'}
            description={
              plans.length === 0
                ? 'Yukarıdaki alana aklındaki işi yaz; uygulama onu küçük adımlara böler.'
                : 'Farklı bir filtre dene ya da yeni bir plan ekle.'
            }
          />
        ) : (
          <div className="space-y-3">
            {visiblePlans.map((plan) => (
              <PlanCard key={plan.id} plan={plan} onDelete={setPendingDelete} />
            ))}
          </div>
        )}
      </section>

      <Modal
        open={Boolean(pendingDelete)}
        title="Plan silinsin mi?"
        description={
          pendingDelete
            ? `“${pendingDelete.title}” ve içindeki ${pendingDelete.steps.length} adım kalıcı olarak silinecek.`
            : ''
        }
        confirmLabel="Evet, sil"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          remove(pendingDelete.id)
          setPendingDelete(null)
          notify('Plan silindi')
        }}
      />
    </div>
  )
}
