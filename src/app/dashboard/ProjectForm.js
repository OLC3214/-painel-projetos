"use client";
import { useState } from "react";
import { Icon } from "./icons";

const emptyClient = () => ({ name: "", contact: "", paymentDay: "", amount: "" });
const emptyImp = () => ({ id: null, text: "", done: false });

export default function ProjectForm({ project, onClose, onSaved }) {
  const [status, setStatus] = useState(project?.status || "IN_PROGRESS");
  const [name, setName] = useState(project?.name || "");
  const [gitUrl, setGitUrl] = useState(project?.gitUrl || "");
  const [progress, setProgress] = useState(project?.progress ?? 0);
  const [currentStep, setCurrentStep] = useState(project?.currentStep || "");
  const [nextSteps, setNextSteps] = useState(project?.nextSteps || "");
  const [notes, setNotes] = useState(project?.notes || "");
  const [clients, setClients] = useState(
    project?.clients?.length
      ? project.clients.map((c) => ({
          name: c.name || "",
          contact: c.contact || "",
          paymentDay: c.paymentDay ?? "",
          amount: c.amount ?? "",
        }))
      : [emptyClient()]
  );
  const [improvements, setImprovements] = useState(
    project?.improvements?.length
      ? project.improvements.map((i) => ({ id: i.id, text: i.text, done: i.done }))
      : []
  );
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  function setClient(i, patch) {
    setClients((cs) => cs.map((c, idx) => (idx === i ? { ...c, ...patch } : c)));
  }
  function setImp(i, patch) {
    setImprovements((is) => is.map((v, idx) => (idx === i ? { ...v, ...patch } : v)));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setErro("");
    setSalvando(true);
    const body = {
      name,
      status,
      gitUrl,
      progress,
      currentStep,
      nextSteps,
      notes,
      clients: clients.filter((c) => c.name.trim()),
      improvements: improvements.filter((i) => i.text.trim()),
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
    <form className="card panel" onSubmit={onSubmit}>
      <h3>{project ? "Editar projeto" : "Novo projeto"}</h3>

      <label>Nome do projeto</label>
      <input value={name} onChange={(e) => setName(e.target.value)} required />

      <div className="row">
        <div>
          <label>Situação</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="IN_PROGRESS">Em desenvolvimento</option>
            <option value="DONE">Feito</option>
          </select>
        </div>
        <div>
          <label>Link do Git (opcional)</label>
          <input
            value={gitUrl}
            onChange={(e) => setGitUrl(e.target.value)}
            placeholder="github.com/usuario/repo"
          />
        </div>
      </div>

      {status === "IN_PROGRESS" ? (
        <>
          <label>Porcentagem concluída ({progress}%)</label>
          <input
            type="range"
            min="0"
            max="100"
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
          />
          <label>Onde paramos</label>
          <textarea
            value={currentStep}
            onChange={(e) => setCurrentStep(e.target.value)}
          />
          <label>Passos que faltam (um por linha)</label>
          <textarea
            value={nextSteps}
            onChange={(e) => setNextSteps(e.target.value)}
          />
        </>
      ) : (
        <>
          <div className="divider" />
          <p className="section-label">
            <Icon.Users size={12} /> Clientes
          </p>
          {clients.map((c, i) => (
            <div className="subrow" key={i}>
              <input
                placeholder="Nome"
                value={c.name}
                onChange={(e) => setClient(i, { name: e.target.value })}
              />
              <input
                placeholder="Contato (tel / e-mail)"
                value={c.contact}
                onChange={(e) => setClient(i, { contact: e.target.value })}
              />
              <input
                type="number"
                min="1"
                max="31"
                placeholder="Dia"
                value={c.paymentDay}
                onChange={(e) => setClient(i, { paymentDay: e.target.value })}
              />
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="R$ /mês"
                value={c.amount}
                onChange={(e) => setClient(i, { amount: e.target.value })}
              />
              <button
                type="button"
                className="icon"
                title="Remover cliente"
                onClick={() =>
                  setClients((cs) => cs.filter((_, idx) => idx !== i))
                }
              >
                <Icon.X size={14} />
              </button>
            </div>
          ))}
          <button
            type="button"
            className="small secondary"
            onClick={() => setClients((cs) => [...cs, emptyClient()])}
          >
            <Icon.Plus size={13} /> adicionar cliente
          </button>

          <div className="divider" />
          <p className="section-label">
            <Icon.Wrench size={12} /> Melhorias (pós-entrega)
          </p>
          {improvements.map((v, i) => (
            <div className="imp-row" key={v.id || i}>
              <input
                type="checkbox"
                checked={v.done}
                onChange={(e) => setImp(i, { done: e.target.checked })}
              />
              <input
                type="text"
                placeholder="Descrição da melhoria"
                value={v.text}
                onChange={(e) => setImp(i, { text: e.target.value })}
              />
              <button
                type="button"
                className="icon"
                title="Remover melhoria"
                onClick={() =>
                  setImprovements((is) => is.filter((_, idx) => idx !== i))
                }
              >
                <Icon.X size={14} />
              </button>
            </div>
          ))}
          <button
            type="button"
            className="small secondary"
            onClick={() => setImprovements((is) => [...is, emptyImp()])}
          >
            <Icon.Plus size={13} /> adicionar melhoria
          </button>
        </>
      )}

      <label>Observações (opcional)</label>
      <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />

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
