import React from 'react'
import { Card, Kpi, Bars, brl, kbrl, n, pc } from './ui.jsx'

export default function Resumo({ r, go }) {
  const alertas = []
  if (Math.abs(r.paI.cls - 1) > 0.001) alertas.push(['producao', `Classificação de risco do PA soma ${pc(r.paI.cls)} (deve ser 100%).`])
  if (r.paI.consAdultoH > 4) alertas.push(['producao', `PA adulto com ${n(r.paI.consAdultoH, 1)} atendimentos por consultório/hora: avaliar mais consultórios.`])
  r.int.filter((i) => i.uso > 1).forEach((i) => alertas.push(['producao', `Internações de ${i.l} acima da capacidade de saídas dos leitos (${pc(i.uso)}).`]))
  r.amb.filter((a) => a.uso > 1).forEach((a) => alertas.push(['producao', `Ambulatório de ${a.l} acima da capacidade (${pc(a.uso)}).`]))
  if (r.cc.usoSala > 1) alertas.push(['cirurgias', `Plano cirúrgico exige ${pc(r.cc.usoSala)} da capacidade de sala.`])
  if (r.cc.usoLeito > 1) alertas.push(['cirurgias', `Diárias cirúrgicas excedem os leitos cirúrgicos, obstétricos e de hospital-dia (${pc(r.cc.usoLeito)}).`])
  if (r.pt.neg) alertas.push(['cirurgias', `${r.pt.neg} de ${r.proc.length} procedimentos com margem de contribuição negativa na tabela informada.`])
  if (r.cc.indicadas < r.pt.qtd * 0.6) alertas.push(['cirurgias', `O ambulatório indica ${n(r.cc.indicadas)} cirurgias/mês para ${n(r.pt.qtd)} projetadas: confirmar a origem da demanda (regulação, rede).`])
  const top = [...r.esp].sort((a, b) => b.mcM - a.mcM)
  return (
    <>
      <div className="kpis k4">
        <Kpi label="Leitos totais" value={n(r.lt.total)} sub={`ocupação média ${pc(r.lt.oc)}`} />
        <Kpi label="Atendimentos no PA/mês" value={n(r.paI.total)} sub={`${n(r.paI.int)} internações originadas`} />
        <Kpi label="Consultas ambulatoriais/mês" value={n(r.ambT.cons)} sub={`uso ${pc(r.ambT.uso)} da capacidade`} />
        <Kpi label="Internações projetadas/mês" value={n(r.intT.v)} sub={`uso ${pc(r.intT.uso)} dos leitos`} tone={r.intT.uso > 1 ? 'bad' : ''} />
        <Kpi label="Ocupação média das UTIs (ano 1)" value={pc(r.utiMedia)} sub={r.uti.map((u) => `${u.l.replace('UTI ', '')} ${pc(u.media)}`).join(' · ')} />
        <Kpi label="Cirurgias/mês" value={n(r.pt.qtd)} sub={`uso de sala ${pc(r.cc.usoSala)}`} />
        <Kpi label="Ticket médio SUS x custo" value={brl(r.pt.ticket)} sub={`custo variável médio ${brl(r.pt.cv)}`} />
        <Kpi label="MC cirúrgica/mês" value={kbrl(r.pt.mcM)} tone={r.pt.mcM >= 0 ? 'good' : 'bad'} sub={`resultado do CC ${kbrl(r.cc.resultado)}`} />
      </div>
      <div className="two">
        <Card title="Margem de contribuição por especialidade" aside={<button className="btn sm ghost" onClick={() => go('especialidades')}>Detalhar</button>}>
          <Bars diverging rows={top.map((e) => ({ l: e.esp, v: e.mcM }))} />
        </Card>
        <Card title="Pontos de atenção">
          {alertas.length ? <ul className="alerts">{alertas.map(([t, a], i) => <li key={i}><button className="link" onClick={() => go(t)}>{a}</button></li>)}</ul> : <p className="muted">Nenhum ponto de atenção com os dados atuais.</p>}
        </Card>
      </div>
    </>
  )
}
