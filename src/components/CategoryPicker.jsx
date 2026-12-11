import { CATEGORIES } from '../interfaces/plan'

export default function CategoryPicker({ value, onChange }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {CATEGORIES.map((category) => {
        const isActive = category.id === value
        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onChange(category.id)}
            aria-pressed={isActive}
            className={[
              'flex flex-col items-start gap-0.5 rounded-xl border px-3 py-2.5 text-left transition',
              isActive
                ? 'border-moss/50 bg-moss-soft text-moss-deep shadow-[inset_0_0_0_1px_rgba(47,93,80,0.15)]'
                : 'border-line bg-surface text-ink hover:border-ink/20',
            ].join(' ')}
          >
            <span className="text-[13.5px] font-medium">
              <span className="mr-1.5">{category.emoji}</span>
              {category.label}
            </span>
            <span className="text-[11.5px] text-muted">{category.hint}</span>
          </button>
        )
      })}
    </div>
  )
}
