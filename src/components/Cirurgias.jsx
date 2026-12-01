import React, { useMemo, useState } from 'react'
import { Num, Card, Field, Kpi, brl, kbrl, n, pc } from './ui.jsx'
import { by } from '../calc.js'

export default function Cirurgias({ s, r, set, upd }) {
  const [esp, setEsp] = useState('')
  const [ord, setOrd] = useState('orig')
  const esps = [...new Set(s.proc.map((p) => p.esp).filter(Boolean))].sort()
  const rows = useMemo(() => {
    let x = r.proc.map((p, i) => ({ ...p, i }))
    if (esp) x = x.filter((p) => p.esp === esp)
    if (ord === 'mc') x.sort((a, b) => a.mcM - b.mcM)
    if (ord === 'mcd') x.sort((a, b) => b.mcM - a.mcM)
    if (ord === 'mcp') x.sort((a, b) => a.mcp - b.mcp)
    return x
  }, [r.proc, esp, ord])
  const add = () => upd((d) => { d.proc.push({ esp: esp || 'Cirurgia geral', proc: 'Novo procedimento', cod: '', qtd: 0, sus: 0, compl: 0, tempo: 1, diar: 1, uti: 0, matmed: 0, opme: 0, hon: 0 }) })
  const del = (i) => upd((d) => { d.proc.splice(i, 1) })
  const cgI = s.par.findIndex((p) => p.k === 'complGlobal')
  const cg = by(s.par, 'complGlobal').v
  const f = (i, k, pct) => <Num pct={pct} value={s.proc[i][k]} label={k} onChange={(v) => set(['proc', i, k], v)} />
  return (
    <>
      <div className="kpis k4">
        <Kpi label="Cirurgias/mês" value={n(r.pt.qtd)} sub={`${n(r.cc.indicadas)} indicadas pelo ambulatório`} />
        <Kpi label="Ticket médio SUS" value={brl(r.pt.ticket)} sub={`custo variável médio ${brl(r.pt.cv)}`} />
        <Kpi label="Margem de contribuição/mês" value={kbrl(r.pt.mcM)} tone={r.pt.mcM >= 0 ? 'good' : 'bad'} sub={`MC ${pc(r.pt.mcp)} · ${r.pt.neg} procedimentos negativos`} />
        <Kpi label="Resultado do CC/mês" value={kbrl(r.cc.resultado)} tone={r.cc.resultado >= 0 ? 'good' : 'bad'} sub={`após custo fixo de ${kbrl(r.cc.fixo)}`} />
      </div>
      <div className="two">
        <Card title="Parâmetros de custo e receita">
          <div className="grid-f">
            {s.par.map((x, i) => x.k === 'complGlobal' ? null : <Field key={x.k} label={x.l + (x.f === 'p' ? ' (%)' : '')}><Num pct={x.f === 'p'} value={x.v} label={x.l} onChange={(v) => set(['par', i, 'v'], v)} /></Field>)}
          </div>
        </Card>
        <Card title="Complementação sobre a tabela SUS">
          <p className="muted sm">Simule complementação estadual, municipal ou de programas federais (ex.: Agora Tem Especialistas) aplicada a todos os procedimentos, somada ao complemento de cada linha.</p>
          <div className="slider">
            <input type="range" min="0" max="3" step="0.05" value={cg} aria-label="Complementação global" onChange={(e) => set(['par', cgI, 'v'], +e.target.value)} />
            <b>+{pc(cg)}</b>
          </div>
          <div className="kpis k2">
            <Kpi label="Uso da capacidade de sala" value={pc(r.cc.usoSala)} tone={r.cc.usoSala > 1 ? 'bad' : ''} sub={`${n(r.cc.horasNec)} h de ${n(r.cc.horasDisp)} h`} />
            <Kpi label="Uso de leitos pelo plano cirúrgico" value={pc(r.cc.usoLeito)} tone={r.cc.usoLeito > 1 ? 'bad' : ''} sub={`${n(r.cc.diarias)} diárias · ${n(r.cc.diariasUti)} de UTI`} />
          </div>
        </Card>
      </div>
      <Card title="Procedimentos" aside={
        <div className="row tight">
          <select value={esp} onChange={(e) => setEsp(e.target.value)} aria-label="Filtrar especialidade"><option value="">Todas as especialidades</option>{esps.map((e) => <option key={e}>{e}</option>)}</select>
          <select value={ord} onChange={(e) => setOrd(e.target.value)} aria-label="Ordenar"><option value="orig">Ordem original</option><option value="mc">Menor MC/mês</option><option value="mcd">Maior MC/mês</option><option value="mcp">Menor MC %</option></select>
          <button className="btn sm" onClick={add}>+ Procedimento</button>
        </div>}>
        <div className="tw"><table className="proc">
          <thead><tr><th>Especialidade</th><th>Procedimento</th><th>SIGTAP</th><th className="r">Qtd/mês</th><th className="r">Ticket SUS</th><th className="r">Compl. %</th><th className="r">Sala (h)</th><th className="r">Diárias</th><th className="r">UTI</th><th className="r">Mat/med</th><th className="r">OPME</th><th className="r">Honorários</th><th className="r">Receita líq.</th><th className="r">Custo var.</th><th className="r">MC unit.</th><th className="r">MC %</th><th className="r">MC/mês</th><th className="r">Compl. p/ MC zero</th><th></th></tr></thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.i}>
                <td><Num text mid value={p.esp} label="Especialidade" onChange={(v) => set(['proc', p.i, 'esp'], v)} /></td>
                <td><Num text wide value={p.proc} label="Procedimento" onChange={(v) => set(['proc', p.i, 'proc'], v)} /></td>
                <td><Num text mid value={p.cod} label="Código" onChange={(v) => set(['proc', p.i, 'cod'], v)} /></td>
                <td className="r">{f(p.i, 'qtd')}</td><td className="r">{f(p.i, 'sus')}</td><td className="r">{f(p.i, 'compl', true)}</td>
                <td className="r">{f(p.i, 'tempo')}</td><td className="r">{f(p.i, 'diar')}</td><td className="r">{f(p.i, 'uti')}</td>
                <td className="r">{f(p.i, 'matmed')}</td><td className="r">{f(p.i, 'opme')}</td><td className="r">{f(p.i, 'hon')}</td>
                <td className="r">{brl(p.rec)}</td><td className="r">{brl(p.cv)}</td>
                <td className={'r b ' + (p.mc < 0 ? 'red' : 'green')}>{brl(p.mc)}</td>
                <td className={'r ' + (p.mc < 0 ? 'red' : 'green')}>{pc(p.mcp)}</td>
                <td className={'r b ' + (p.mcM < 0 ? 'red' : 'green')}>{kbrl(p.mcM)}</td>
                <td className="r">{p.need > 0 ? '+' + pc(p.need) : 'cobre'}</td>
                <td><button className="x" aria-label="Remover" onClick={() => del(p.i)}>×</button></td>
              </tr>
            ))}
            {!esp && <tr className="tot"><td colSpan="3">Total / média</td><td className="r">{n(r.pt.qtd)}</td><td className="r">{brl(r.pt.ticket)}</td><td colSpan="7"></td><td className="r">{brl(r.pt.rec)}</td><td className="r">{brl(r.pt.cv)}</td><td className="r">{brl(r.pt.mc)}</td><td className="r">{pc(r.pt.mcp)}</td><td className="r">{kbrl(r.pt.mcM)}</td><td colSpan="2"></td></tr>}
          </tbody>
        </table></div>
        <p className="hint">Receita líquida = ticket SUS (SH + SP) × (1 + complemento da linha + complementação global) × (1 − deduções). Custo variável = horas de sala × (hora de sala + anestesista) + diárias × custo da diária + diárias de UTI × custo UTI + mat/med + OPME + honorários. Tickets de exemplo aproximados: confirme no SIGTAP da competência vigente.</p>
      </Card>
    </>
  )
}
