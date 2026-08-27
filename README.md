# Finanças — Controle Financeiro Pessoal

Aplicação web minimalista para lançar receitas e despesas (inclusive
recorrentes, como aluguel), acompanhar saldo, ver a distribuição de gastos
por categoria e alternar entre modo claro e escuro. Stack: React + Vite +
TypeScript + Tailwind CSS + Radix UI (padrão shadcn/ui) + Recharts +
lucide-react.

## Como rodar localmente

Pré-requisito: Node.js 18 ou superior.

```bash
cd finance-app
npm install
npm run dev
```

Abra http://localhost:5173 no navegador.

> Se você já tinha uma versão anterior do projeto rodando, rode `npm install`
> de novo antes do `npm run dev` — esta versão adiciona a biblioteca de
> gráficos (`recharts`).

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## Login

O cadastro/login funciona 100% no navegador (sem servidor): os usuários
ficam salvos no `localStorage`, com a senha protegida por hash SHA-256.
É suficiente para uso pessoal e para estudar o fluxo de autenticação, mas
**não substitui um backend real** — não há salt por usuário, recuperação de
senha, nem proteção contra ataques de força bruta. Ponto de extensão:
`src/lib/auth.ts`.

Cada usuário tem seus próprios lançamentos, isolados por conta
(`src/lib/storage.ts`).

## Lançamentos recorrentes

Ao marcar "Repetir todo mês" no formulário, o lançamento vira um "template"
(`src/lib/recurring.ts`) e a aplicação gera automaticamente a ocorrência de
cada mês — inclusive meses que passaram enquanto você não abriu o app —
sempre no mesmo dia (ajustado para meses mais curtos, como fevereiro).
Editar uma ocorrência já gerada só muda aquele mês; para parar a repetição
dali em diante, use o ícone de repetição no próprio lançamento na lista.

## Foto de perfil

No cadastro, dá pra enviar uma foto (guardada localmente, até 1,5MB) ou
escolher um dos avatares prontos em `src/lib/avatars.ts`.

## Persistência

Lançamentos e usuários ficam no `localStorage` do navegador. Para conectar
a um banco de dados/backend depois, os pontos de extensão são
`src/lib/storage.ts` (transações) e `src/lib/auth.ts` (usuários e sessão).

## Estrutura de pastas

```
finance-app/
├── index.html
├── package.json
├── tailwind.config.js
├── src/
│   ├── main.tsx
│   ├── App.tsx                  # layout principal + estado global
│   ├── types.ts                 # tipos: Transaction, Category, User, RecurringTemplate
│   ├── lib/
│   │   ├── utils.ts             # cn(), formatCurrency, formatDate...
│   │   ├── storage.ts           # persistência de transações (por usuário)
│   │   ├── recurring.ts         # templates recorrentes + geração automática
│   │   ├── auth.ts              # cadastro, login, sessão, hash de senha
│   │   ├── avatars.ts           # avatares prontos (emoji + cor)
│   │   └── theme.ts             # modo claro/escuro persistido
│   └── components/
│       ├── ui/                  # primitivos (Button, Card, Dialog, Chip, Input, Avatar)
│       ├── AuthScreen.tsx       # tela de login/cadastro
│       ├── AvatarPicker.tsx     # upload de foto ou escolha de avatar
│       ├── ThemeToggle.tsx      # botão de alternância de tema
│       ├── SummaryCards.tsx     # cards de saldo/receitas/despesas
│       ├── CategoryChart.tsx    # gráfico de despesas por categoria
│       ├── TransactionForm.tsx  # modal de lançamento (criar, editar, recorrente)
│       ├── Filters.tsx          # filtro por mês e categoria (chips)
│       └── TransactionList.tsx  # histórico, com editar, excluir e parar recorrência
```
