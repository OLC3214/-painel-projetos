import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/auth";
import { normalizeProject } from "@/lib/projectInput";
import { readJson } from "@/lib/http";

async function owned(id, userId) {
  const p = await prisma.project.findUnique({ where: { id } });
  return p && p.ownerId === userId ? p : null;
}

export async function PUT(req, { params }) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  if (!(await owned(params.id, userId)))
    return NextResponse.json({ error: "Não encontrado" }, { status: 404 });
  const { data, error } = normalizeProject(await readJson(req));
  if (error) return NextResponse.json({ error }, { status: 400 });
  const project = await prisma.project.update({ where: { id: params.id }, data });
  return NextResponse.json(project);
}

export async function DELETE(req, { params }) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  if (!(await owned(params.id, userId)))
    return NextResponse.json({ error: "Não encontrado" }, { status: 404 });
  await prisma.project.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
