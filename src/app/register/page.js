"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setErro("");
    setCarregando(true);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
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
      setErro(d.error || "Não foi possível criar a conta.");
    }
  }

  return (
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={onSubmit}>
        <h1>Criar conta</h1>
        <label>Nome</label>
        <input name="name" required />
        <label>E-mail</label>
        <input name="email" type="email" required />
        <label>Senha</label>
        <input name="password" type="password" minLength={6} required />
        {erro && <p className="error">{erro}</p>}
        <button disabled={carregando}>{carregando ? "Criando..." : "Criar conta"}</button>
        <p className="muted" style={{ marginTop: 12 }}>
          Já tem conta? <Link href="/login">Entrar</Link>
        </p>
      </form>
    </div>
  );
}
