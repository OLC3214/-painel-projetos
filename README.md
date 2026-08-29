# Painel de Projetos

Site com login para acompanhar projetos **feitos** (nº de clientes + dia de pagamento)
e **em desenvolvimento** (porcentagem, onde paramos, passos que faltam).

Stack: Next.js 14 (App Router) · Prisma · PostgreSQL · autenticação por cookie (JWT).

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
