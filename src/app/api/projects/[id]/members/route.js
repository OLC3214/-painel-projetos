import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/auth";
import { readJson } from "@/lib/http";
import { getAccessibleProject, serializeProject } from "@/lib/access";

const withRelations = {
  owner: true,
  members: { include: { user: true } },
};

/** Adiciona um usuário (por e-mail) ao projeto. Qualquer pessoa com acesso pode. */
export async function POST(req, { params }) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  if (!(await getAccessibleProject(params.id, userId)))
    return NextResponse.json({ error: "Não encontrado" }, { status: 404 });

  const { email } = await readJson(req);
  const target = await prisma.user.findUnique({
    where: { email: String(email || "").trim().toLowerCase() },
  });
  if (!target)
    return NextResponse.json({ error: "Nenhum usuário com esse e-mail." }, { status: 404 });

  const project = await prisma.project.findUnique({ where: { id: params.id } });
  if (project.ownerId === target.id)
    return NextResponse.json({ error: "Esse usuário é o dono do projeto." }, { status: 409 });

  await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId: params.id, userId: target.id } },
    create: { projectId: params.id, userId: target.id },
    update: {},
  });

  const updated = await prisma.project.findUnique({
    where: { id: params.id },
    include: withRelations,
  });
  return NextResponse.json(serializeProject(updated, userId));
}

/** Remove um membro. Body: { userId }. Não é possível remover o dono. */
export async function DELETE(req, { params }) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  if (!(await getAccessibleProject(params.id, userId)))
    return NextResponse.json({ error: "Não encontrado" }, { status: 404 });

  const { userId: memberId } = await readJson(req);
  if (!memberId)
    return NextResponse.json({ error: "Informe o usuário." }, { status: 400 });

  await prisma.projectMember.deleteMany({
    where: { projectId: params.id, userId: String(memberId) },
  });
  // retira eventual voto de exclusão de quem saiu
  const project = await prisma.project.findUnique({ where: { id: params.id } });
  if ((project.deleteVotes || []).includes(String(memberId))) {
    await prisma.project.update({
      where: { id: params.id },
      data: { deleteVotes: project.deleteVotes.filter((id) => id !== String(memberId)) },
    });
  }

  const updated = await prisma.project.findUnique({
    where: { id: params.id },
    include: withRelations,
  });
  return NextResponse.json(serializeProject(updated, userId));
}
