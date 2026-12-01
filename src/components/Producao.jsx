import React from 'react'
import { Num, Card, Field, Kpi, n, pc } from './ui.jsx'

export default function Producao({ s, r, set, upd }) {
  const addAmb = () => upd((d) => { d.amb.push({ k: 'amb' + Date.now(), l: 'Nova especialidade', turnos: 2, cons: 0, prim: 0.4, ind: 0 }) })
  const delAmb = (i) => upd((d) => { d.amb.splice(i, 1) })
  const cls = Math.abs(r.paI.cls - 1) > 0.001
  return (
    <>
      <div className="two">
        <Card title="Pronto-atendimento: atendimentos projetados">
          <div className="grid-f">
            {s.pa.map((x, i) => <Field key={x.k} label={x.l + (x.f === 'p' ? ' (%)' : '')}><Num pct={x.f === 'p'} value={x.v} label={x.l} onChange={(v) => set(['pa', i, 'v'], v)} /></Field>)}
          </div>
          {cls && <p className="alert">A classificação de risco soma {pc(r.paI.cls)}; deve somar 100%.</p>}
        </Card>
        <Card title="Indicadores do PA">
          <div className="kpis k2">
            <Kpi label="Atendimentos/mês" value={n(r.paI.total)} />
            <Kpi label="Atendimentos/dia" value={n(r.paI.dia)} />
            <Kpi label="Adulto: atendimentos por consultório/hora" value={n(r.paI.consAdultoH, 2)} tone={r.paI.consAdultoH > 4 ? 'bad' : ''} sub="referência: até 3 a 4 por hora" />
            <Kpi label="Pediatria: atendimentos por consultório/hora" value={n(r.paI.consPedH, 2)} tone={r.paI.consPedH > 4 ? 'bad' : ''} />
            <Kpi label="Pacientes em observação/mês" value={n(r.paI.obs)} />
            <Kpi label="Internações originadas no PA/mês" value={n(r.paI.int)} />
          </div>
        </Card>
      </div>
      <Card title="Ambulatório" aside={<button className="btn sm" onClick={addAmb}>+ Especialidade</button>}>
        <div className="tw"><table>
          <thead><tr><th>Especialidade</th><th className="r">Turnos 4 h/sem</th><th className="r">Consultas/mês</th><th className="r">% 1ª consulta</th><th className="r">Indicação cirúrgica %</th><th className="r">Cirurgias indicadas</th><th className="r">Capacidade</th><th className="r">Uso</th><th></th></tr></thead>
          <tbody>
            {r.amb.map((a, i) => (
              <tr key={a.k}>
                <td><Num text wide value={a.l} label="Especialidade" onChange={(v) => set(['amb', i, 'l'], v)} /></td>
                <td className="r"><Num value={a.turnos} label="Turnos" onChange={(v) => set(['amb', i, 'turnos'], v)} /></td>
                <td className="r"><Num value={a.cons} label="Consultas" onChange={(v) => set(['amb', i, 'cons'], v)} /></td>
                <td className="r"><Num pct value={a.prim} label="% primeira" onChange={(v) => set(['amb', i, 'prim'], v)} /></td>
                <td className="r"><Num pct value={a.ind} label="% indicação" onChange={(v) => set(['amb', i, 'ind'], v)} /></td>
                <td className="r">{n(a.indicadas)}</td><td className="r">{n(a.cap)}</td>
                <td className={'r ' + (a.uso > 1 ? 'red b' : '')}>{pc(a.uso)}</td>
                <td><button className="x" aria-label="Remover" onClick={() => delAmb(i)}>×</button></td>
              </tr>
            ))}
            <tr className="tot"><td>Total</td><td></td><td className="r">{n(r.ambT.cons)}</td><td></td><td></td><td className="r">{n(r.ambT.indicadas)}</td><td className="r">{n(r.ambT.cap)}</td><td className="r">{pc(r.ambT.uso)}</td><td></td></tr>
          </tbody>
        </table></div>
        <div className="row"><Field label="Consultas por hora por consultório"><Num value={s.consHora} onChange={(v) => set(['consHora'], v)} /></Field>
          <p className="hint">Capacidade = turnos × 4 h × 4,33 semanas × consultas/hora. Cirurgias indicadas = consultas × % 1ª consulta × taxa de indicação.</p></div>
      </Card>
      <Card title="Internações projetadas por clínica">
        <div className="tw"><table>
          <thead><tr><th>Clínica</th><th className="r">Internações/mês</th><th className="r">Capacidade de saídas (leitos)</th><th className="r">Uso</th></tr></thead>
          <tbody>
            {r.int.map((x, i) => (
              <tr key={x.k}><td>{x.l}</td><td className="r"><Num value={x.v} label={x.l} onChange={(v) => set(['int', i, 'v'], v)} /></td><td className="r">{n(x.cap)}</td><td className={'r ' + (x.uso > 1 ? 'red b' : '')}>{pc(x.uso)}</td></tr>
            ))}
            <tr className="tot"><td>Total</td><td className="r">{n(r.intT.v)}</td><td className="r">{n(r.intT.cap)}</td><td className="r">{pc(r.intT.uso)}</td></tr>
          </tbody>
        </table></div>
      </Card>
    </>
  )
}
