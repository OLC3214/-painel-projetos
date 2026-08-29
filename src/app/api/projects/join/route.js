import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/auth";
import { readJson } from "@/lib/http";
import { serializeProject } from "@/lib/access";

const withRelations = {
  owner: true,
  members: { include: { user: true } },
};

/** Entrar num projeto usando o código de acesso. Body: { code } */
export async function POST(req) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const { code } = await readJson(req);
  const joinCode = String(code || "").trim().toUpperCase();
  if (!joinCode) return NextResponse.json({ error: "Informe o código." }, { status: 400 });

  const project = await prisma.project.findUnique({
    where: { joinCode },
    include: { members: true },
  });
  if (!project) return NextResponse.json({ error: "Código inválido." }, { status: 404 });

  if (project.ownerId === userId || project.members.some((m) => m.userId === userId)) {
    return NextResponse.json(
      { error: "Você já tem acesso a esse projeto." },
      { status: 409 }
    );
  }

  await prisma.projectMember.create({ data: { projectId: project.id, userId } });

  const updated = await prisma.project.findUnique({
    where: { id: project.id },
    include: withRelations,
  });
  return NextResponse.json(serializeProject(updated, userId));
}
