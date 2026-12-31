# 📊 Painel de Projetos

Sistema web com login para acompanhar projetos de clientes: os **já entregues** (nº de clientes e dia de pagamento) e os **em desenvolvimento** (porcentagem, onde paramos e próximos passos). Projetos podem ser compartilhados com outras pessoas por um código de acesso.

**Tecnologias:** Next.js 14 (App Router) · Prisma · PostgreSQL (Neon) · autenticação por cookie (JWT + bcrypt) · deploy na Vercel

**O que eu fiz:** defini as telas e as regras (login, projetos, membros, código de convite, melhorias por projeto), montei o banco e deixei pronto para publicar na Vercel. Programei com a ajuda do **Claude Code**.

## Como rodar

```bash
npm install
cp .env.example .env                  # ajuste DATABASE_URL e AUTH_SECRET
npx prisma migrate dev --name init    # cria as tabelas no Postgres
npm run db:seed                       # (opcional) cria usuário admin@exemplo.com / admin123
npm run dev
```

Precisa de um Postgres acessível. Local rápido:
`docker run --name painel-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=painel -p 5432:5432 -d postgres`

Abra http://localhost:3000 — crie sua conta em **/register** ou use o login do seed.

## Deploy (Vercel)

1. Suba o repositório no GitHub.
2. Na Vercel, importe o projeto e defina as variáveis `DATABASE_URL` (Postgres
   gerenciado: Neon, Supabase, Railway...) e `AUTH_SECRET`.
3. O comando de build já roda `prisma migrate deploy`.

## Estrutura

- `src/app/login`, `src/app/register` — telas de autenticação
- `src/app/dashboard` — painel com as duas seções
- `src/app/api/auth/*` — registrar / entrar / sair
- `src/app/api/projects/*` — CRUD de projetos
- `prisma/schema.prisma` — modelos `User` e `Project`
