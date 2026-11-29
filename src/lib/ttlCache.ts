const maxEntries = 200
const entries = new Map<string, { at: number; value: Promise<unknown> }>()

export function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = entries.get(key)
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as Promise<T>
  const value = load()
  entries.delete(key)
  entries.set(key, { at: Date.now(), value })
  if (entries.size > maxEntries) entries.delete(entries.keys().next().value as string)
  value.catch(() => {
    if (entries.get(key)?.value === value) entries.delete(key)
  })
  return value
}

export function clearCached() {
  entries.clear()
}
