import React from 'react'
import { Num, Card, Field, n, pc } from './ui.jsx'

export default function Estrutura({ s, r, set }) {
  return (
    <>
      <Card title="Identificação">
        <div className="grid-f">
          {s.id.map((x, i) => <Field key={x.k} label={x.l}><Num text wide value={x.v} label={x.l} onChange={(v) => set(['id', i, 'v'], v)} /></Field>)}
          <Field label="Dias por mês (média)"><Num value={s.dias} onChange={(v) => set(['dias'], v)} /></Field>
        </div>
      </Card>
      <Card title="Leitos" aside={<span className="muted sm">{n(r.lt.total)} leitos · ocupação média {pc(r.lt.oc)}</span>}>
        <div className="tw"><table>
          <thead><tr><th>Tipo de leito</th><th className="r">Existentes</th><th className="r">A ativar</th><th className="r">Total</th><th className="r">Ocupação</th><th className="r">TMP (dias)</th><th className="r">Pacientes-dia/mês</th><th className="r">Saídas/mês</th></tr></thead>
          <tbody>
            {r.leitos.map((l, i) => (
              <tr key={l.k}><td>{l.l}</td>
                <td className="r"><Num value={l.ex} label="Existentes" onChange={(v) => set(['leitos', i, 'ex'], v)} /></td>
                <td className="r"><Num value={l.at} label="A ativar" onChange={(v) => set(['leitos', i, 'at'], v)} /></td>
                <td className="r b">{n(l.total)}</td>
                <td className="r"><Num pct value={l.oc} label="Ocupação %" onChange={(v) => set(['leitos', i, 'oc'], v)} /></td>
                <td className="r"><Num value={l.tmp} label="TMP" onChange={(v) => set(['leitos', i, 'tmp'], v)} /></td>
                <td className="r">{n(l.pd)}</td><td className="r">{n(l.saidas)}</td></tr>
            ))}
            <tr className="tot"><td>Total</td><td className="r">{n(r.lt.ex)}</td><td className="r">{n(r.lt.at)}</td><td className="r">{n(r.lt.total)}</td><td className="r">{pc(r.lt.oc)}</td><td></td><td className="r">{n(r.lt.pd)}</td><td className="r">{n(r.lt.saidas)}</td></tr>
          </tbody>
        </table></div>
        <p className="hint">Ocupação em %. Pacientes-dia = leitos × ocupação × dias do mês. Saídas = pacientes-dia ÷ TMP.</p>
      </Card>
      <div className="two">
        <Card title="Pronto-socorro / pronto-atendimento">
          <div className="grid-f">
            {s.ps.map((x, i) => <Field key={x.k} label={`${x.l} (${x.u})`}><Num value={x.v} label={x.l} onChange={(v) => set(['ps', i, 'v'], v)} /></Field>)}
          </div>
        </Card>
        <Card title="Centro cirúrgico e obstétrico">
          <div className="grid-f">
            {s.cc.map((x, i) => <Field key={x.k} label={`${x.l}${x.u === '%' ? ' (%)' : ` (${x.u})`}`}><Num pct={x.u === '%'} value={x.v} label={x.l} onChange={(v) => set(['cc', i, 'v'], v)} /></Field>)}
          </div>
          <p className="hint">Capacidade: {n(r.cc.horasDisp)} horas de sala por mês.</p>
        </Card>
      </div>
    </>
  )
}
