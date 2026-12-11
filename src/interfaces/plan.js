/**
 * Uygulamanın veri modeli ve sabitleri.
 * Proje yönergesindeki "Interfaces" klasörü bu dosyayı barındırır:
 * tipler (JSDoc), kategoriler, enerji seviyeleri ve yardımcı sabitler.
 *
 * @typedef {'yazma'|'kod'|'temizlik'|'sunum'|'okuma'|'alisveris'|'genel'} CategoryId
 * @typedef {'low'|'mid'|'high'} EnergyId
 *
 * @typedef {Object} Step
 * @property {string}      id       - benzersiz kimlik
 * @property {string}      text     - adımın kısa tanımı
 * @property {number}      minutes  - tahmini süre (dakika)
 * @property {EnergyId}    energy   - gereken enerji
 * @property {boolean}     done     - tamamlandı mı
 * @property {number|null} doneAt   - tamamlanma zamanı (ms)
 *
 * @typedef {Object} Plan
 * @property {string}      id
 * @property {string}      title
 * @property {CategoryId}  category
 * @property {Step[]}      steps
 * @property {number}      createdAt
 * @property {number}      updatedAt
 */

/** @type {{id: CategoryId, label: string, emoji: string, hint: string}[]} */
export const CATEGORIES = [
  { id: 'yazma', label: 'Yazı / Ödev', emoji: '✍️', hint: 'Makale, ödev, rapor' },
  { id: 'kod', label: 'Kod / Proje', emoji: '⌨️', hint: 'Yazılım, ödev projesi' },
  { id: 'temizlik', label: 'Temizlik / Düzen', emoji: '🧺', hint: 'Oda, ev, masa' },
  { id: 'sunum', label: 'Sunum', emoji: '🎤', hint: 'Slayt, konuşma' },
  { id: 'okuma', label: 'Okuma / Çalışma', emoji: '📖', hint: 'Kitap, sınav' },
  { id: 'alisveris', label: 'Alışveriş / Hazırlık', emoji: '🛒', hint: 'Liste, çıkış' },
  { id: 'genel', label: 'Genel', emoji: '🌱', hint: 'Diğer her şey' },
]

/** @type {Record<EnergyId, {label: string, dot: string, text: string}>} */
export const ENERGY = {
  low: { label: 'Düşük enerji', dot: 'bg-moss', text: 'text-moss' },
  mid: { label: 'Orta enerji', dot: 'bg-amber', text: 'text-amber' },
  high: { label: 'Yüksek enerji', dot: 'bg-clay', text: 'text-clay' },
}

export const FILTERS = [
  { id: 'all', label: 'Tümü' },
  { id: 'active', label: 'Devam eden' },
  { id: 'done', label: 'Bitmiş' },
]

/** Kısa, çakışmayan kimlik üretir. */
export function uid() {
  return Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3)
}

/** @param {string} category @returns {{label: string, emoji: string}} */
export function categoryOf(category) {
  return CATEGORIES.find((c) => c.id === category) ?? CATEGORIES[CATEGORIES.length - 1]
}

/** @param {Plan} plan */
export function planStats(plan) {
  const total = plan.steps.length
  const done = plan.steps.filter((s) => s.done).length
  const remaining = plan.steps.filter((s) => !s.done).reduce((sum, s) => sum + s.minutes, 0)
  const totalMinutes = plan.steps.reduce((sum, s) => sum + s.minutes, 0)
  const next = plan.steps.find((s) => !s.done) ?? null
  const percent = total === 0 ? 0 : Math.round((done / total) * 100)
  return { total, done, remaining, totalMinutes, next, percent, complete: total > 0 && done === total }
}

/** Bugün tamamlanan adımların sayısı (tüm planlar). @param {Plan[]} plans */
export function doneToday(plans) {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const from = start.getTime()
  let count = 0
  for (const plan of plans) {
    for (const step of plan.steps) {
      if (step.done && step.doneAt && step.doneAt >= from) count += 1
    }
  }
  return count
}

/** "12 dk" / "1 sa 5 dk" */
export function formatMinutes(minutes) {
  if (minutes < 60) return `${minutes} dk`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m === 0 ? `${h} sa` : `${h} sa ${m} dk`
}
