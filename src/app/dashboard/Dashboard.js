"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import ProjectForm from "./ProjectForm";

export default function Dashboard({ user, initialProjects }) {
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects);
  const [editing, setEditing] = useState(null); // projeto ou "new" ou null

  const feitos = useMemo(
    () => projects.filter((p) => p.status === "DONE"),
    [projects]
  );
  const emDev = useMemo(
    () => projects.filter((p) => p.status === "IN_PROGRESS"),
    [projects]
  );

  async function reload() {
    const res = await fetch("/api/projects");
    if (res.ok) setProjects(await res.json());
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function remove(id) {
    if (!confirm("Excluir este projeto?")) return;
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    reload();
  }

  return (
    <div className="container">
      <div className="topbar">
        <h1>Olá, {user.name}</h1>
        <div className="card-actions">
          <button className="small" onClick={() => setEditing("new")}>
            + Novo projeto
          </button>
          <button className="small secondary" onClick={logout}>
            Sair
          </button>
        </div>
      </div>

      {editing && (
        <ProjectForm
          project={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}

      <h2>✅ Projetos feitos ({feitos.length})</h2>
      {feitos.length === 0 && <p className="muted">Nenhum projeto concluído ainda.</p>}
      <div className="grid">
        {feitos.map((p) => (
          <div className="card project-card" key={p.id}>
            <h3>
              {p.name} <span className="badge done">Feito</span>
            </h3>
            <p className="meta">
              Clientes: <strong>{p.clientCount ?? "—"}</strong>
            </p>
            <p className="meta">
              Dia de pagamento:{" "}
              <strong>{p.paymentDay ? `dia ${p.paymentDay}` : "—"}</strong>
            </p>
            {p.notes && <p className="muted">{p.notes}</p>}
            <div className="card-actions">
              <button className="small secondary" onClick={() => setEditing(p)}>
                Editar
              </button>
              <button className="small danger" onClick={() => remove(p.id)}>
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>

      <h2>🚧 Em desenvolvimento ({emDev.length})</h2>
      {emDev.length === 0 && <p className="muted">Nenhum projeto em andamento.</p>}
      <div className="grid">
        {emDev.map((p) => {
          const steps = (p.nextSteps || "")
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean);
          return (
            <div className="card project-card" key={p.id}>
              <h3>
                {p.name} <span className="badge prog">{p.progress ?? 0}%</span>
              </h3>
              <div className="bar">
                <span style={{ width: `${p.progress ?? 0}%` }} />
              </div>
              <p className="meta">
                <strong>Onde paramos:</strong> {p.currentStep || "—"}
              </p>
              {steps.length > 0 && (
                <>
                  <p className="meta">
                    <strong>Passos que faltam:</strong>
                  </p>
                  <ul className="steps">
                    {steps.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </>
              )}
              {p.notes && <p className="muted">{p.notes}</p>}
              <div className="card-actions">
                <button className="small secondary" onClick={() => setEditing(p)}>
                  Editar
                </button>
                <button className="small danger" onClick={() => remove(p.id)}>
                  Excluir
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
