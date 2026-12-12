import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import CategoryPicker from '../components/CategoryPicker'
import { formatMinutes } from '../interfaces/plan'
import { usePlans } from '../hooks/usePlans'
import { splitIntoSteps, splitObjectives } from '../utils/splitPlan'
import { notify } from '../utils/toast'

export default function NewPlanPage() {
  const { create } = usePlans()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('genel')
  const [manual, setManual] = useState(false)

  // Başlık veya kategori değiştikçe önerilen adımlar canlı güncellenir.
  const preview = useMemo(
    () => (manual || !title.trim() ? [] : splitIntoSteps(title, category)),
    [title, category, manual],
  )
  const objectiveCount = splitObjectives(title).length

  const totalMinutes = preview.reduce((sum, step) => sum + step.minutes, 0)

  const submit = (event) => {
    event.preventDefault()
    if (!title.trim()) return
    const plan = create({
      title,
      category,
      steps: manual ? [] : splitIntoSteps(title, category),
    })
    notify(manual ? 'Plan oluşturuldu — adım ekleyebilirsin' : 'Plan oluşturuldu ve parçalandı ✓')
    navigate(`/plan/${plan.id}`)
  }

  return (
    <div className="space-y-5">
      <div>
        <Link to="/" className="text-[13px] text-muted hover:text-ink">
          ← Planlara dön
        </Link>
        <h1 className="mt-2 text-[30px] leading-tight">Yeni plan</h1>
        <p className="mt-1 text-[14.5px] text-muted">
          Bir veya birkaç hedef yaz; her birini sırayla küçük adımlara bölelim. İstersen boş başlayabilirsin.
        </p>
      </div>

      <form onSubmit={submit} className="space-y-5">
        <div className="card p-5">
          <label htmlFor="plan-title" className="label">
            Neyi yapmak istiyorsun?
          </label>
          <input
            id="plan-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Örn: Final sunumunu hazırla"
            className="field"
            maxLength={90}
            autoFocus
          />
          <p className="mt-2 text-[12px] text-muted">
            Birden fazla işi “Toplantım var, aynı zamanda ödevimi bitirmeliyim” gibi yazabilirsin.
            Ayrı hedefler ayrı adım gruplarına dönüşür.
          </p>

          <div className="mt-5">
            <span className="label">Kategori</span>
            <CategoryPicker value={category} onChange={setCategory} />
          </div>

          <label className="mt-5 flex cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-paper px-3.5 py-3">
            <input
              type="checkbox"
              checked={manual}
              onChange={(event) => setManual(event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#2F5D50]"
            />
            <span className="text-[13.5px] leading-snug">
              <span className="font-medium text-ink">Boş başla, adımları kendim yazayım</span>
              <span className="block text-[12px] text-muted">
                Parçalama önerisi kullanılmaz; adımları plan sayfasında elle eklersin.
              </span>
            </span>
          </label>
        </div>

        {!manual ? (
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <h2 className="text-[15px] font-semibold">Önerilen adımlar</h2>
              <span className="text-[12px] text-muted tabular-nums">
                {objectiveCount > 1 ? `${objectiveCount} iş · ` : ''}
                {preview.length} adım · {formatMinutes(totalMinutes)}
              </span>
            </div>
            {preview.length === 0 ? (
              <p className="px-5 py-8 text-center text-[13.5px] text-muted">
                Başlık yazınca adımlar burada görünecek.
              </p>
            ) : (
              <ol className="divide-y divide-line">
                {preview.map((step, index) => (
                  <li key={step.id} className="flex items-start gap-3 px-5 py-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-moss-soft text-[11px] font-semibold text-moss-deep">
                      {index + 1}
                    </span>
                    <span className="text-[13.5px] leading-snug">{step.text}</span>
                    <span className="ml-auto shrink-0 rounded-md bg-paper px-1.5 py-0.5 text-[11.5px] text-muted tabular-nums">
                      {step.minutes} dk
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <button type="submit" className="btn-primary" disabled={!title.trim()}>
            Planı oluştur
          </button>
          <Link to="/" className="btn-ghost">
            Vazgeç
          </Link>
          <span className="text-[12px] text-muted">Adımları sonra da düzenleyebilirsin.</span>
        </div>
      </form>
    </div>
  )
}
