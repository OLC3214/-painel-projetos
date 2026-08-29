import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/auth";
import { normalizeProject } from "@/lib/projectInput";
import { readJson } from "@/lib/http";
import { getAccessibleProject, accessUserIds, serializeProject } from "@/lib/access";

const withRelations = {
  owner: true,
  members: { include: { user: true } },
};

export async function PUT(req, { params }) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  if (!(await getAccessibleProject(params.id, userId)))
    return NextResponse.json({ error: "Não encontrado" }, { status: 404 });
  const { data, error } = normalizeProject(await readJson(req));
  if (error) return NextResponse.json({ error }, { status: 400 });
  const project = await prisma.project.update({
    where: { id: params.id },
    // qualquer edição limpa votos de exclusão pendentes
    data: { ...data, deleteVotes: [] },
    include: withRelations,
  });
  return NextResponse.json(serializeProject(project, userId));
}

/**
 * DELETE = registrar a confirmação do usuário atual.
 * O projeto só é apagado quando todos com acesso (dono + membros) confirmaram.
 */
export async function DELETE(req, { params }) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const project = await getAccessibleProject(params.id, userId);
  if (!project) return NextResponse.json({ error: "Não encontrado" }, { status: 404 });

  const everyone = accessUserIds(project);

  // ?cancel=1 → retira a confirmação do usuário atual
  if (new URL(req.url).searchParams.get("cancel")) {
    const votes = (project.deleteVotes || []).filter((id) => id !== userId);
    const updated = await prisma.project.update({
      where: { id: params.id },
      data: { deleteVotes: votes },
      include: withRelations,
    });
    return NextResponse.json({
      deleted: false,
      confirmed: votes.length,
      needed: everyone.length,
      project: serializeProject(updated, userId),
    });
  }

  const votes = Array.from(new Set([...(project.deleteVotes || []), userId])).filter(
    (id) => everyone.includes(id)
  );
  const allConfirmed = everyone.every((id) => votes.includes(id));

  if (allConfirmed) {
    await prisma.project.delete({ where: { id: params.id } });
    return NextResponse.json({ deleted: true });
  }

  const updated = await prisma.project.update({
    where: { id: params.id },
    data: { deleteVotes: votes },
    include: withRelations,
  });
  return NextResponse.json({
    deleted: false,
    confirmed: votes.length,
    needed: everyone.length,
    project: serializeProject(updated, userId),
  });
}
