import React, { useEffect, useMemo, useRef, useState } from 'react'
import defaults from './data/defaults.json'
import { calc } from './calc.js'
import Resumo from './components/Resumo.jsx'
import Estrutura from './components/Estrutura.jsx'
import Producao from './components/Producao.jsx'
import UTI from './components/UTI.jsx'
import Cirurgias from './components/Cirurgias.jsx'
import Especialidades from './components/Especialidades.jsx'

const KEY = 'simulador-hospitalar-v1'
const inicial = () => ({ ...structuredClone(defaults), dias: 30.4, consHora: 4 })
const TABS = [['resumo', 'Resumo'], ['estrutura', 'Estrutura'], ['producao', 'Produção'], ['uti', 'UTI'], ['cirurgias', 'Cirurgias'], ['especialidades', 'Especialidades']]

export default function App() {
  const [s, setS] = useState(() => { try { const x = JSON.parse(localStorage.getItem(KEY)); if (x?.proc) return x } catch {} return inicial() })
  const [tab, setTab] = useState(() => (TABS.some(([k]) => '#' + k === location.hash) ? location.hash.slice(1) : 'resumo'))
  const [msg, setMsg] = useState('')
  const file = useRef()
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch {} }, [s])
  useEffect(() => { const h = () => { const k = location.hash.slice(1); if (TABS.some(([t]) => t === k)) setTab(k) }; addEventListener('hashchange', h); return () => removeEventListener('hashchange', h) }, [])
  const go = (k) => { location.hash = k; setTab(k); scrollTo({ top: 0, behavior: 'smooth' }) }
  const r = useMemo(() => calc(s), [s])
  const upd = (fn) => setS((p) => { const d = structuredClone(p); fn(d); return d })
  const set = (path, v) => upd((d) => { let o = d; path.slice(0, -1).forEach((k) => (o = o[k])); o[path[path.length - 1]] = v })
  const flash = (t) => { setMsg(t); setTimeout(() => setMsg(''), 4000) }
  const onFile = async (e) => {
    const f = e.target.files?.[0]; if (!f) return
    try { const { importarExcel } = await import('./excel.js'); const { estado, avisos } = await importarExcel(f, s); setS(estado); flash(avisos.length ? 'Importado com avisos: ' + avisos.join('; ') : `Planilha "${f.name}" importada.`) } catch (err) { flash('Não foi possível ler a planilha: ' + err.message) }
    e.target.value = ''
  }
  const nome = s.id.find((i) => i.k === 'hospital')?.v
  const props = { s, r, set, upd, go }
  return (
    <>
      <header className="top">
        <div className="wrap toprow">
          <div>
            <h1>Simulador hospitalar</h1>
            <p className="subtitle">{nome || 'Hospital'} · estrutura, produção, UTI e margem cirúrgica SUS</p>
          </div>
          <div className="actions">
            <a className="btn light" href="/modelo-levantamento.xlsx" download>Baixar modelo Excel</a>
            <button className="btn light" onClick={() => file.current.click()}>Importar Excel</button>
            <button className="btn light" onClick={async () => { const { exportarExcel } = await import('./excel.js'); exportarExcel(s, r) }}>Exportar resultados</button>
            <button className="btn ghost-l" onClick={() => { if (window.confirm('Restaurar os dados de exemplo? Os dados atuais serão substituídos.')) setS(inicial()) }}>Restaurar exemplo</button>
            <input ref={file} type="file" accept=".xlsx,.xls" hidden onChange={onFile} />
          </div>
        </div>
      </header>
      <nav className="tabs"><div className="wrap tabrow">
        {TABS.map(([k, l]) => <a key={k} href={'#' + k} className={tab === k ? 'on' : ''} onClick={(e) => { e.preventDefault(); go(k) }}>{l}</a>)}
      </div></nav>
      {msg && <div className="toast" role="status">{msg}</div>}
      <main className="wrap main">
        {tab === 'resumo' && <Resumo {...props} />}
        {tab === 'estrutura' && <Estrutura {...props} />}
        {tab === 'producao' && <Producao {...props} />}
        {tab === 'uti' && <UTI {...props} />}
        {tab === 'cirurgias' && <Cirurgias {...props} />}
        {tab === 'especialidades' && <Especialidades {...props} />}
        <footer className="foot">Dados salvos neste navegador. Valores de exemplo (tickets SIGTAP aproximados e custos de referência) devem ser substituídos pelos dados do hospital.</footer>
      </main>
    </>
  )
}
