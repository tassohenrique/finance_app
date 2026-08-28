# Finanças — Contexto do projeto

Controle financeiro pessoal, web, com login multiusuário. Construído em
conversa com o Claude (chat), agora migrando para desenvolvimento via
Claude Code. Este arquivo existe para que uma sessão nova do Claude Code
já entenda o projeto sem precisar reexplicar tudo.

## Stack

React + Vite + TypeScript + Tailwind CSS + Radix UI (padrão shadcn/ui,
sem CLI do shadcn — componentes escritos à mão em `src/components/ui/`) +
Recharts (gráfico de pizza) + Supabase (Postgres + Auth + Storage) +
lucide-react. Deploy: GitHub → Vercel (deploy automático a cada push na
`main`).

## Decisões de arquitetura já tomadas

- **Backend é Supabase**, não um servidor próprio. Autenticação via
  Supabase Auth (não reinventar hash de senha). Segurança de dados via
  Row Level Security nas tabelas — cada usuário só acessa suas próprias
  linhas. Ver `supabase/schema.sql` para o schema completo (tabelas
  `profiles`, `transactions`, `recurring_templates`, bucket `avatars`).
- **Cores via CSS variables** (`src/index.css`, tokens `--ink`, `--canvas`,
  `--income`, `--expense` etc.), consumidas pelo Tailwind
  (`tailwind.config.js`) — isso é o que faz o modo claro/escuro funcionar
  sem precisar de `dark:` espalhado em todo componente. Ao adicionar cor
  nova, prefira token semântico a hex direto.
- **Avatar**: dois tipos — `preset` (emoji + cor, ver `src/lib/avatars.ts`)
  ou `photo` (upload real para o bucket `avatars` do Supabase Storage,
  caminho `${userId}/arquivo`). No cadastro, o upload de foto é **adiado**
  até a conta existir (não dá pra subir arquivo pro Storage sem usuário
  autenticado) — ver fluxo em `AuthScreen.tsx`. Editar perfil depois do
  login faz upload imediato — ver `ProfileEditDialog.tsx`.
- **Lançamentos recorrentes**: usuário marca "repetir todo mês" e isso
  vira um "template" (`recurring_templates`). A cada carregamento do app,
  `generateDueTransactions()` (`src/lib/recurring.ts`) calcula quais meses
  ainda faltam gerar (do início da recorrência até o mês *seguinte* ao
  atual — um mês de antecedência, para o usuário já ver/planejar o
  próximo lançamento) e insere as transações que faltam — não é um cron
  job, é gerado sob demanda ao abrir o app. Editar uma ocorrência não
  afeta o template.
- **Todo o texto da interface é em português do Brasil.**

## Limitações conhecidas / dívidas técnicas

- Sem fluxo de "esqueci minha senha" implementado no front (o Supabase
  Auth suporta, só falta a tela).
- Confirmação de e-mail no cadastro é opcional/configurável no painel do
  Supabase — o código já trata os dois casos (`status: "confirm_email"`
  em `auth.ts`), mas vale revisar qual comportamento está ativo antes de
  divulgar o site.
- Sem termos de uso / política de privacidade / LGPD.
- Upload de foto limitado a 1,5MB (`MAX_PHOTO_SIZE_BYTES` em
  `src/lib/profile.ts`).

## Onde mexer em quê

- Lógica de negócio pura (sem chamada de rede): `src/lib/recurring.ts`
  (parte de baixo do arquivo), `src/lib/utils.ts`.
- Tudo que fala com o Supabase: `src/lib/auth.ts`, `src/lib/storage.ts`,
  `src/lib/recurring.ts` (parte de cima), `src/lib/profile.ts`.
- Orquestração de estado da aplicação: `src/App.tsx` (é o único lugar que
  decide quando carregar/salvar dados — os componentes filhos são
  "burros", só recebem props e chamam callbacks).
- Mudança de schema do banco: editar `supabase/schema.sql` E aplicar a
  mudança manualmente no SQL Editor do Supabase (não há migration
  automatizada configurada ainda).

## Workflow de deploy

`git push` na branch `main` → Vercel publica sozinha. Variáveis de
ambiente (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) já estão
configuradas na Vercel — se precisar de uma variável nova, tem que
cadastrar lá manualmente também (Project Settings → Environment
Variables), o `.env.local` não viaja com o git.
