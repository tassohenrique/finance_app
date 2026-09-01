# Finanças — Controle Financeiro Pessoal

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Bundler-646CFF?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-typed-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-styling-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth%20%2B%20Storage-3FCF8E?logo=supabase&logoColor=white)
![Deploy](https://img.shields.io/badge/deploy-Vercel-000000?logo=vercel&logoColor=white)

Aplicação web para lançar receitas e despesas (inclusive recorrentes, como
aluguel), acompanhar saldo, ver a distribuição de gastos por categoria e
alternar entre modo claro e escuro. Login, banco de dados e fotos de perfil
são reais, via Supabase — cada pessoa que usar o site tem sua própria conta
e só enxerga os próprios dados.

Stack: React + Vite + TypeScript + Tailwind CSS + Radix UI (padrão
shadcn/ui) + Recharts + Supabase (Postgres + Auth + Storage) + lucide-react.

## Screenshot

![Tela de login do Finanças](docs/screenshot.png)

## 1. Crie o projeto no Supabase

1. Crie uma conta gratuita em [supabase.com](https://supabase.com) e clique
   em **New project**.
2. Escolha um nome, uma senha para o banco (guarde-a, mas ela não é usada
   pelo app) e a região mais próxima de você.
3. Espere o projeto terminar de ser criado (cerca de 2 minutos).
4. No menu lateral, vá em **SQL Editor** → **New query**, cole todo o
   conteúdo do arquivo `supabase/schema.sql` deste projeto e clique em
   **Run**. Isso cria as tabelas, a segurança por usuário (Row Level
   Security) e o espaço de armazenamento das fotos de perfil.
5. Vá em **Authentication → Providers → Email** e decida sobre a
   confirmação por e-mail:
   - **Deixar ativada** (padrão, mais seguro): depois de criar a conta, a
     pessoa precisa clicar num link recebido por e-mail antes de conseguir
     entrar.
   - **Desativar** ("Confirm email" = off): a conta já entra na hora,
     sem esperar e-mail — mais simples para uso pessoal ou testes.
6. Vá em **Project Settings → API** e copie dois valores: **Project URL**
   e a chave **anon public**.

## 2. Configure o projeto localmente

```bash
cd finance-app
cp .env.example .env.local
```

Abra `.env.local` e cole os dois valores do passo anterior:

```
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon-publica
```

Depois:

```bash
npm install
npm run dev
```

Abra http://localhost:5173 e crie sua conta.

## 3. Publique no GitHub e na Vercel

O fluxo é o mesmo de antes — a única diferença é que, ao importar o projeto
na Vercel, você precisa repetir as mesmas duas variáveis de ambiente:

1. No painel da Vercel, ao importar o repositório, abra **Environment
   Variables** antes de clicar em Deploy.
2. Adicione `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com os mesmos
   valores do seu `.env.local`.
3. Clique em **Deploy**.

Sem isso, o site publicado não vai conseguir falar com o banco de dados.

## Segurança — o que isso garante e o que não garante

- Senhas nunca ficam visíveis nem em texto puro em lugar nenhum — o
  Supabase cuida do hash e da autenticação.
- Cada linha das tabelas `transactions` e `recurring_templates` só pode ser
  lida ou alterada pelo próprio dono (Row Level Security, configurado no
  banco — não dá pra burlar mudando o código do site).
- As chaves ficam em variáveis de ambiente, fora do repositório.
- O que isso *não* inclui: recuperação de senha por e-mail totalmente
  configurada, limites de tentativas de login personalizados, ou termos de
  uso/LGPD — vale revisar isso no painel do Supabase antes de divulgar o
  site amplamente.

## Editar perfil

Clique na sua foto/avatar no topo do app para trocar o nome e a foto — o
avatar é salvo no banco (tabela `profiles`) e a foto vai para o Storage do
Supabase, então fica disponível em qualquer aparelho em que você fizer
login.

## Lançamentos recorrentes

Ao marcar "Repetir todo mês" no formulário, o lançamento vira um "template"
salvo na tabela `recurring_templates`, e a aplicação gera automaticamente a
ocorrência de cada mês — inclusive meses que passaram enquanto você não
abriu o app, e também o mês seguinte ao atual, para você já ver e planejar
o próximo lançamento — sempre no mesmo dia (ajustado para meses mais
curtos, como fevereiro). Editar uma ocorrência já gerada só muda aquele
mês; para parar a repetição dali em diante, use o ícone de repetição no
lançamento na lista.

## Estrutura de pastas

```
finance-app/
├── supabase/
│   └── schema.sql               # tabelas, RLS e bucket de fotos
├── .env.example
├── index.html · package.json · tailwind.config.js
├── src/
│   ├── main.tsx · App.tsx       # layout principal + orquestração de dados
│   ├── types.ts                 # tipos: Transaction, Category, User, RecurringTemplate
│   ├── lib/
│   │   ├── supabase.ts          # cliente Supabase
│   │   ├── auth.ts              # cadastro, login, sessão (Supabase Auth)
│   │   ├── profile.ts           # upload de foto + atualização de perfil
│   │   ├── storage.ts           # CRUD de transações (Postgres)
│   │   ├── recurring.ts         # templates recorrentes + geração automática
│   │   ├── avatars.ts           # avatares prontos (emoji + cor)
│   │   ├── theme.ts             # modo claro/escuro persistido
│   │   └── utils.ts             # cn(), formatCurrency, formatDate...
│   └── components/
│       ├── ui/                  # primitivos (Button, Card, Dialog, Chip, Input, Avatar)
│       ├── AuthScreen.tsx       # tela de login/cadastro
│       ├── AvatarPicker.tsx     # upload de foto ou escolha de avatar
│       ├── ProfileEditDialog.tsx # editar nome e foto depois de logado
│       ├── ThemeToggle.tsx      # botão de alternância de tema
│       ├── SummaryCards.tsx     # cards de saldo/receitas/despesas
│       ├── CategoryChart.tsx    # gráfico de despesas por categoria
│       ├── TransactionForm.tsx  # modal de lançamento (criar, editar, recorrente)
│       ├── Filters.tsx          # filtro por mês e categoria (chips)
│       └── TransactionList.tsx  # histórico, com editar, excluir e parar recorrência
```
