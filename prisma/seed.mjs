import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "admin@exemplo.com";
  const senha = "admin123";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log("Usuário admin já existe:", email);
    return;
  }
  const user = await prisma.user.create({
    data: {
      email,
      name: "Admin",
      password: await bcrypt.hash(senha, 10),
    },
  });
  await prisma.project.createMany({
    data: [
      {
        name: "Site Loja da Ana",
        status: "DONE",
        clientCount: 3,
        paymentDay: 5,
        ownerId: user.id,
        joinCode: "ANALOJA1",
      },
      {
        name: "App de Agendamento",
        status: "IN_PROGRESS",
        progress: 40,
        currentStep: "Tela de login pronta, faltando integração com o calendário",
        nextSteps: "Integrar Google Calendar\nTela de confirmação\nDeploy",
        ownerId: user.id,
        joinCode: "AGENDA01",
      },
    ],
  });
  console.log("Seed pronto. Login:", email, "/", senha);
}

main().finally(() => prisma.$disconnect());
