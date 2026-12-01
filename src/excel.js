import * as XLSX from 'xlsx'

const rowsOf = (wb, name) => {
  const ws = wb.Sheets[name]
  if (!ws || !ws['!ref']) return null
  const start = XLSX.utils.decode_range(ws['!ref']).s
  const raw = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null, blankrows: true, raw: true })
  // normaliza para que rows[0] = linha 1 e col[0] = coluna A
  const rows = []
  raw.forEach((r, i) => { rows[i + start.r] = Array(start.c).fill(null).concat(r) })
  return rows
}
const num = (v, d = 0) => (v === null || v === undefined || v === '' || isNaN(+v) ? d : +v)
const cell = (rows, r, c) => rows?.[r - 1]?.[c - 1] ?? null

/** Lê o modelo "Levantamento_Estrutural_Simulador_Cirurgico.xlsx" preenchido e devolve um novo estado. */
export async function importarExcel(file, base) {
  const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' })
  const s = structuredClone(base)
  const avisos = []
  const est = rowsOf(wb, '1. Estrutura')
  if (est) {
    s.dias = num(cell(est, 4, 9), s.dias)
    est.forEach((r) => {
      const k = r?.[0]; if (typeof k !== 'string') return
      const [g, id] = k.split('.')
      if (g === 'id') { const x = s.id.find((i) => i.k === id); if (x) x.v = r[2] ?? '' }
      if (g === 'leito') { const x = s.leitos.find((i) => i.k === id); if (x) Object.assign(x, { ex: num(r[2]), at: num(r[3]), oc: num(r[5]), tmp: num(r[6]) }) }
      if (g === 'ps') { const x = s.ps.find((i) => i.k === id); if (x) x.v = num(r[2]) }
      if (g === 'cc') { const x = s.cc.find((i) => i.k === id); if (x) x.v = num(r[2]) }
    })
  } else avisos.push('Aba "1. Estrutura" não encontrada')
  const pr = rowsOf(wb, '2. Produção')
  if (pr) {
    s.consHora = num(cell(pr, 4, 9), s.consHora)
    pr.forEach((r) => {
      const k = r?.[0]; if (typeof k !== 'string') return
      const [g, id] = k.split('.')
      if (g === 'pa') { const x = s.pa.find((i) => i.k === id); if (x) x.v = num(r[2]) }
      if (g === 'int') { const x = s.int.find((i) => i.k === id); if (x) x.v = num(r[2]) }
    })
    const amb = []
    for (let r = 27; r <= 41; r++) {
      const l = cell(pr, r, 2); if (!l) continue
      amb.push({ k: cell(pr, r, 1)?.split?.('.')[1] || 'amb' + r, l: String(l), turnos: num(cell(pr, r, 3)), cons: num(cell(pr, r, 4)), prim: num(cell(pr, r, 5)), ind: num(cell(pr, r, 6)) })
    }
    if (amb.length) s.amb = amb
  } else avisos.push('Aba "2. Produção" não encontrada')
  const ut = rowsOf(wb, '3. UTI')
  if (ut) ut.forEach((r) => {
    const k = r?.[0]; if (typeof k !== 'string' || !k.startsWith('uti.')) return
    const x = s.uti.find((i) => i.k === k.split('.')[1]); if (!x) return
    x.leitos = num(r[2]); x.tmp = num(r[3]); x.oc = Array.from({ length: 12 }, (_, m) => num(r[4 + m]))
  })
  const ci = rowsOf(wb, '4. Cirurgias')
  if (ci) {
    ci.forEach((r) => {
      const k = r?.[0]; if (typeof k === 'string' && k.startsWith('par.')) { const x = s.par.find((i) => i.k === k.slice(4)); if (x) x.v = num(r[3]) }
    })
    const proc = []
    for (let r = 15; r <= 64; r++) {
      const nome = cell(ci, r, 3); if (!nome) continue
      proc.push({ esp: String(cell(ci, r, 2) ?? ''), proc: String(nome), cod: String(cell(ci, r, 4) ?? ''), qtd: num(cell(ci, r, 5)), sus: num(cell(ci, r, 6)), compl: num(cell(ci, r, 7)), tempo: num(cell(ci, r, 9)), diar: num(cell(ci, r, 10)), uti: num(cell(ci, r, 11)), matmed: num(cell(ci, r, 12)), opme: num(cell(ci, r, 13)), hon: num(cell(ci, r, 14)) })
    }
    if (proc.length) s.proc = proc
  } else avisos.push('Aba "4. Cirurgias" não encontrada')
  return { estado: s, avisos }
}

/** Exporta os dados e resultados calculados em um .xlsx de valores. */
export function exportarExcel(s, r) {
  const wb = XLSX.utils.book_new()
  const add = (nome, linhas) => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(linhas), nome)
  add('Resumo', [['Indicador', 'Valor'], ['Leitos totais', r.lt.total], ['Ocupação média projetada', r.lt.oc], ['Atendimentos PA/mês', r.paI.total], ['Consultas ambulatoriais/mês', r.ambT.cons], ['Internações projetadas/mês', r.intT.v], ['Ocupação média UTIs (ano 1)', r.utiMedia], ['Cirurgias/mês', r.pt.qtd], ['Ticket médio SUS', r.pt.ticket], ['Custo variável médio', r.pt.cv], ['Receita cirúrgica/mês', r.pt.recM], ['MC cirúrgica/mês', r.pt.mcM], ['Resultado do CC/mês', r.cc.resultado], ['Uso de sala', r.cc.usoSala]])
  add('Leitos', [['Tipo', 'Existentes', 'A ativar', 'Total', 'Ocupação', 'TMP', 'Pacientes-dia/mês', 'Saídas/mês'], ...r.leitos.map((l) => [l.l, l.ex, l.at, l.total, l.oc, l.tmp, l.pd, l.saidas])])
  add('Ambulatório', [['Especialidade', 'Turnos/sem', 'Consultas/mês', '% 1ª consulta', 'Indicação cirúrgica', 'Cirurgias indicadas', 'Capacidade', 'Uso'], ...r.amb.map((a) => [a.l, a.turnos, a.cons, a.prim, a.ind, a.indicadas, a.cap, a.uso])])
  add('UTI', [['Unidade', 'Leitos', 'TMP', ...Array.from({ length: 12 }, (_, i) => 'Mês ' + (i + 1))], ...r.uti.flatMap((u) => [[u.l + ' ocupação', u.leitos, u.tmp, ...u.oc], [u.l + ' pacientes-dia', '', '', ...u.meses.map((m) => m.pd)]])])
  add('Cirurgias', [['Especialidade', 'Procedimento', 'Código', 'Qtd/mês', 'Ticket SUS', 'Complemento', 'Receita líquida', 'Custo variável', 'MC unit.', 'MC %', 'Receita/mês', 'Custo/mês', 'MC/mês', 'Complemento p/ MC zero'], ...r.proc.map((p) => [p.esp, p.proc, p.cod, p.qtd, p.sus, p.compl, p.rec, p.cv, p.mc, p.mcp, p.recM, p.cvM, p.mcM, p.need])])
  add('Especialidades', [['Especialidade', 'Qtd/mês', 'Ticket médio SUS', 'Custo médio', 'MC/cirurgia', 'MC %', 'MC/mês', 'Participação'], ...r.esp.map((e) => [e.esp, e.qtd, e.ticket, e.cv, e.mc, e.mcp, e.mcM, e.part])])
  const nome = (s.id.find((i) => i.k === 'hospital')?.v || 'simulacao').toString().replace(/[^\w\-]+/g, '_')
  XLSX.writeFile(wb, `Resultados_${nome}.xlsx`)
}
