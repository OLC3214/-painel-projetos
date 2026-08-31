-- Link Git, lista de clientes e lista de melhorias

ALTER TABLE "Project" ADD COLUMN "gitUrl" TEXT;
ALTER TABLE "Project" DROP COLUMN "clientCount";
ALTER TABLE "Project" DROP COLUMN "paymentDay";

CREATE TABLE "Client" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "contact" TEXT,
    "paymentDay" INTEGER,
    "amount" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Client_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Improvement" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "done" BOOLEAN NOT NULL DEFAULT false,
    "doneAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Improvement_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Client_projectId_idx" ON "Client"("projectId");
CREATE INDEX "Improvement_projectId_idx" ON "Improvement"("projectId");

ALTER TABLE "Client" ADD CONSTRAINT "Client_projectId_fkey"
    FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Improvement" ADD CONSTRAINT "Improvement_projectId_fkey"
    FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
