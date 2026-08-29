"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setErro("");
    setCarregando(true);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        password: form.get("password"),
      }),
    });
    setCarregando(false);
    if (res.ok) {
      router.push("/dashboard");
      router.refresh();
    } else {
      const d = await res.json().catch(() => ({}));
      setErro(d.error || "Não foi possível entrar.");
    }
  }

  return (
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={onSubmit}>
        <h1>Entrar</h1>
        <p className="muted">Painel de Projetos</p>
        <label>E-mail</label>
        <input name="email" type="email" required autoComplete="email" />
        <label>Senha</label>
        <input name="password" type="password" required autoComplete="current-password" />
        {erro && <p className="error">{erro}</p>}
        <button disabled={carregando}>{carregando ? "Entrando..." : "Entrar"}</button>
        <p className="muted" style={{ marginTop: 12 }}>
          Não tem conta? <Link href="/register">Criar conta</Link>
        </p>
      </form>
    </div>
  );
}
