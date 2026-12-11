export default function EmptyState({ emoji = '🌱', title, description, action }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span className="text-3xl" aria-hidden="true">
        {emoji}
      </span>
      <h3 className="text-[20px] font-semibold">{title}</h3>
      {description ? (
        <p className="max-w-sm text-[14px] leading-relaxed text-muted">{description}</p>
      ) : null}
      {action}
    </div>
  )
}
