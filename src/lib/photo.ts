const wikimediaThumbnail = /^(https:\/\/(?:upload|thumb)\.wikimedia\.org\/.+\/)(\d+)px-([^/?]+)(\?.*)?$/

export function photoSrcSet(url: string, widths: number[]): string | undefined {
  const match = wikimediaThumbnail.exec(url)
  if (!match) return undefined
  const [, base, full, name, query = ''] = match
  const smaller = widths.filter((width) => width < Number(full))
  if (smaller.length === 0) return undefined
  return [...smaller.map((width) => `${base}${width}px-${name}${query} ${width}w`), `${url} ${full}w`].join(', ')
}

export async function shrinkPhoto(file: File, longestSide = 2000): Promise<File> {
  const image = await createImageBitmap(file)
  const scale = Math.min(1, longestSide / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
  return blob ? new File([blob], file.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' }) : file
}
