const listeners = new Set()

/** Basit bildirim (toast) kanalı — herhangi bir bileşenden çağrılabilir. */
export function notify(message) {
  listeners.forEach((listener) => listener(message))
}

export function subscribeToast(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
