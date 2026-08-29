import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container">
      <div className="card">
        <h1>Página não encontrada</h1>
        <p className="muted">O endereço acessado não existe.</p>
        <div className="card-actions">
          <Link href="/dashboard">Voltar ao painel</Link>
        </div>
      </div>
    </div>
  );
}
