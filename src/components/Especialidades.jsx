import React from 'react'
import { Card, Bars, brl, kbrl, n, pc } from './ui.jsx'

export default function Especialidades({ r }) {
  const rows = [...r.esp].sort((a, b) => b.mcM - a.mcM)
  const mx = Math.max(1, ...rows.map((e) => Math.max(e.ticket, e.cv)))
  return (
    <>
      <div className="two">
        <Card title="Margem de contribuição por especialidade (R$/mês)">
          <Bars diverging rows={rows.map((e) => ({ l: e.esp, v: e.mcM }))} />
        </Card>
        <Card title="Ticket médio SUS x custo variável médio por cirurgia">
          <div className="tc">
            {rows.map((e) => (
              <div className="tcr" key={e.esp}>
                <span className="bl">{e.esp}</span>
                <div className="tct">
                  <i className="t" style={{ width: (e.ticket / mx) * 100 + '%' }} />
                  <i className="c" style={{ width: (e.cv / mx) * 100 + '%' }} />
                </div>
                <span className="bv sm">{brl(e.ticket)}<br /><em>{brl(e.cv)}</em></span>
              </div>
            ))}
          </div>
          <p className="hint"><span className="lg t" /> ticket médio SUS <span className="lg c" /> custo variável médio</p>
        </Card>
      </div>
      <Card title="Consolidado por especialidade">
        <div className="tw"><table>
          <thead><tr><th>Especialidade</th><th className="r">Procedimentos</th><th className="r">Qtd/mês</th><th className="r">Ticket médio SUS</th><th className="r">Custo médio</th><th className="r">MC por cirurgia</th><th className="r">MC %</th><th className="r">Receita/mês</th><th className="r">MC/mês</th><th className="r">Participação na MC</th></tr></thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e.esp}><td>{e.esp}</td><td className="r">{e.n}</td><td className="r">{n(e.qtd)}</td><td className="r">{brl(e.ticket)}</td><td className="r">{brl(e.cv)}</td>
                <td className={'r b ' + (e.mc < 0 ? 'red' : 'green')}>{brl(e.mc)}</td><td className={'r ' + (e.mc < 0 ? 'red' : 'green')}>{pc(e.mcp)}</td>
                <td className="r">{kbrl(e.recM)}</td><td className={'r b ' + (e.mcM < 0 ? 'red' : 'green')}>{kbrl(e.mcM)}</td><td className="r">{pc(e.part)}</td></tr>
            ))}
            <tr className="tot"><td>Total</td><td className="r">{r.proc.length}</td><td className="r">{n(r.pt.qtd)}</td><td className="r">{brl(r.pt.ticket)}</td><td className="r">{brl(r.pt.cv)}</td><td className="r">{brl(r.pt.mc)}</td><td className="r">{pc(r.pt.mcp)}</td><td className="r">{kbrl(r.pt.recM)}</td><td className="r">{kbrl(r.pt.mcM)}</td><td className="r">100%</td></tr>
          </tbody>
        </table></div>
      </Card>
    </>
  )
}
