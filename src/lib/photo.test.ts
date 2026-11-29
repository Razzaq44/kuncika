import { describe, expect, it } from 'vitest'
import { photoSrcSet } from './photo'

const commons = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Agya_front.jpg/960px-Agya_front.jpg?utm_source=commons.wikimedia.org'

describe('photoSrcSet', () => {
  it('offers smaller Wikimedia thumbnails next to the full one and keeps the query', () => {
    expect(photoSrcSet(commons, [500])).toBe(
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Agya_front.jpg/500px-Agya_front.jpg?utm_source=commons.wikimedia.org 500w, ' + commons + ' 960w',
    )
  })

  it('skips widths that are not smaller than the stored one', () => {
    expect(photoSrcSet(commons, [960, 1280])).toBeUndefined()
  })

  it('leaves any other address alone', () => {
    expect(photoSrcSet('https://cdn.example.com/cars/agya.jpg', [500])).toBeUndefined()
  })
})
