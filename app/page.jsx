"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [username, setUsername] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    router.push(`/${username.trim()}`);
  };

  return (
    <main className="home">
      <h1>
        Meu <span className="nowrap">Check-in</span> Diário
      </h1>
      <p className="home-intro">
        Marque um dia de cada vez e veja o ano se preencher.
      </p>

      <form className="home-form" onSubmit={handleSubmit}>
        <label htmlFor="username">Seu username</label>
        <div className="home-form-row">
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="maria123"
            minLength={3}
            maxLength={30}
            pattern="[a-zA-Z0-9_\-]+"
            title="Use apenas letras, números, hífens e underscores"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            aria-describedby="username-hint"
            required
          />
          <button type="submit" className="button button-primary">
            Abrir check-ins
          </button>
        </div>
        <p id="username-hint" className="hint">
          De 3 a 30 letras, números, hífens ou underscores.
        </p>
      </form>
    </main>
  );
}
