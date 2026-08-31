function num(v) {
  if (v === "" || v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : null;
}

function float(v) {
  if (v === "" || v === null || v === undefined) return null;
  const n = Number(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function clampOrNull(v, min, max) {
  const n = num(v);
  if (n === null) return null;
  return Math.max(min, Math.min(max, n));
}

function normUrl(v) {
  const s = (v || "").trim();
  if (!s) return null;
  return /^https?:\/\//i.test(s) ? s : `https://${s}`;
}

function normClients(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((c) => ({
      name: (c?.name || "").trim(),
      contact: (c?.contact || "").trim() || null,
      paymentDay: clampOrNull(c?.paymentDay, 1, 31),
      amount: float(c?.amount),
    }))
    .filter((c) => c.name);
}

function normImprovements(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((i) => ({
      id: typeof i?.id === "string" ? i.id : null,
      text: (i?.text || "").trim(),
      done: !!i?.done,
    }))
    .filter((i) => i.text);
}

export function normalizeProject(body) {
  const status = body.status === "DONE" ? "DONE" : "IN_PROGRESS";
  const name = (body.name || "").trim();
  if (!name) return { error: "Informe o nome do projeto." };

  const common = {
    name,
    status,
    gitUrl: normUrl(body.gitUrl),
    notes: (body.notes || "").trim() || null,
  };

  const clients = status === "DONE" ? normClients(body.clients) : [];
  const improvements = status === "DONE" ? normImprovements(body.improvements) : [];

  if (status === "DONE") {
    return {
      data: {
        ...common,
        progress: null,
        currentStep: null,
        nextSteps: null,
      },
      clients,
      improvements,
    };
  }

  let progress = num(body.progress) ?? 0;
  progress = Math.max(0, Math.min(100, progress));
  return {
    data: {
      ...common,
      progress,
      currentStep: (body.currentStep || "").trim() || null,
      nextSteps: (body.nextSteps || "").trim() || null,
    },
    clients,
    improvements,
  };
}
