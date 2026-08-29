"use client";
import { useEffect } from "react";

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container">
      <div className="card">
        <h1>Algo deu errado</h1>
        <p className="muted">
          Ocorreu um erro inesperado. Tente novamente.
        </p>
        {error?.digest && (
          <p className="muted">Código: {error.digest}</p>
        )}
        <div className="card-actions">
          <button onClick={() => reset()}>Tentar de novo</button>
        </div>
      </div>
    </div>
  );
}
