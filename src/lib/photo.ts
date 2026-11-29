const wikimediaThumbnail = /^(https:\/\/(?:upload|thumb)\.wikimedia\.org\/.+\/)(\d+)px-([^/?]+)(\?.*)?$/

export function photoSrcSet(url: string, widths: number[]): string | undefined {
  const match = wikimediaThumbnail.exec(url)
  if (!match) return undefined
  const [, base, full, name, query = ''] = match
  const smaller = widths.filter((width) => width < Number(full))
  if (smaller.length === 0) return undefined
  return [...smaller.map((width) => `${base}${width}px-${name}${query} ${width}w`), `${url} ${full}w`].join(', ')
}
