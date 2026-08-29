-- Adiciona joinCode ao Project (código de acesso por projeto)

-- 1. coluna opcional
ALTER TABLE "Project" ADD COLUMN "joinCode" TEXT;

-- 2. backfill dos projetos existentes com um código aleatório
UPDATE "Project"
SET "joinCode" = upper(substr(md5(random()::text || "id"), 1, 8))
WHERE "joinCode" IS NULL;

-- 3. torna obrigatório
ALTER TABLE "Project" ALTER COLUMN "joinCode" SET NOT NULL;

-- 4. índice único
CREATE UNIQUE INDEX "Project_joinCode_key" ON "Project"("joinCode");
