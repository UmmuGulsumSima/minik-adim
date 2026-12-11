import { Link } from 'react-router-dom'
import { doneToday } from '../interfaces/plan'
import { usePlans } from '../hooks/usePlans'

function BrandMark() {
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-moss text-paper">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <path
          d="M5 15.5l4-4 3 3L19 7"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

export default function Header() {
  const { plans } = usePlans()
  const today = doneToday(plans)

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/85 backdrop-blur">
      <div className="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2.5">
          <BrandMark />
          <span className="flex flex-col leading-none">
            <span className="font-display text-[19px] font-semibold">Minik Adım</span>
            <span className="hidden text-[11px] font-medium uppercase tracking-[0.14em] text-muted sm:block">
              DEHB dostu plan parçalayıcı
            </span>
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-2">
          <span
            className="hidden items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[12.5px] text-muted sm:inline-flex"
            title="Bugün tamamlanan adım sayısı"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-moss" />
            Bugün {today} adım
          </span>
          <Link to="/yeni" className="btn-primary">
            <span className="text-base leading-none">+</span> Yeni plan
          </Link>
        </div>
      </div>
    </header>
  )
}
