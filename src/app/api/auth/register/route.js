import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import { readJson, jsonError } from "@/lib/http";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req) {
  const body = await readJson(req);
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");

  if (!name || name.length > 120) {
    return jsonError("Informe um nome válido.", 400);
  }
  if (!EMAIL_RE.test(email)) {
    return jsonError("E-mail inválido.", 400);
  }
  if (password.length < 6) {
    return jsonError("A senha deve ter ao menos 6 caracteres.", 400);
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return jsonError("E-mail já cadastrado.", 409);
  }
  const user = await prisma.user.create({
    data: { name, email, password: await bcrypt.hash(password, 10) },
  });
  await createSession(user.id);
  return NextResponse.json({ ok: true });
}
