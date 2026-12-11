import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { planStats } from '../interfaces/plan'
import { usePlans } from '../hooks/usePlans'
import { notify } from '../utils/toast'

const PRESETS = [2, 5, 10, 15, 25]

function twoDigits(value) {
  return String(value).padStart(2, '0')
}

/** Süre bitince kısa ve yumuşak bir bip çalar. */
function gentleBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = 660
    gain.gain.setValueAtTime(0.0001, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.06)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.1)
    oscillator.connect(gain).connect(ctx.destination)
    oscillator.start()
    oscillator.stop(ctx.currentTime + 1.2)
  } catch {
    /* ses desteklenmiyorsa sessizce devam et */
  }
}

export default function FocusPage() {
  const { planId } = useParams()
  const { plans, toggleStep, addStep } = usePlans()
  const plan = plans.find((item) => item.id === planId)
  const stats = plan ? planStats(plan) : null
  const current = stats?.next ?? null

  const [duration, setDuration] = useState(10)
  const [left, setLeft] = useState(600)
  const [running, setRunning] = useState(false)
  const beepedRef = useRef(false)

  // Adım değişince sayaç adımın tahmini süresine döner.
  useEffect(() => {
    if (!current) return
    const minutes = Math.min(30, Math.max(2, current.minutes))
    setDuration(minutes)
    setLeft(minutes * 60)
    setRunning(false)
    beepedRef.current = false
  }, [current?.id])

  useEffect(() => {
    if (!running) return undefined
    const timer = setInterval(() => {
      setLeft((value) => {
        if (value <= 1) {
          setRunning(false)
          return 0
        }
        return value - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [running])

  useEffect(() => {
    if (left === 0 && !beepedRef.current) {
      beepedRef.current = true
      gentleBeep()
      notify('Süre doldu — bir nefes al, sonra devam')
    }
  }, [left])

  const chooseDuration = (minutes) => {
    setDuration(minutes)
    setLeft(minutes * 60)
    setRunning(false)
    beepedRef.current = false
  }

  const completeCurrent = () => {
    if (!current) return
    toggleStep(plan.id, current.id)
    notify('Adım tamamlandı 🌾')
    setRunning(false)
  }

  if (!plan) {
    return (
      <div className="card p-8 text-center">
        <h1 className="text-[22px]">Plan bulunamadı</h1>
        <Link to="/" className="btn-primary mt-5">
          Planlara dön
        </Link>
      </div>
    )
  }

  if (!current) {
    return (
      <div className="card p-10 text-center">
        <p className="text-4xl" aria-hidden="true">
          🌾
        </p>
        <h1 className="mt-3 text-[28px] font-semibold">Hepsi bitti</h1>
        <p className="mx-auto mt-2 max-w-sm text-[14.5px] leading-relaxed text-muted">
          “{plan.title}” planındaki tüm adımlar tamam. Bir sonraki küçük adımı eklemek istersen
          buradayız.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link to={`/plan/${plan.id}`} className="btn-primary">
            Planı incele
          </Link>
          <Link to="/" className="btn-ghost">
            Planlara dön
          </Link>
        </div>
      </div>
    )
  }

  const minutes = Math.floor(left / 60)
  const seconds = left % 60
  const progress = duration > 0 ? ((duration * 60 - left) / (duration * 60)) * 100 : 0

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Link to={`/plan/${plan.id}`} className="text-[13px] text-muted hover:text-ink">
          ← Plana dön
        </Link>
        <span className="text-[12px] uppercase tracking-[0.16em] text-moss">Odak modu</span>
      </div>

      <section className="card overflow-hidden">
        <div className="border-b border-line bg-gradient-to-b from-moss-soft/60 to-transparent px-6 pb-6 pt-6">
          <div className="flex items-center justify-between text-[12px] text-muted">
            <span className="truncate pr-3">{plan.title}</span>
            <span className="shrink-0 tabular-nums">
              Adım {stats.done + 1}/{stats.total}
            </span>
          </div>

          <h1 className="mt-3 text-[26px] font-semibold leading-[1.2] sm:text-[30px]">
            {current.text}
          </h1>
          <p className="mt-2 text-[13px] text-muted">
            Şu an sadece bu. Geri kalanı sen dönene kadar bekleyebilir.
          </p>
        </div>

        <div className="flex flex-col items-center gap-6 px-6 py-8">
          <div className="flex w-full flex-col items-center gap-4">
            <div className="text-center">
              <div
                className="font-display text-[60px] font-semibold leading-none tabular-nums sm:text-[72px]"
                aria-live="polite"
              >
                {twoDigits(minutes)}:{twoDigits(seconds)}
              </div>
              <div className="mt-2 text-[11.5px] uppercase tracking-[0.16em] text-muted">
                {running ? 'devam ediyor' : left === 0 ? 'süre doldu' : 'hazır'}
              </div>
            </div>
            <div className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-line/70">
              <div
                className="h-full rounded-full bg-moss transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-1.5">
            {[...new Set([...PRESETS, duration])].sort((a, b) => a - b).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => chooseDuration(preset)}
                aria-pressed={duration === preset}
                className={`chip py-1 text-[12.5px] tabular-nums ${duration === preset ? 'chip-active' : ''}`}
              >
                {preset} dk
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((value) => !value)}
              className="btn-primary min-w-[130px] py-3"
            >
              {running ? 'Duraklat' : left === 0 ? 'Yeniden başlat' : 'Başla'}
            </button>
            <button type="button" onClick={() => chooseDuration(duration)} className="btn-ghost py-3">
              Sıfırla
            </button>
            <button type="button" onClick={completeCurrent} className="btn-ghost py-3">
              Adımı bitirdim ✓
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              addStep(plan.id, {
                text: `Sadece ısınma: ${current.text} için gerekeni hazırla`,
                minutes: 2,
                energy: 'low',
              })
              notify('2 dakikalık ısınma adımı eklendi')
            }}
            className="text-[12.5px] text-muted underline decoration-line underline-offset-4 hover:text-ink"
          >
            Bu adım hâlâ büyük mü? 2 dakikalık ısınma adımı ekle
          </button>
        </div>
      </section>

      <div className="card flex items-start gap-3 p-4">
        <span className="mt-0.5 text-[15px]" aria-hidden="true">
          💡
        </span>
        <p className="text-[12.5px] leading-relaxed text-muted">
          Kural: sayaç bittiğinde devam etmek zorunda değilsin. Ayağa kalk, su iç; geri dönmek
          istersen aynı adım burada duruyor. Yarım kalan adım da ilerlemedir.
        </p>
      </div>
    </div>
  )
}
