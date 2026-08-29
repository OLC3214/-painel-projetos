import { NextResponse } from "next/server";

/** Lê o corpo JSON da requisição sem lançar erro em body inválido/ausente. */
export async function readJson(req) {
  try {
    const body = await req.json();
    return body && typeof body === "object" ? body : {};
  } catch {
    return {};
  }
}

export function jsonError(message, status = 400) {
  return NextResponse.json({ error: message }, { status });
}
