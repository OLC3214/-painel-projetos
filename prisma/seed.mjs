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
  await prisma.project.create({
    data: {
      name: "Site Loja da Ana",
      status: "DONE",
      ownerId: user.id,
      joinCode: "ANALOJA1",
      gitUrl: "https://github.com/exemplo/loja-da-ana",
      clients: {
        create: [
          { name: "Ana Paula", contact: "(11) 99999-0001", paymentDay: 5, amount: 250 },
          { name: "Loja Central", contact: "central@exemplo.com", paymentDay: 10, amount: 400 },
          { name: "Mercado do Zé", contact: "(11) 98888-0003", paymentDay: 5, amount: 180 },
        ],
      },
      improvements: {
        create: [
          { text: "Adicionar cupom de desconto", done: false },
          { text: "Otimizar imagens do catálogo", done: true, doneAt: new Date() },
        ],
      },
    },
  });
  await prisma.project.create({
    data: {
      name: "App de Agendamento",
      status: "IN_PROGRESS",
      progress: 40,
      currentStep: "Tela de login pronta, faltando integração com o calendário",
      nextSteps: "Integrar Google Calendar\nTela de confirmação\nDeploy",
      ownerId: user.id,
      joinCode: "AGENDA01",
      gitUrl: "https://github.com/exemplo/app-agendamento",
    },
  });
  console.log("Seed pronto. Login:", email, "/", senha);
}

main().finally(() => prisma.$disconnect());
