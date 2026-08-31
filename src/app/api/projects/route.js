import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/auth";
import { normalizeProject } from "@/lib/projectInput";
import { writeProjectChildren } from "@/lib/projectWrite";
import { readJson } from "@/lib/http";
import { serializeProject, projectInclude } from "@/lib/access";
import { uniqueCode } from "@/lib/code";

export async function GET() {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const projects = await prisma.project.findMany({
    where: {
      OR: [{ ownerId: userId }, { members: { some: { userId } } }],
    },
    include: projectInclude,
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json(projects.map((p) => serializeProject(p, userId)));
}

export async function POST(req) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const { data, error, clients, improvements } = normalizeProject(await readJson(req));
  if (error) return NextResponse.json({ error }, { status: 400 });

  const created = await prisma.project.create({
    data: { ...data, ownerId: userId, joinCode: await uniqueCode(prisma) },
  });
  await writeProjectChildren(created.id, { clients, improvements });

  const project = await prisma.project.findUnique({
    where: { id: created.id },
    include: projectInclude,
  });
  return NextResponse.json(serializeProject(project, userId));
}
