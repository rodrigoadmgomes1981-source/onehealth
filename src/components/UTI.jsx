import React from 'react'
import { Num, Card, Field, n, pc } from './ui.jsx'

const M = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12']

function Curva({ oc, meta = 0.85 }) {
  return (
    <div className="curva" role="img" aria-label="Ocupação por mês">
      <div className="meta" style={{ bottom: meta * 100 + '%' }}><span>meta {pc(meta)}</span></div>
      {oc.map((o, i) => (
        <div className="col" key={i}>
          <i style={{ height: Math.min(o, 1) * 100 + '%' }} className={o >= meta ? 'ok' : ''} />
          <span>{i + 1}</span>
        </div>
      ))}
    </div>
  )
}

export default function UTI({ r, set, upd }) {
  const rampa = (i) => upd((d) => { const u = d.uti[i]; const ini = u.oc[0], fim = u.oc[11]; u.oc = u.oc.map((_, m) => +(ini + (fim - ini) * Math.min(1, m / 7)).toFixed(3)) })
  return (
    <>
      <p className="lead">Curva de maturação da ocupação no primeiro ano. Informe a ocupação projetada de cada mês; a meta de referência é 85%.</p>
      <div className="kpis k4">
        {r.uti.map((u) => <div className="kpi" key={u.k}><span>{u.l}: média do ano</span><b>{pc(u.media)}</b><small>{n(u.leitos)} leitos · {n(u.pdAno)} pacientes-dia/ano</small></div>)}
        <div className="kpi"><span>Todas as UTIs (ponderada)</span><b>{pc(r.utiMedia)}</b></div>
      </div>
      {r.uti.map((u, i) => (
        <Card key={u.k} title={u.l} aside={<button className="btn sm ghost" onClick={() => rampa(i)}>Suavizar curva M1 → M12</button>}>
          <div className="uti">
            <div>
              <div className="row">
                <Field label="Leitos"><Num value={u.leitos} onChange={(v) => set(['uti', i, 'leitos'], v)} /></Field>
                <Field label="TMP (dias)"><Num value={u.tmp} onChange={(v) => set(['uti', i, 'tmp'], v)} /></Field>
              </div>
              <div className="mgrid">
                {u.oc.map((o, m) => <Field key={m} label={M[m] + ' %'}><Num pct value={o} label={`${u.l} mês ${m + 1}`} onChange={(v) => set(['uti', i, 'oc', m], v)} /></Field>)}
              </div>
            </div>
            <Curva oc={u.oc} />
          </div>
          <div className="tw"><table className="compact">
            <thead><tr><th></th>{M.map((m) => <th className="r" key={m}>{m}</th>)}<th className="r">Ano</th></tr></thead>
            <tbody>
              <tr><td>Pacientes-dia</td>{u.meses.map((x, m) => <td className="r" key={m}>{n(x.pd)}</td>)}<td className="r b">{n(u.pdAno)}</td></tr>
              <tr><td>Saídas</td>{u.meses.map((x, m) => <td className="r" key={m}>{n(x.saidas)}</td>)}<td className="r b">{n(u.saidasAno)}</td></tr>
              <tr><td>Leitos vagos/dia</td>{u.meses.map((x, m) => <td className="r" key={m}>{n(x.vagos, 1)}</td>)}<td></td></tr>
            </tbody>
          </table></div>
        </Card>
      ))}
    </>
  )
}
