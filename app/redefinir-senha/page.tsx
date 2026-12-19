 
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";

const supabase = createClient();

export default function RedefinirSenha() {
  const router = useRouter();

  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [podeRedefinir, setPodeRedefinir] = useState(false);
  const [verificando, setVerificando] = useState(true);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    let ativo = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (ativo && (event === "PASSWORD_RECOVERY" || session)) {
        setPodeRedefinir(true);
        setVerificando(false);
      }
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!ativo) return;

      if (data.session && !error) {
        setPodeRedefinir(true);
      }

      setVerificando(false);
    });

    return () => {
      ativo = false;
      subscription.unsubscribe();
    };
  }, []);

  async function salvarNovaSenha(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setErro("");
    setMensagem("");

    if (novaSenha.length < 6) {
      setErro("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setErro("As senhas não são iguais.");
      return;
    }

    setCarregando(true);

    const { error } = await supabase.auth.updateUser({
      password: novaSenha,
    });

    if (error) {
      setErro("Não foi possível atualizar a senha: " + error.message);
      setCarregando(false);
      return;
    }

    setMensagem("Senha atualizada com sucesso!");

    await supabase.auth.signOut();

    setCarregando(false);

    setTimeout(() => {
      router.replace("/login");
    }, 2000);
  }

  if (verificando) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        Verificando link de recuperação...
      </main>
    );
  }

  if (!podeRedefinir) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <h1 className="text-2xl font-bold mb-4">
            Link inválido ou expirado
          </h1>
          <p className="text-gray-600 mb-6">
            Solicite um novo e-mail de recuperação de senha.
          </p>
          <button
            onClick={() => router.push("/login")}
            className="bg-slate-800 text-white p-3 rounded-lg"
          >
            Voltar ao login
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-center text-slate-800 mb-2">
          Nova senha
        </h1>

        <p className="text-gray-500 text-center mb-8">
          Cadastre sua nova senha de acesso.
        </p>

        <form onSubmit={salvarNovaSenha} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-2">
              Nova senha
            </label>
            <input
              type="password"
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              required
              minLength={6}
              className="w-full border rounded-lg p-3"
              placeholder="Digite a nova senha"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Confirmar nova senha
            </label>
            <input
              type="password"
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
              required
              minLength={6}
              className="w-full border rounded-lg p-3"
              placeholder="Digite novamente a senha"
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
            disabled={carregando}
            className="w-full bg-slate-800 text-white p-3 rounded-lg hover:bg-slate-700 disabled:opacity-50"
          >
            {carregando ? "Salvando..." : "Salvar nova senha"}
          </button>
        </form>
      </div>
    </main>
  );
}
