# Simulador Hospitalar

Aplicação React + Vite, responsiva, para levantamento estrutural e simulação da operação de um hospital:

- **Estrutura**: leitos por tipo (clínicos, cirúrgicos, pediátricos, obstétricos, hospital-dia, observação, UTI adulto, pediátrica e neonatal, UCI), salas do PS/PA e do centro cirúrgico.
- **Produção**: atendimentos projetados no PA (com classificação de risco), consultas do ambulatório por especialidade com capacidade e taxa de indicação cirúrgica, internações por clínica x capacidade de saídas.
- **UTI**: curva de ocupação mês a mês (ano 1) da UTI adulto, pediátrica e neonatal.
- **Cirurgias**: procedimentos por especialidade, quantidade mensal, ticket SUS (SH + SP), custos variáveis e **margem de contribuição** por procedimento; complementação sobre a tabela SUS; capacidade de sala e leitos; resultado do centro cirúrgico.
- **Especialidades**: ticket médio SUS, custo médio e margem por especialidade.
- **Excel**: baixe o modelo (`public/modelo-levantamento.xlsx`), preencha e importe de volta; exporte os resultados.

Os dados ficam salvos no navegador (localStorage). Os valores iniciais são exemplos: tickets SIGTAP aproximados e custos de referência que devem ser substituídos pelos dados do hospital e pela competência vigente do SIGTAP.

## Rodar localmente

```bash
npm install
npm run dev
```

## Publicar no GitHub

```bash
git init
git add .
git commit -m "Simulador hospitalar"
git branch -M main
git remote add origin https://github.com/<seu-usuario>/simulador-hospitalar.git
git push -u origin main
```

## Publicar na Vercel

1. Em vercel.com, **Add New → Project** e importe o repositório.
2. A Vercel detecta Vite: build `npm run build`, saída `dist`.
3. Deploy. O `vercel.json` já trata as rotas da SPA.

Ou pela CLI: `npm i -g vercel && vercel --prod`.

## Estrutura

```
src/
  data/defaults.json   dados de exemplo (mesmos do modelo Excel)
  calc.js              todos os cálculos (espelha as fórmulas da planilha)
  excel.js             importação do modelo e exportação de resultados (SheetJS)
  components/          abas da aplicação
public/modelo-levantamento.xlsx
```
