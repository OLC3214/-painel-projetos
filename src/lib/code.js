import { randomInt } from "crypto";

// Sem caracteres ambíguos (0/O, 1/I/L).
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function generateCode(len = 8) {
  let s = "";
  for (let i = 0; i < len; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return s;
}

/** Cria um código único no banco, tentando de novo em caso de colisão. */
export async function uniqueCode(prisma, len = 8, tries = 5) {
  for (let i = 0; i < tries; i++) {
    const code = generateCode(len);
    const existing = await prisma.project.findUnique({ where: { joinCode: code } });
    if (!existing) return code;
  }
  // fallback praticamente impossível de colidir
  return generateCode(12);
}
