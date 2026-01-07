"use client";

import Link from "next/link";

export default function Home() {
  return (
    <div className="container">
      <h1>📝 Meu Check-in Diário</h1>
      <div style={{ textAlign: "center", padding: "3rem 1rem" }}>
        <p style={{ fontSize: "1.2rem", marginBottom: "2rem", color: "#666" }}>
          Acesse sua página de check-in usando seu username na URL:
        </p>
        <p style={{ fontSize: "1.5rem", fontWeight: "600", color: "#667eea" }}>
          /[seu-username]
        </p>
        <p style={{ fontSize: "0.9rem", marginTop: "2rem", color: "#999" }}>
          Exemplo: <code style={{ background: "#f0f0f0", padding: "0.2rem 0.5rem", borderRadius: "4px" }}>/joao</code> ou <code style={{ background: "#f0f0f0", padding: "0.2rem 0.5rem", borderRadius: "4px" }}>/maria123</code>
        </p>
      </div>
    </div>
  );
}
