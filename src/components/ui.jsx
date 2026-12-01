import React from 'react'

export const brl = (v, d = 0) => (isFinite(v) ? v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: d, minimumFractionDigits: d }) : '—')
export const kbrl = (v) => { if (!isFinite(v)) return '—'; const a = Math.abs(v), sg = v < 0 ? '-' : ''; return a >= 1e6 ? sg + 'R$ ' + (a / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' mi' : a >= 1e4 ? sg + 'R$ ' + Math.round(a / 1e3).toLocaleString('pt-BR') + ' mil' : brl(v) }
export const n = (v, d = 0) => (isFinite(v) ? v.toLocaleString('pt-BR', { maximumFractionDigits: d, minimumFractionDigits: d }) : '—')
export const pc = (v, d = 0) => (isFinite(v) ? (v * 100).toLocaleString('pt-BR', { maximumFractionDigits: d, minimumFractionDigits: d }) + '%' : '—')

export function Num({ value, onChange, pct, step = 'any', label, wide, text, mid }) {
  if (text) return <input className={'in' + (wide ? ' wide' : '') + (mid ? ' mid' : '')} value={value ?? ''} aria-label={label} onChange={(e) => onChange(e.target.value)} />
  const shown = value === '' || value === null || value === undefined ? '' : pct ? +(value * 100).toFixed(2) : value
  return (
    <input className={'in num' + (wide ? ' wide' : '')} type="number" inputMode="decimal" step={step} value={shown} aria-label={label}
      onChange={(e) => { const raw = e.target.value; const v = raw === '' ? 0 : parseFloat(raw.replace(',', '.')); onChange(isNaN(v) ? 0 : pct ? v / 100 : v) }} />
  )
}

export const Kpi = ({ label, value, tone, sub }) => (
  <div className={'kpi ' + (tone || '')}><span>{label}</span><b>{value}</b>{sub && <small>{sub}</small>}</div>
)

export const Card = ({ title, children, aside, className = '' }) => (
  <section className={'card ' + className}>
    {(title || aside) && <header className="card-h"><h3>{title}</h3>{aside}</header>}
    {children}
  </section>
)

export const Field = ({ label, children }) => <label className="field"><span>{label}</span>{children}</label>

export function Bars({ rows, fmt = kbrl, diverging }) {
  const max = Math.max(1, ...rows.map((r) => Math.abs(r.v)))
  return (
    <div className="bars">
      {rows.map((r) => (
        <div className="bar" key={r.l}>
          <span className="bl" title={r.l}>{r.l}</span>
          <div className={'bt' + (diverging ? ' div' : '')}>
            {diverging
              ? <i className={r.v < 0 ? 'neg' : 'pos'} style={{ width: (Math.abs(r.v) / max) * 50 + '%', [r.v < 0 ? 'right' : 'left']: '50%' }} />
              : <i style={{ width: (Math.abs(r.v) / max) * 100 + '%' }} className={r.v < 0 ? 'neg' : ''} />}
          </div>
          <span className={'bv' + (r.v < 0 ? ' red' : '')}>{fmt(r.v)}</span>
        </div>
      ))}
    </div>
  )
}
