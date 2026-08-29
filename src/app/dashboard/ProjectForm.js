"use client";
import { useState } from "react";

export default function ProjectForm({ project, onClose, onSaved }) {
  const [status, setStatus] = useState(project?.status || "IN_PROGRESS");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setErro("");
    setSalvando(true);
    const f = new FormData(e.currentTarget);
    const body = {
      name: f.get("name"),
      status,
      clientCount: f.get("clientCount"),
      paymentDay: f.get("paymentDay"),
      progress: f.get("progress"),
      currentStep: f.get("currentStep"),
      nextSteps: f.get("nextSteps"),
      notes: f.get("notes"),
    };
    const url = project ? `/api/projects/${project.id}` : "/api/projects";
    const res = await fetch(url, {
      method: project ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setSalvando(false);
    if (res.ok) onSaved();
    else {
      const d = await res.json().catch(() => ({}));
      setErro(d.error || "Erro ao salvar.");
    }
  }

  return (
    <form className="card" onSubmit={onSubmit} style={{ marginBottom: 24 }}>
      <h3>{project ? "Editar projeto" : "Novo projeto"}</h3>
      <label>Nome do projeto</label>
      <input name="name" defaultValue={project?.name || ""} required />

      <label>Situação</label>
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="IN_PROGRESS">Em desenvolvimento</option>
        <option value="DONE">Feito</option>
      </select>

      {status === "DONE" ? (
        <div className="row">
          <div>
            <label>Número de clientes</label>
            <input
              name="clientCount"
              type="number"
              min="0"
              defaultValue={project?.clientCount ?? ""}
            />
          </div>
          <div>
            <label>Dia do pagamento (1-31)</label>
            <input
              name="paymentDay"
              type="number"
              min="1"
              max="31"
              defaultValue={project?.paymentDay ?? ""}
            />
          </div>
        </div>
      ) : (
        <>
          <label>Porcentagem concluída (0-100)</label>
          <input
            name="progress"
            type="number"
            min="0"
            max="100"
            defaultValue={project?.progress ?? 0}
          />
          <label>Onde paramos</label>
          <textarea name="currentStep" defaultValue={project?.currentStep || ""} />
          <label>Passos que faltam (um por linha)</label>
          <textarea name="nextSteps" defaultValue={project?.nextSteps || ""} />
        </>
      )}

      <label>Observações (opcional)</label>
      <textarea name="notes" defaultValue={project?.notes || ""} />

      {erro && <p className="error">{erro}</p>}
      <div className="card-actions">
        <button disabled={salvando}>{salvando ? "Salvando..." : "Salvar"}</button>
        <button type="button" className="secondary" onClick={onClose}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
