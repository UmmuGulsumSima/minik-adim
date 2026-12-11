import { useEffect, useState } from 'react'
import { subscribeToast } from '../utils/toast'

export default function Toast() {
  const [message, setMessage] = useState(null)

  useEffect(() => {
    let timer
    const unsubscribe = subscribeToast((next) => {
      setMessage(next)
      clearTimeout(timer)
      timer = setTimeout(() => setMessage(null), 2600)
    })
    return () => {
      clearTimeout(timer)
      unsubscribe()
    }
  }, [])

  if (!message) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      <div className="animate-slide-up rounded-full bg-ink px-5 py-2.5 text-[13.5px] font-medium text-paper shadow-lg">
        {message}
      </div>
    </div>
  )
}
