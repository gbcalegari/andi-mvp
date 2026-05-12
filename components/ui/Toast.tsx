'use client'

import { useEffect, useState } from 'react'

export interface ToastMessage {
  id: string
  text: string
}

let toastListeners: ((msg: ToastMessage) => void)[] = []

export function showToast(text: string) {
  const msg: ToastMessage = { id: Math.random().toString(36).slice(2), text }
  toastListeners.forEach((fn) => fn(msg))
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  useEffect(() => {
    const listener = (msg: ToastMessage) => {
      setToasts((prev) => [...prev, msg])
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== msg.id))
      }, 3000)
    }
    toastListeners.push(listener)
    return () => {
      toastListeners = toastListeners.filter((l) => l !== listener)
    }
  }, [])

  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 items-center pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="bg-gray-900 text-white text-sm px-4 py-2 rounded-full shadow-lg animate-fade-in"
        >
          {t.text}
        </div>
      ))}
    </div>
  )
}
