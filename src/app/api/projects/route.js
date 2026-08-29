import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/auth";
import { normalizeProject } from "@/lib/projectInput";
import { readJson } from "@/lib/http";

export async function GET() {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const projects = await prisma.project.findMany({
    where: { ownerId: userId },
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json(projects);
}

export async function POST(req) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const { data, error } = normalizeProject(await readJson(req));
  if (error) return NextResponse.json({ error }, { status: 400 });
  const project = await prisma.project.create({ data: { ...data, ownerId: userId } });
  return NextResponse.json(project);
}
