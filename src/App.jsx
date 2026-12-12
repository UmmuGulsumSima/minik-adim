import { Navigate, Route, Routes } from 'react-router-dom'
import Header from './components/Header.jsx'
import Toast from './components/Toast'
import FocusPage from './pages/FocusPage'
import HomePage from './pages/HomePage'
import NewPlanPage from './pages/NewPlanPage'
import PlanDetailPage from './pages/PlanDetailPage'

export default function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-20 pt-6">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/yeni" element={<NewPlanPage />} />
          <Route path="/plan/:planId" element={<PlanDetailPage />} />
          <Route path="/odak/:planId" element={<FocusPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="border-t border-line/70 px-4 py-6">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-1 text-[11.5px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>Minik Adım · React + Vite + Tailwind CSS · veriler tarayıcında (localStorage)</span>
          <span>DEHB dostu: tek ekran, tek adım, sıfır baskı.</span>
        </div>
      </footer>

      <Toast />
    </div>
  )
}
