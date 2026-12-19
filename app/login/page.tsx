
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";

const supabase = createClient();

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [enviandoRecuperacao, setEnviandoRecuperacao] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro("");
    setMensagem("");
    setCarregando(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: senha,
      });

      if (error) {
        setErro("E-mail ou senha inválidos. Verifique seus dados.");
        setCarregando(false);
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setErro("Não foi possível conectar. Tente novamente.");
      setCarregando(false);
    }
  }

  async function handleRecuperarSenha() {
    setErro("");
    setMensagem("");

    if (!email.trim()) {
      setErro("Digite seu e-mail para recuperar a senha.");
      return;
    }

    setEnviandoRecuperacao(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/redefinir-senha`,
        }
      );

      if (error) {
        setErro("Não foi possível enviar o e-mail: " + error.message);
      } else {
        setMensagem(
          "Solicitação enviada! Confira sua caixa de entrada e spam."
        );
      }
    } catch {
      setErro("Não foi possível enviar a solicitação. Tente novamente.");
    }

    setEnviandoRecuperacao(false);
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-slate-800 text-center mb-2">
          Funilaria App
        </h1>

        <p className="text-gray-500 text-center mb-8">
          Acesse sua conta
        </p>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-2">
              E-mail
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border rounded-lg p-3"
              placeholder="Digite seu e-mail"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Senha
            </label>

            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
              className="w-full border rounded-lg p-3"
              placeholder="Digite sua senha"
            />
          </div>

          {erro && (
            <p className="text-red-600 text-sm">{erro}</p>
          )}

          {mensagem && (
            <p className="text-green-600 text-sm">{mensagem}</p>
          )}

          <button
            type="submit"
            disabled={carregando || enviandoRecuperacao}
            className="w-full bg-slate-800 text-white p-3 rounded-lg hover:bg-slate-700 disabled:opacity-50"
          >
            {carregando ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <button
          type="button"
          onClick={handleRecuperarSenha}
          disabled={carregando || enviandoRecuperacao}
          className="w-full mt-5 text-blue-700 hover:underline text-sm disabled:opacity-50"
        >
          {enviandoRecuperacao ? "Enviando..." : "Esqueci minha senha"}
        </button>
      </div>
    </main>
  );
}
