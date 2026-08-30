"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import ProjectForm from "./ProjectForm";

export default function Dashboard({ user, initialProjects }) {
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects);
  const [editing, setEditing] = useState(null); // projeto ou "new" ou null
  const [shareOpen, setShareOpen] = useState(null); // id do projeto
  const [joinOpen, setJoinOpen] = useState(false);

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

  async function remove(p) {
    const total = 1 + (p.members?.length || 0);
    const msg =
      total > 1
        ? `Excluir "${p.name}"? A exclusão só acontece quando todos os ${total} com acesso confirmarem.`
        : `Excluir "${p.name}"?`;
    if (!confirm(msg)) return;
    const res = await fetch(`/api/projects/${p.id}`, { method: "DELETE" });
    const d = await res.json().catch(() => ({}));
    if (d.deleted) {
      alert("Projeto excluído.");
    } else if (d.deleted === false) {
      alert(
        `Confirmação registrada (${d.confirmed}/${d.needed}). ` +
          `O projeto será excluído quando todos confirmarem.`
      );
    }
    reload();
  }

  async function cancelRemove(p) {
    await fetch(`/api/projects/${p.id}?cancel=1`, { method: "DELETE" });
    reload();
  }

  function CardActions({ p }) {
    return (
      <div className="card-actions">
        <button className="small secondary" onClick={() => setEditing(p)}>
          Editar
        </button>
        <button
          className="small secondary"
          onClick={() => setShareOpen(shareOpen === p.id ? null : p.id)}
        >
          Compartilhar{p.members?.length ? ` (${p.members.length})` : ""}
        </button>
        {p.iVotedDelete ? (
          <button className="small" onClick={() => cancelRemove(p)}>
            Cancelar exclusão
          </button>
        ) : (
          <button className="small danger" onClick={() => remove(p)}>
            Excluir
          </button>
        )}
      </div>
    );
  }

  function CardMeta({ p }) {
    return (
      <>
        {p.joinCode && (
          <p className="meta">
            Código de acesso:{" "}
            <code style={{ fontSize: "1.05em", letterSpacing: 1 }}>
              {p.joinCode}
            </code>{" "}
            <button
              className="small secondary"
              onClick={() => navigator.clipboard?.writeText(p.joinCode).catch(() => {})}
            >
              copiar
            </button>
          </p>
        )}
        {!p.isOwner && p.owner && (
          <p className="meta">
            Compartilhado por <strong>{p.owner.name}</strong>
          </p>
        )}
        {p.deletePending && (
          <p className="error">
            Exclusão pendente: {p.deleteVotes.length}/
            {1 + (p.members?.length || 0)} confirmaram
            {p.iVotedDelete ? " (você já confirmou)" : ""}
          </p>
        )}
        {shareOpen === p.id && (
          <ShareBox p={p} onChange={reload} />
        )}
      </>
    );
  }

  return (
    <div className="container">
      <div className="topbar">
        <h1>Olá, {user.name}</h1>
        <div className="card-actions">
          <button className="small" onClick={() => setEditing("new")}>
            + Novo projeto
          </button>
          <button
            className="small secondary"
            onClick={() => setJoinOpen((v) => !v)}
          >
            Entrar com código
          </button>
          <button className="small secondary" onClick={logout}>
            Sair
          </button>
        </div>
      </div>

      {joinOpen && (
        <JoinBox
          onClose={() => setJoinOpen(false)}
          onJoined={() => {
            setJoinOpen(false);
            reload();
          }}
        />
      )}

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
              {!p.isOwner && <span className="badge">Compartilhado</span>}
            </h3>
            <p className="meta">
              Clientes: <strong>{p.clientCount ?? "—"}</strong>
            </p>
            <p className="meta">
              Dia de pagamento:{" "}
              <strong>{p.paymentDay ? `dia ${p.paymentDay}` : "—"}</strong>
            </p>
            {p.notes && <p className="muted">{p.notes}</p>}
            <CardMeta p={p} />
            <CardActions p={p} />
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
                {!p.isOwner && <span className="badge">Compartilhado</span>}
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
              <CardMeta p={p} />
              <CardActions p={p} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ShareBox({ p, onChange }) {
  const [email, setEmail] = useState("");
  const [erro, setErro] = useState("");
  const [busy, setBusy] = useState(false);

  async function add(e) {
    e.preventDefault();
    setErro("");
    setBusy(true);
    const res = await fetch(`/api/projects/${p.id}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setBusy(false);
    if (res.ok) {
      setEmail("");
      onChange();
    } else {
      const d = await res.json().catch(() => ({}));
      setErro(d.error || "Erro ao compartilhar.");
    }
  }

  async function removeMember(userId) {
    await fetch(`/api/projects/${p.id}/members`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    onChange();
  }

  async function regenerate() {
    if (!confirm("Gerar um novo código? O código atual deixa de funcionar.")) return;
    await fetch(`/api/projects/${p.id}/code`, { method: "POST" });
    onChange();
  }

  function copyCode() {
    navigator.clipboard?.writeText(p.joinCode).catch(() => {});
  }

  return (
    <div className="card" style={{ marginTop: 8, background: "rgba(0,0,0,0.03)" }}>
      <p className="meta">
        <strong>Código de acesso:</strong>{" "}
        <code style={{ fontSize: "1.1em", letterSpacing: 1 }}>{p.joinCode}</code>{" "}
        <button className="small secondary" onClick={copyCode}>
          copiar
        </button>{" "}
        <button className="small secondary" onClick={regenerate}>
          gerar novo
        </button>
      </p>
      <p className="muted">
        Quem tiver esse código pode entrar no projeto em “Entrar com código”.
      </p>
      <p className="meta">
        <strong>Com acesso:</strong>
      </p>
      <ul className="steps">
        <li>
          {p.owner ? `${p.owner.name} (${p.owner.email})` : "Dono"} — dono
        </li>
        {(p.members || []).map((m) => (
          <li key={m.userId}>
            {m.name} ({m.email}){" "}
            <button
              className="small danger"
              onClick={() => removeMember(m.userId)}
              style={{ marginLeft: 6 }}
            >
              remover
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="row" style={{ alignItems: "end" }}>
        <div style={{ flex: 1 }}>
          <label>Compartilhar com (e-mail)</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="pessoa@exemplo.com"
          />
        </div>
        <button disabled={busy}>{busy ? "..." : "Adicionar"}</button>
      </form>
      {erro && <p className="error">{erro}</p>}
    </div>
  );
}

function JoinBox({ onClose, onJoined }) {
  const [code, setCode] = useState("");
  const [erro, setErro] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErro("");
    setBusy(true);
    const res = await fetch("/api/projects/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    setBusy(false);
    if (res.ok) onJoined();
    else {
      const d = await res.json().catch(() => ({}));
      setErro(d.error || "Não foi possível entrar.");
    }
  }

  return (
    <form className="card" onSubmit={submit} style={{ marginBottom: 24 }}>
      <h3>Entrar com código</h3>
      <label>Código de acesso do projeto</label>
      <input
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        placeholder="Ex.: A1B2C3D4"
        required
      />
      {erro && <p className="error">{erro}</p>}
      <div className="card-actions">
        <button disabled={busy}>{busy ? "Entrando..." : "Entrar"}</button>
        <button type="button" className="secondary" onClick={onClose}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
