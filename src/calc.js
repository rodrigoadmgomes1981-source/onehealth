export const by = (list, k) => list.find((x) => x.k === k) || {}
const val = (list, k) => +by(list, k).v || 0
const div = (a, b) => (b ? a / b : 0)
const sum = (a, f) => a.reduce((t, x) => t + (+f(x) || 0), 0)

export function calc(s) {
  const dias = +s.dias || 30.4
  const leitos = s.leitos.map((l) => {
    const total = (+l.ex || 0) + (+l.at || 0)
    const pd = total * l.oc * dias
    return { ...l, total, pd, saidas: div(pd, +l.tmp) }
  })
  const lt = { ex: sum(leitos, (l) => l.ex), at: sum(leitos, (l) => l.at), total: sum(leitos, (l) => l.total), pd: sum(leitos, (l) => l.pd), saidas: sum(leitos, (l) => l.saidas) }
  lt.oc = div(lt.pd, lt.total * dias)
  const L = (k) => leitos.find((l) => l.k === k) || { pd: 0, saidas: 0, total: 0 }

  const pa = (k) => val(s.pa, k)
  const totPA = pa('adulto') + pa('ped')
  const paI = {
    total: totPA,
    dia: div(totPA, dias),
    consAdultoH: div(pa('adulto'), dias * 24 * val(s.ps, 'cons_adulto')),
    consPedH: div(pa('ped'), dias * 24 * val(s.ps, 'cons_ped')),
    obs: totPA * pa('txobs'),
    int: totPA * pa('txint'),
    cls: ['vermelho', 'laranja', 'amarelo', 'verde', 'azul'].reduce((t, k) => t + pa(k), 0),
  }

  const amb = s.amb.map((a) => {
    const ind = (+a.cons || 0) * (+a.prim || 0) * (+a.ind || 0)
    const cap = (+a.turnos || 0) * 4 * 52 / 12 * (+s.consHora || 0)
    return { ...a, indicadas: ind, cap, uso: div(+a.cons, cap) }
  })
  const ambT = { cons: sum(amb, (a) => a.cons), indicadas: sum(amb, (a) => a.indicadas), cap: sum(amb, (a) => a.cap) }
  ambT.uso = div(ambT.cons, ambT.cap)

  const int = s.int.map((i) => { const cap = L(i.leito).saidas; return { ...i, cap, uso: div(+i.v, cap) } })
  const intT = { v: sum(int, (i) => i.v), cap: sum(int, (i) => i.cap) }
  intT.uso = div(intT.v, intT.cap)

  const uti = s.uti.map((u) => {
    const meses = u.oc.map((o) => { const pd = u.leitos * o * dias; return { oc: o, pd, saidas: div(pd, +u.tmp), vagos: u.leitos * (1 - o) } })
    return { ...u, meses, media: sum(u.oc, (o) => o) / 12, pdAno: sum(meses, (m) => m.pd), saidasAno: sum(meses, (m) => m.saidas) }
  })
  const utiLeitos = sum(uti, (u) => u.leitos)
  const utiPond = uti[0]?.meses.map((_, m) => div(sum(uti, (u) => u.meses[m].pd), utiLeitos * dias)) || []
  const utiMedia = div(sum(uti, (u) => u.pdAno), utiLeitos * dias * 12)

  const P = (k) => val(s.par, k)
  const chs = P('custoHoraSala'), an = P('anestHora'), cde = P('custoDiariaEnf'), cdu = P('custoDiariaUti'), cg = P('complGlobal'), ded = P('deducoes')
  const proc = s.proc.map((p) => {
    const q = +p.qtd || 0, sus = +p.sus || 0
    const rec = sus * (1 + (+p.compl || 0) + cg) * (1 - ded)
    const cv = (+p.tempo || 0) * (chs + an) + (+p.diar || 0) * cde + (+p.uti || 0) * cdu + (+p.matmed || 0) + (+p.opme || 0) + (+p.hon || 0)
    const mc = rec - cv
    return { ...p, rec, cv, mc, mcp: div(mc, rec), recM: q * rec, cvM: q * cv, mcM: q * mc, need: sus ? cv / (sus * (1 - ded)) - 1 - cg : 0 }
  })
  const pt = { qtd: sum(proc, (p) => p.qtd), recM: sum(proc, (p) => p.recM), cvM: sum(proc, (p) => p.cvM), mcM: sum(proc, (p) => p.mcM) }
  pt.ticket = div(sum(proc, (p) => p.qtd * p.sus), pt.qtd)
  pt.rec = div(pt.recM, pt.qtd); pt.cv = div(pt.cvM, pt.qtd); pt.mc = div(pt.mcM, pt.qtd); pt.mcp = div(pt.mcM, pt.recM)
  pt.neg = proc.filter((p) => p.mc < 0).length

  const espMap = {}
  proc.forEach((p) => {
    const e = (espMap[p.esp || 'Sem especialidade'] ||= { esp: p.esp || 'Sem especialidade', qtd: 0, recM: 0, cvM: 0, mcM: 0, susQ: 0, n: 0 })
    e.qtd += +p.qtd || 0; e.recM += p.recM; e.cvM += p.cvM; e.mcM += p.mcM; e.susQ += (+p.qtd || 0) * (+p.sus || 0); e.n++
  })
  const esp = Object.values(espMap).map((e) => ({ ...e, ticket: div(e.susQ, e.qtd), cv: div(e.cvM, e.qtd), mc: div(e.mcM, e.qtd), mcp: div(e.mcM, e.recM), part: div(e.mcM, pt.mcM) }))

  const C = (k) => val(s.cc, k)
  const horasNec = sum(proc, (p) => p.qtd * p.tempo) + sum(proc.filter((p) => +p.tempo > 0), (p) => p.qtd) * P('giro')
  const horasDisp = C('salas') * C('horas') * C('dias') * C('ocup')
  const diarias = sum(proc, (p) => p.qtd * p.diar)
  const pdDisp = L('cir_adulto').pd + L('obst').pd + L('hd').pd
  const cc = { horasNec, horasDisp, usoSala: div(horasNec, horasDisp), diarias, pdDisp, usoLeito: div(diarias, pdDisp), diariasUti: sum(proc, (p) => p.qtd * p.uti), fixo: P('custoFixoCC'), resultado: pt.mcM - P('custoFixoCC'), indicadas: ambT.indicadas }

  return { dias, leitos, lt, L, paI, amb, ambT, int, intT, uti, utiPond, utiMedia, proc, pt, esp, cc }
}
