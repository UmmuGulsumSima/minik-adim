import { useCallback, useEffect, useState } from 'react'
import { uid } from '../interfaces/plan'
import { splitIntoSteps, splitStep as splitStepUtil } from '../utils/splitPlan'

const STORAGE_KEY = 'minik-adim:plans:v1'

/**
 * Basit bir modül-içi store + localStorage senkronizasyonu.
 * Böylece tüm sayfalar (HomePage, PlanDetailPage...) aynı state'i paylaşır.
 */
let state = readStore()
const subscribers = new Set()

function readStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch (error) {
    console.warn('localStorage okunamadı, demo verilerle başlanıyor.', error)
  }
  return seedPlans()
}

function persist(next) {
  state = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch (error) {
    console.warn('localStorage yazılamadı.', error)
  }
  subscribers.forEach((fn) => fn())
}

function seedPlans() {
  const now = Date.now()
  const hoursAgo = (h) => now - h * 60 * 60 * 1000

  const sunum = splitIntoSteps('Final sunumu', 'sunum')
  sunum[0].done = true
  sunum[0].doneAt = hoursAgo(6)
  sunum[1].done = true
  sunum[1].doneAt = hoursAgo(2)

  const kod = splitIntoSteps('React proje ödevini bitir', 'kod')
  kod[0].done = true
  kod[0].doneAt = hoursAgo(26)

  return [
    {
      id: 'demo-sunum',
      title: 'Final sunumu',
      category: 'sunum',
      steps: sunum,
      createdAt: hoursAgo(30),
      updatedAt: hoursAgo(2),
    },
    {
      id: 'demo-kod',
      title: 'React proje ödevini bitir',
      category: 'kod',
      steps: kod,
      createdAt: hoursAgo(50),
      updatedAt: hoursAgo(26),
    },
    {
      id: 'demo-oda',
      title: 'Odayı ve masayı topla',
      category: 'temizlik',
      steps: splitIntoSteps('Oda', 'temizlik'),
      createdAt: hoursAgo(8),
      updatedAt: hoursAgo(8),
    },
  ]
}

/* ----------------------------- İşlemler (CRUD) ----------------------------- */

export const plansApi = {
  /** EKLE — yeni plan oluşturur. */
  create({ title, category = 'genel', steps }) {
    const now = Date.now()
    const plan = {
      id: uid(),
      title: (title || 'Yeni plan').trim(),
      category,
      steps: steps && steps.length ? steps : splitIntoSteps(title, category),
      createdAt: now,
      updatedAt: now,
    }
    persist([plan, ...state])
    return plan
  },

  /** GÜNCELLE — plan seviyesinde alan güncellemesi. */
  update(planId, patch) {
    persist(
      state.map((plan) =>
        plan.id === planId ? { ...plan, ...patch, updatedAt: Date.now() } : plan,
      ),
    )
  },

  /** SİL — planı kaldırır. */
  remove(planId) {
    persist(state.filter((plan) => plan.id !== planId))
  },

  /** EKLE — plana adım ekler. */
  addStep(planId, step) {
    persist(
      state.map((plan) =>
        plan.id === planId
          ? {
              ...plan,
              steps: [...plan.steps, { id: uid(), done: false, doneAt: null, energy: 'mid', ...step }],
              updatedAt: Date.now(),
            }
          : plan,
      ),
    )
  },

  /** GÜNCELLE — adım metni / süresi / enerjisi. */
  updateStep(planId, stepId, patch) {
    persist(
      state.map((plan) =>
        plan.id === planId
          ? {
              ...plan,
              steps: plan.steps.map((step) => (step.id === stepId ? { ...step, ...patch } : step)),
              updatedAt: Date.now(),
            }
          : plan,
      ),
    )
  },

  /** GÜNCELLE — adımı tamamlandı / tamamlanmadı olarak işaretler. */
  toggleStep(planId, stepId) {
    persist(
      state.map((plan) =>
        plan.id === planId
          ? {
              ...plan,
              steps: plan.steps.map((step) =>
                step.id === stepId
                  ? { ...step, done: !step.done, doneAt: !step.done ? Date.now() : null }
                  : step,
              ),
              updatedAt: Date.now(),
            }
          : plan,
      ),
    )
  },

  /** SİL — tek bir adımı kaldırır. */
  removeStep(planId, stepId) {
    persist(
      state.map((plan) =>
        plan.id === planId
          ? { ...plan, steps: plan.steps.filter((step) => step.id !== stepId), updatedAt: Date.now() }
          : plan,
      ),
    )
  },

  /** GÜNCELLE — adımın sırasını değiştirir (-1 yukarı, +1 aşağı). */
  moveStep(planId, stepId, direction) {
    persist(
      state.map((plan) => {
        if (plan.id !== planId) return plan
        const steps = [...plan.steps]
        const index = steps.findIndex((step) => step.id === stepId)
        const target = index + direction
        if (index < 0 || target < 0 || target >= steps.length) return plan
        ;[steps[index], steps[target]] = [steps[target], steps[index]]
        return { ...plan, steps, updatedAt: Date.now() }
      }),
    )
  },

  /** GÜNCELLE — bir adımı iki küçük adıma böler. */
  splitStep(planId, stepId) {
    persist(
      state.map((plan) => {
        if (plan.id !== planId) return plan
        const index = plan.steps.findIndex((step) => step.id === stepId)
        if (index < 0) return plan
        const parts = splitStepUtil(plan.steps[index])
        const steps = [...plan.steps.slice(0, index), ...parts, ...plan.steps.slice(index + 1)]
        return { ...plan, steps, updatedAt: Date.now() }
      }),
    )
  },

  /** Demo verilerine dön. */
  reset() {
    persist(seedPlans())
  },
}

/* --------------------------------- Hook ---------------------------------- */

export function usePlans() {
  const [, force] = useState(0)

  useEffect(() => {
    const listener = () => force((value) => value + 1)
    subscribers.add(listener)
    return () => subscribers.delete(listener)
  }, [])

  const getPlan = useCallback((planId) => state.find((plan) => plan.id === planId), [])

  return { plans: state, getPlan, ...plansApi }
}
