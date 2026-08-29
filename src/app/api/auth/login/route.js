import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import { readJson, jsonError } from "@/lib/http";

export async function POST(req) {
  const { email, password } = await readJson(req);
  const normEmail = String(email || "").trim().toLowerCase();
  if (!normEmail || !password) {
    return jsonError("Informe e-mail e senha.", 400);
  }
  const user = await prisma.user.findUnique({ where: { email: normEmail } });
  if (!user || !(await bcrypt.compare(String(password), user.password))) {
    return jsonError("E-mail ou senha incorretos.", 401);
  }
  await createSession(user.id);
  return NextResponse.json({ ok: true });
}
