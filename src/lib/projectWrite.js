import { prisma } from "@/lib/prisma";

/**
 * Sincroniza a lista de clientes de um projeto (substitui tudo).
 */
async function syncClients(projectId, clients) {
  await prisma.client.deleteMany({ where: { projectId } });
  if (clients.length) {
    await prisma.client.createMany({
      data: clients.map((c) => ({ ...c, projectId })),
    });
  }
}

/**
 * Sincroniza a lista de melhorias preservando o estado "done" dos itens
 * já existentes (casados por id). Itens sem id são criados; ids ausentes
 * na nova lista são removidos.
 */
async function syncImprovements(projectId, improvements) {
  const existing = await prisma.improvement.findMany({ where: { projectId } });
  const keepIds = new Set(improvements.filter((i) => i.id).map((i) => i.id));

  const toDelete = existing.filter((e) => !keepIds.has(e.id)).map((e) => e.id);
  if (toDelete.length) {
    await prisma.improvement.deleteMany({ where: { id: { in: toDelete } } });
  }

  for (const i of improvements) {
    if (i.id && existing.some((e) => e.id === i.id)) {
      await prisma.improvement.update({
        where: { id: i.id },
        data: {
          text: i.text,
          done: i.done,
          doneAt: i.done ? new Date() : null,
        },
      });
    } else {
      await prisma.improvement.create({
        data: {
          projectId,
          text: i.text,
          done: i.done,
          doneAt: i.done ? new Date() : null,
        },
      });
    }
  }
}

export async function writeProjectChildren(projectId, { clients, improvements }) {
  await syncClients(projectId, clients || []);
  await syncImprovements(projectId, improvements || []);
}
