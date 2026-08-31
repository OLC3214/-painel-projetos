"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import ProjectForm from "./ProjectForm";
import { Icon } from "./icons";

const brl = (n) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    n || 0
  );

const gitLabel = (url) => {
  try {
    const u = new URL(url);
    return u.host.replace(/^www\./, "") + u.pathname.replace(/\/$/, "");
  } catch {
    return url;
  }
};

const initials = (name) =>
  (name || "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0])
    .join("")
    .toUpperCase();

export default function Dashboard({ user, initialProjects }) {
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects);
  const [editing, setEditing] = useState(null); // projeto | "new" | null
  const [shareOpen, setShareOpen] = useState(null); // id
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

  function patchProject(updated) {
    setProjects((ps) => ps.map((p) => (p.id === updated.id ? updated : p)));
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function toggleImprovement(projectId, imp) {
    const res = await fetch(
      `/api/projects/${projectId}/improvements/${imp.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: !imp.done }),
      }
    );
    if (res.ok) patchProject(await res.json());
  }

  async function remove(p) {
    const total = 1 + (p.members?.length || 0);
    const msg =
      total > 1
        ? `Excluir "${p.name}"? Só é excluído quando todos os ${total} com acesso confirmarem.`
        : `Excluir "${p.name}"?`;
    if (!confirm(msg)) return;
    const res = await fetch(`/api/projects/${p.id}`, { method: "DELETE" });
    const d = await res.json().catch(() => ({}));
    if (d.deleted) alert("Projeto excluído.");
    else if (d.deleted === false)
      alert(
        `Confirmação registrada (${d.confirmed}/${d.needed}). ` +
          `O projeto será excluído quando todos confirmarem.`
      );
    reload();
  }

  async function cancelRemove(p) {
    await fetch(`/api/projects/${p.id}?cancel=1`, { method: "DELETE" });
    reload();
  }

  function ProjectCard({ p }) {
    const steps = (p.nextSteps || "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const totalMensal = (p.clients || []).reduce(
      (s, c) => s + (c.amount || 0),
      0
    );

    return (
      <div className="card project-card">
        <div className="card-title">
          <span className="name">{p.name}</span>
          {p.status === "DONE" ? (
            <span className="badge done">
              <Icon.Check size={12} /> Feito
            </span>
          ) : (
            <span className="badge prog">{p.progress ?? 0}%</span>
          )}
          {!p.isOwner && (
            <span className="badge shared">
              <Icon.Users size={12} /> Compartilhado
            </span>
          )}
        </div>

        {p.status === "IN_PROGRESS" && (
          <div className="progress-wrap">
            <div className="bar">
              <span style={{ width: `${p.progress ?? 0}%` }} />
            </div>
            <span className="pct">{p.progress ?? 0}%</span>
          </div>
        )}

        <div className="databox">
          <div className="kv">
            <span className="kv-label">
              <Icon.Key size={13} /> Código
            </span>
            <code>{p.joinCode}</code>
            <button
              className="icon"
              title="Copiar código"
              onClick={() =>
                navigator.clipboard?.writeText(p.joinCode).catch(() => {})
              }
            >
              <Icon.Copy size={14} />
            </button>
          </div>
          {p.gitUrl && (
            <div className="kv">
              <span className="kv-label">
                <Icon.Link size={13} /> Git
              </span>
              <a href={p.gitUrl} target="_blank" rel="noreferrer">
                {gitLabel(p.gitUrl)}
              </a>
              <Icon.ExternalLink size={12} />
            </div>
          )}
          {!p.isOwner && p.owner && (
            <div className="kv">
              <span className="kv-label">
                <Icon.Users size={13} /> Dono
              </span>
              <strong>{p.owner.name}</strong>
            </div>
          )}
        </div>

        {p.status === "IN_PROGRESS" && (
          <>
            <p className="meta">
              <strong>Onde paramos:</strong> {p.currentStep || "—"}
            </p>
            {steps.length > 0 && (
              <div>
                <p className="section-label">Passos que faltam</p>
                <ul className="steps">
                  {steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

        {p.status === "DONE" && (
          <>
            <div>
              <p className="section-label">
                <Icon.Users size={12} /> Clientes ({p.clients?.length || 0})
              </p>
              {p.clients?.length ? (
                <>
                  <div className="table-wrap">
                    <table className="clients">
                      <thead>
                        <tr>
                          <th>Nome</th>
                          <th>Contato</th>
                          <th>Pagamento</th>
                          <th className="amount">Valor</th>
                        </tr>
                      </thead>
                      <tbody>
                        {p.clients.map((c) => (
                          <tr key={c.id}>
                            <td>{c.name}</td>
                            <td>{c.contact || "—"}</td>
                            <td>{c.paymentDay ? `dia ${c.paymentDay}` : "—"}</td>
                            <td className="amount">
                              {c.amount != null ? brl(c.amount) : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {totalMensal > 0 && (
                    <div className="clients-total">
                      <span>Total mensal</span>
                      <span>{brl(totalMensal)}</span>
                    </div>
                  )}
                </>
              ) : (
                <p className="muted">Nenhum cliente cadastrado.</p>
              )}
            </div>

            {p.improvements?.length > 0 && (
              <div>
                <p className="section-label">
                  <Icon.Wrench size={12} /> Melhorias (
                  {p.improvements.filter((i) => i.done).length}/
                  {p.improvements.length})
                </p>
                <ul className="checklist">
                  {p.improvements.map((imp) => (
                    <li key={imp.id}>
                      <input
                        type="checkbox"
                        checked={imp.done}
                        onChange={() => toggleImprovement(p.id, imp)}
                      />
                      <span className={"txt" + (imp.done ? " done" : "")}>
                        {imp.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

        {p.notes && <p className="muted">{p.notes}</p>}

        {p.deletePending && (
          <p className="error">
            Exclusão pendente: {p.deleteVotes.length}/
            {1 + (p.members?.length || 0)} confirmaram
            {p.iVotedDelete ? " — você já confirmou" : ""}
          </p>
        )}

        {shareOpen === p.id && <ShareBox p={p} onChange={reload} />}

        <div className="card-actions">
          <button className="small ghost" onClick={() => setEditing(p)}>
            <Icon.Edit size={13} /> Editar
          </button>
          <button
            className="small ghost"
            onClick={() => setShareOpen(shareOpen === p.id ? null : p.id)}
          >
            <Icon.Share size={13} /> Compartilhar
            {p.members?.length ? ` (${p.members.length})` : ""}
          </button>
          {p.iVotedDelete ? (
            <button className="small ghost" onClick={() => cancelRemove(p)}>
              Cancelar exclusão
            </button>
          ) : (
            <button className="small danger" onClick={() => remove(p)}>
              <Icon.Trash size={13} /> Excluir
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <header className="app-header">
        <div className="inner">
          <div className="brand">
            <span className="logo">
              <Icon.Folder size={16} />
            </span>
            Painel de Projetos
          </div>
          <div className="header-user">
            <span className="who">{user.name}</span>
            <span className="avatar">{initials(user.name)}</span>
            <button className="small ghost" onClick={logout}>
              <Icon.Logout size={13} /> Sair
            </button>
          </div>
        </div>
      </header>

      <div className="container">
        <div className="topbar">
          <div>
            <h1>Seus projetos</h1>
            <p className="subtitle">
              {projects.length} no total · {emDev.length} em desenvolvimento ·{" "}
              {feitos.length} feitos
            </p>
          </div>
          <div className="toolbar">
            <button className="small secondary" onClick={() => setJoinOpen((v) => !v)}>
              <Icon.Key size={13} /> Entrar com código
            </button>
            <button className="small" onClick={() => setEditing("new")}>
              <Icon.Plus size={14} /> Novo projeto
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

        <div className="section-head">
          <span className="ico">
            <Icon.Wrench size={15} />
          </span>
          <h2>Em desenvolvimento</h2>
          <span className="count-pill">{emDev.length}</span>
        </div>
        {emDev.length === 0 ? (
          <p className="empty">Nenhum projeto em andamento.</p>
        ) : (
          <div className="grid">
            {emDev.map((p) => (
              <ProjectCard key={p.id} p={p} />
            ))}
          </div>
        )}

        <div className="section-head">
          <span className="ico">
            <Icon.CheckCircle size={15} />
          </span>
          <h2>Projetos feitos</h2>
          <span className="count-pill">{feitos.length}</span>
        </div>
        {feitos.length === 0 ? (
          <p className="empty">Nenhum projeto concluído ainda.</p>
        ) : (
          <div className="grid">
            {feitos.map((p) => (
              <ProjectCard key={p.id} p={p} />
            ))}
          </div>
        )}
      </div>
    </>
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

  return (
    <div className="databox">
      <div className="kv">
        <span className="kv-label">
          <Icon.Key size={13} /> Código de acesso
        </span>
        <code>{p.joinCode}</code>
        <button className="small ghost" onClick={regenerate}>
          <Icon.RefreshCw size={12} /> gerar novo
        </button>
      </div>
      <p className="muted">
        Quem tiver esse código pode entrar pelo botão “Entrar com código”.
      </p>
      <p className="section-label" style={{ margin: 0 }}>
        <Icon.Users size={12} /> Com acesso
      </p>
      <ul className="steps">
        <li>{p.owner ? `${p.owner.name} — dono` : "Dono"}</li>
        {(p.members || []).map((m) => (
          <li key={m.userId}>
            {m.name} ({m.email}){" "}
            <button className="icon" title="Remover" onClick={() => removeMember(m.userId)}>
              <Icon.X size={13} />
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="row" style={{ alignItems: "flex-end" }}>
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
    <form className="card panel" onSubmit={submit}>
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
