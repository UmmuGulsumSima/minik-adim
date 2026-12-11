import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Modal from '../components/Modal'
import ProgressRing from '../components/ProgressRing'
import StepRow from '../components/StepRow'
import { CATEGORIES, formatMinutes, planStats } from '../interfaces/plan'
import { usePlans } from '../hooks/usePlans'
import { suggestStep } from '../utils/splitPlan'
import { notify } from '../utils/toast'

export default function PlanDetailPage() {
  const { planId } = useParams()
  const navigate = useNavigate()
  const {
    plans,
    update,
    remove,
    addStep,
    updateStep,
    removeStep,
    toggleStep,
    moveStep,
    splitStep,
  } = usePlans()

  const plan = plans.find((item) => item.id === planId)
  const [editingTitle, setEditingTitle] = useState(false)
  const [titleDraft, setTitleDraft] = useState(plan?.title ?? '')
  const [newStep, setNewStep] = useState('')
  const [newMinutes, setNewMinutes] = useState(10)
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (!plan) {
    return (
      <div className="card p-8 text-center">
        <h1 className="text-[22px]">Plan bulunamadı</h1>
        <p className="mt-2 text-[14px] text-muted">Silinmiş olabilir.</p>
        <Link to="/" className="btn-primary mt-5">
          Planlara dön
        </Link>
      </div>
    )
  }

  const stats = planStats(plan)

  const saveTitle = () => {
    const clean = titleDraft.trim()
    if (clean) update(plan.id, { title: clean })
    setEditingTitle(false)
  }

  const handleAddStep = (event) => {
    event.preventDefault()
    const text = newStep.trim()
    if (!text) return
    addStep(plan.id, { text, minutes: Math.max(1, Math.min(180, Number(newMinutes) || 10)) })
    setNewStep('')
    setNewMinutes(10)
    notify('Adım eklendi')
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Link to="/" className="text-[13px] text-muted hover:text-ink">
          ← Planlara dön
        </Link>
        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          className="text-[12.5px] text-muted transition hover:text-clay"
        >
          Planı sil
        </button>
      </div>

      {/* Başlık + özet */}
      <section className="card p-5">
        <div className="flex items-start gap-4">
          <ProgressRing percent={stats.percent} size={62} stroke={6} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={plan.category}
                onChange={(event) => update(plan.id, { category: event.target.value })}
                className="cursor-pointer rounded-full border border-line bg-surface px-2.5 py-1 text-[11.5px] font-medium text-muted transition hover:border-ink/25 hover:text-ink"
                aria-label="Kategoriyi değiştir"
              >
                {CATEGORIES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.emoji} {item.label}
                  </option>
                ))}
              </select>
            </div>

            {editingTitle ? (
              <div className="mt-2 flex gap-2">
                <input
                  value={titleDraft}
                  onChange={(event) => setTitleDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') saveTitle()
                    if (event.key === 'Escape') setEditingTitle(false)
                  }}
                  className="field py-2 text-[17px]"
                  autoFocus
                  aria-label="Plan başlığı"
                />
                <button type="button" onClick={saveTitle} className="btn-primary px-3 py-2 text-[13px]">
                  Kaydet
                </button>
              </div>
            ) : (
              <h1 className="mt-1.5 flex items-start gap-2 text-[24px] font-semibold leading-snug">
                <span className="min-w-0">{plan.title}</span>
                <button
                  type="button"
                  onClick={() => {
                    setTitleDraft(plan.title)
                    setEditingTitle(true)
                  }}
                  className="mt-1 shrink-0 rounded-md px-1.5 py-1 text-[12px] font-sans font-normal text-muted hover:bg-paper hover:text-ink"
                >
                  Düzenle
                </button>
              </h1>
            )}

            <p className="mt-2 text-[13px] text-muted tabular-nums">
              {stats.done}/{stats.total} adım tamamlandı ·{' '}
              {stats.complete ? 'hepsi bitti 🌾' : `${formatMinutes(stats.remaining)} kaldı`}
            </p>
          </div>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-paper">
          <div
            className="h-full rounded-full bg-moss transition-all duration-500"
            style={{ width: `${stats.percent}%` }}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to={`/odak/${plan.id}`}
            className={`btn-primary py-2 text-[13px] ${stats.next ? '' : 'pointer-events-none opacity-40'}`}
          >
            {stats.next ? 'Sıradaki adıma geç' : 'Bitti'} <span aria-hidden="true">→</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              const suggestion = suggestStep(plan.category, plan.steps)
              addStep(plan.id, suggestion)
              notify('Önerilen adım eklendi')
            }}
            className="btn-ghost py-2 text-[13px]"
          >
            + Önerilen adım
          </button>
        </div>
      </section>

      {/* Adımlar */}
      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 className="text-[15px] font-semibold">Adımlar</h2>
          <span className="text-[12px] text-muted">Toplam {formatMinutes(stats.totalMinutes)}</span>
        </div>

        {plan.steps.length === 0 ? (
          <p className="px-5 py-10 text-center text-[13.5px] text-muted">
            Henüz adım yok. Aşağıdan ilk minik adımı ekle.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {plan.steps.map((step, index) => (
              <StepRow
                key={step.id}
                step={step}
                index={index}
                isFirst={index === 0}
                isLast={index === plan.steps.length - 1}
                onToggle={() => toggleStep(plan.id, step.id)}
                onUpdate={(patch) => {
                  updateStep(plan.id, step.id, patch)
                  notify('Adım güncellendi')
                }}
                onDelete={() => {
                  removeStep(plan.id, step.id)
                  notify('Adım silindi')
                }}
                onMove={(direction) => moveStep(plan.id, step.id, direction)}
                onSplit={() => {
                  splitStep(plan.id, step.id)
                  notify('Adım ikiye bölündü')
                }}
              />
            ))}
          </ul>
        )}

        <form onSubmit={handleAddStep} className="flex flex-col gap-2 border-t border-line px-4 py-3 sm:flex-row">
          <input
            value={newStep}
            onChange={(event) => setNewStep(event.target.value)}
            placeholder="Yeni adım ekle (tek eylem, 5–20 dk)"
            className="field py-2 text-[13.5px]"
            aria-label="Yeni adım metni"
          />
          <div className="flex gap-2">
            <input
              type="number"
              min="1"
              max="180"
              value={newMinutes}
              onChange={(event) => setNewMinutes(event.target.value)}
              className="field w-20 py-2 text-center text-[13.5px] tabular-nums"
              aria-label="Yeni adım süresi (dakika)"
            />
            <button type="submit" className="btn-ghost shrink-0 px-3 py-2 text-[13px]" disabled={!newStep.trim()}>
              Ekle
            </button>
          </div>
        </form>
      </section>

      <p className="px-1 text-[12px] leading-relaxed text-muted">
        İpucu: bir adım sana hâlâ büyük geliyorsa yanındaki <span className="font-medium">÷</span>{' '}
        düğmesiyle ikiye böl. Küçük adım, kolay başlangıç.
      </p>

      <Modal
        open={confirmDelete}
        title="Plan silinsin mi?"
        description={`“${plan.title}” ve içindeki ${plan.steps.length} adım kalıcı olarak silinecek.`}
        confirmLabel="Evet, sil"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          remove(plan.id)
          notify('Plan silindi')
          navigate('/')
        }}
      />
    </div>
  )
}
