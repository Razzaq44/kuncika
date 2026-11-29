const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }
const lum = (rgb) => 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2])
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return ((x + 0.05) / (y + 0.05)).toFixed(2) }
const mix = (fg, bg, pct) => fg.map((v, i) => Math.round(v * pct + bg[i] * (1 - pct)))
const t = { bg: '#F6F3EF', surface: '#FFFFFF', text: '#38332E', muted: '#544C44', line: '#857B71', rule: '#E5DFD7', ink: '#38332E', onInk: '#F6F3EF', cta: '#FF8A1F', onCta: '#2B1500', ctaBorder: '#B85500', success: '#05603A', warning: '#7A4204', danger: '#9B2316' }
const H = Object.fromEntries(Object.entries(t).map(([k, v]) => [k, hex(v)]))
const rows = [['text/bg', 'text', 'bg'], ['text/surface', 'text', 'surface'], ['muted/bg', 'muted', 'bg'], ['muted/surface', 'muted', 'surface'], ['line/bg (3:1)', 'line', 'bg'], ['line/surface (3:1)', 'line', 'surface'], ['onInk/ink', 'onInk', 'ink'], ['onCta/cta', 'onCta', 'cta'], ['ctaBorder/surface', 'ctaBorder', 'surface'], ['ctaBorder/bg', 'ctaBorder', 'bg'], ['text (focus ring)/bg', 'text', 'bg']]
for (const [l, a, b] of rows) console.log(l.padEnd(24), ratio(H[a], H[b]))
for (const s of ['success', 'warning', 'danger']) { const tint = mix(H[s], H.surface, 0.12); console.log((s + ' on 12% tint').padEnd(24), ratio(H[s], tint), 'tint=#' + tint.map(v => v.toString(16).padStart(2, '0')).join('')) }
const muted12 = mix(H.muted, H.surface, 0.12); console.log('muted on 12% tint'.padEnd(24), ratio(H.muted, muted12))
