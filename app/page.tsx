 
"use client";

import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import CardDashboard from "./components/CardDashboard";
import { createClient } from "./lib/supabase/client";

const supabase = createClient();

export default function Home() {
  const [totalVeiculos, setTotalVeiculos] = useState(0);
  const [aguardandoAprovacao, setAguardandoAprovacao] = useState(0);
  const [emProducao, setEmProducao] = useState(0);
  const [emPintura, setEmPintura] = useState(0);
  const [aguardandoPecas, setAguardandoPecas] = useState(0);
  const [veiculosEntregues, setVeiculosEntregues] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregarDashboard() {
      const { data, error } = await supabase
        .from("veiculos")
        .select("status");

      if (error) {
        setErro("Erro ao carregar os dados: " + error.message);
        setCarregando(false);
        return;
      }

      const listaVeiculos = data ?? [];

      setTotalVeiculos(
        listaVeiculos.filter(
          (veiculo) => veiculo.status !== "Veículo Faturado"
        ).length
      );

      setAguardandoAprovacao(
        listaVeiculos.filter(
          (veiculo) => veiculo.status === "Aguardando Aprovação"
        ).length
      );

      setEmPintura(
        listaVeiculos.filter(
          (veiculo) => veiculo.status === "Pintura"
        ).length
      );

      setAguardandoPecas(
        listaVeiculos.filter(
          (veiculo) => veiculo.status === "Aguardando Peças"
        ).length
      );

      setVeiculosEntregues(
        listaVeiculos.filter(
          (veiculo) => veiculo.status === "Veículo Faturado"
        ).length
      );

      const etapasProducao = [
        "Desmontagem",
        "Levantamento das Peças",
        "Aguardando Peças",
        "Funilaria",
        "Preparação",
        "Pintura",
        "Polimento",
        "Montagem",
        "Lavagem",
        "Check-list Final",
        "Entrega",
      ];

      setEmProducao(
        listaVeiculos.filter(
          (veiculo) => etapasProducao.includes(veiculo.status ?? "")
        ).length
      );

      setCarregando(false);
    }

    carregarDashboard();
  }, []);

  return (
    <div className="min-h-screen flex">
      <Sidebar />

      <main className="flex-1 p-8 bg-gray-100">
        <h2 className="text-3xl font-bold mb-6">Dashboard</h2>

        {carregando && (
          <p className="mb-4 text-gray-600">
            Carregando informações...
          </p>
        )}

        {erro && (
          <p className="mb-4 bg-red-100 text-red-700 p-4 rounded-lg">
            {erro}
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <CardDashboard
            titulo="Veículos no Pátio"
            quantidade={totalVeiculos}
          />

          <CardDashboard
            titulo="Aguardando Aprovação"
            quantidade={aguardandoAprovacao}
          />

          <CardDashboard
            titulo="Veículos em Produção"
            quantidade={emProducao}
          />

          <CardDashboard
            titulo="Em Pintura"
            quantidade={emPintura}
          />

          <CardDashboard
            titulo="Aguardando Peças"
            quantidade={aguardandoPecas}
          />

          <CardDashboard
            titulo="Veículos Entregues"
            quantidade={veiculosEntregues}
          />
        </div>
      </main>
    </div>
  );
}
