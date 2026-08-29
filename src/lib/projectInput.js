function num(v) {
  if (v === "" || v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : null;
}

function clampOrNull(v, min, max) {
  const n = num(v);
  if (n === null) return null;
  return Math.max(min, Math.min(max, n));
}

export function normalizeProject(body) {
  const status = body.status === "DONE" ? "DONE" : "IN_PROGRESS";
  const name = (body.name || "").trim();
  if (!name) return { error: "Informe o nome do projeto." };

  if (status === "DONE") {
    return {
      data: {
        name,
        status,
        clientCount: clampOrNull(body.clientCount, 0, 1_000_000),
        paymentDay: clampOrNull(body.paymentDay, 1, 31),
        progress: null,
        currentStep: null,
        nextSteps: null,
        notes: (body.notes || "").trim() || null,
      },
    };
  }
  let progress = num(body.progress) ?? 0;
  progress = Math.max(0, Math.min(100, progress));
  return {
    data: {
      name,
      status,
      progress,
      currentStep: (body.currentStep || "").trim() || null,
      nextSteps: (body.nextSteps || "").trim() || null,
      clientCount: null,
      paymentDay: null,
      notes: (body.notes || "").trim() || null,
    },
  };
}
