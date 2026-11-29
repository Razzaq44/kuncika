const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }
const lum = (rgb) => 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2])
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return ((x + 0.05) / (y + 0.05)).toFixed(2) }
const mix = (fg, bg, pct) => fg.map((v, i) => Math.round(v * pct + bg[i] * (1 - pct)))
const themes = {
  light: { bg: '#EEF6FD', wash: '#EEF6FD', surface: '#FFFFFF', text: '#162631', muted: '#425460', line: '#808D96', rule: '#DCE6EE', ink: '#00243A', onInk: '#EEF6FD', cta: '#0275AC', onCta: '#FFFFFF', ctaBorder: '#025884', success: '#016035', warning: '#6C4701', danger: '#892A24' },
  dark: { bg: '#0B1014', wash: '#0B1014', surface: '#13191D', text: '#E5ECF1', muted: '#ACB9C3', line: '#5C6871', rule: '#223039', ink: '#02080E', onInk: '#E5ECF1', cta: '#00A6F2', onCta: '#090E12', ctaBorder: '#81C8F9', success: '#72D699', warning: '#E7B369', danger: '#FFA194' },
}
const rows = [['text/bg', 'text', 'bg'], ['text/surface', 'text', 'surface'], ['muted/bg', 'muted', 'bg'], ['muted/surface', 'muted', 'surface'], ['line/bg (3:1)', 'line', 'bg'], ['line/surface (3:1)', 'line', 'surface'], ['onInk/ink', 'onInk', 'ink'], ['onCta/cta', 'onCta', 'cta'], ['cta/bg (3:1)', 'cta', 'bg'], ['muted/wash', 'muted', 'wash'], ['ctaBorder/surface', 'ctaBorder', 'surface'], ['ctaBorder/bg', 'ctaBorder', 'bg'], ['text (focus ring)/bg', 'text', 'bg']]
for (const [name, t] of Object.entries(themes)) {
  console.log(`--- ${name}`)
  const H = Object.fromEntries(Object.entries(t).map(([k, v]) => [k, hex(v)]))
  for (const [l, a, b] of rows) console.log(l.padEnd(24), ratio(H[a], H[b]))
  for (const s of ['success', 'warning', 'danger']) { const tint = mix(H[s], H.surface, 0.12); console.log((s + ' on 12% tint').padEnd(24), ratio(H[s], tint), 'tint=#' + tint.map(v => v.toString(16).padStart(2, '0')).join('')) }
  const muted12 = mix(H.muted, H.surface, 0.12); console.log('muted on 12% tint'.padEnd(24), ratio(H.muted, muted12))
}
