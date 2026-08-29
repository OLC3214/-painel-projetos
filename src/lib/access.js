import { prisma } from "@/lib/prisma";

/**
 * Retorna o projeto (com membros) se o usuário tem acesso — dono OU membro.
 * Acesso é total: quem tem acesso pode ver e editar. A exclusão exige
 * confirmação de todos (ver rota DELETE).
 */
export async function getAccessibleProject(projectId, userId) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { members: true },
  });
  if (!project) return null;
  const allowed =
    project.ownerId === userId ||
    project.members.some((m) => m.userId === userId);
  return allowed ? project : null;
}

/** Lista de todos os userIds com acesso (dono + membros). */
export function accessUserIds(project) {
  return [project.ownerId, ...project.members.map((m) => m.userId)];
}

/** Formata um projeto para o cliente, incluindo dono e membros. */
export function serializeProject(p, viewerId) {
  return {
    id: p.id,
    name: p.name,
    status: p.status,
    clientCount: p.clientCount,
    paymentDay: p.paymentDay,
    progress: p.progress,
    currentStep: p.currentStep,
    nextSteps: p.nextSteps,
    notes: p.notes,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    ownerId: p.ownerId,
    isOwner: p.ownerId === viewerId,
    joinCode: p.joinCode,
    owner: p.owner ? { id: p.owner.id, name: p.owner.name, email: p.owner.email } : null,
    members: (p.members || []).map((m) => ({
      userId: m.userId,
      name: m.user?.name ?? null,
      email: m.user?.email ?? null,
    })),
    deleteVotes: p.deleteVotes || [],
    deletePending: (p.deleteVotes || []).length > 0,
    iVotedDelete: (p.deleteVotes || []).includes(viewerId),
  };
}
