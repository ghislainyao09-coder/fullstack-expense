"use client";
import { useState, useSyncExternalStore } from "react";
import { isAxiosError } from "axios";
import { LogIn, LogOut, UserPlus } from "lucide-react";
import api, { setToken } from "./api";

function subscribe(callback: () => void) {
  window.addEventListener("auth-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("auth-change", callback);
    window.removeEventListener("storage", callback);
  };
}

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const token = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem("token"),
    () => undefined,
  );
  const [register, setRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.SyntheticEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const url = register ? "auth/register/" : "auth/login/";
      const res = await api.post<{ token: string }>(url, { username, password });
      setPassword("");
      setToken(res.data.token);
    } catch (err) {
      const data = isAxiosError(err) ? err.response?.data : undefined;
      setError(
        data ? Object.values(data).flat().join(" ") : "Serveur injoignable",
      );
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    try {
      await api.post("auth/logout/");
    } finally {
      setToken(null);
    }
  }

  if (token === undefined) return <span className="loading loading-spinner" />;

  if (token)
    return (
      <div className="w-full flex flex-col items-center gap-4">
        <div className="w-full max-w-4xl px-4 flex justify-end">
          <button onClick={logout} className="btn btn-sm btn-ghost">
            <LogOut className="w-4 h-4" />
            Se déconnecter
          </button>
        </div>
        {children}
      </div>
    );

  return (
    <form
      onSubmit={submit}
      className="w-full max-w-sm mx-4 mt-10 flex flex-col gap-4 rounded-2xl border-2 border-warning/10 border-dashed bg-warning/5 p-5"
    >
      <h1 className="font-bold text-xl">
        {register ? "Créer un compte" : "Connexion"}
      </h1>
      <input
        className="input w-full"
        placeholder="Nom d'utilisateur"
        autoComplete="username"
        required
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <input
        className="input w-full"
        type="password"
        placeholder="Mot de passe (8 caractères minimum)"
        autoComplete={register ? "new-password" : "current-password"}
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && (
        <div role="alert" className="alert alert-error alert-soft">
          {error}
        </div>
      )}
      <button className="btn btn-warning" disabled={loading}>
        {register ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
        {register ? "S'inscrire" : "Se connecter"}
      </button>
      <button
        type="button"
        className="link text-sm"
        onClick={() => {
          setRegister(!register);
          setError("");
        }}
      >
        {register ? "J'ai déjà un compte" : "Créer un compte"}
      </button>
    </form>
  );
}
