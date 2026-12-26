 
"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "../lib/supabase/client";
import Sidebar from "../components/Sidebar";
import InputField from "../components/InputField";
import SelectField from "../components/SelectField";
import CheckboxGroup from "../components/CheckboxGroup";
import StatusFlow from "../components/StatusFlow";

const supabase = createClient();

type Veiculo = {
  id: number;
  cliente: string;
  telefone: string;
  seguradora: string;
  numeroOs: string;
  placa: string;
  marca: string;
  modelo: string;
  cor: string;
  ano: string;
  km: string;
  tipoAtendimento: string;
  prioridade: string;
  status: string;
  consultor: string;
  valorOrcamento: string;
  nomeOrcamentoPdf: string;
  dataEntrada: string;
  previsaoEntrega: string;
  checklistEntrada: string[];
};

const etapas = [
  "Aguardando Aprovação",
  "Aprovado",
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
  "Veículo Faturado",
];

const checklistItens = [
  "Chave Principal",
  "Chave Reserva",
  "Documento",
  "Manual",
  "Estepe",
  "Macaco",
  "Chave de Roda",
  "Triângulo",
  "Rádio",
  "Multimídia",
  "Tapetes",
  "Calotas",
];

function novoVeiculo(): Omit<Veiculo, "id"> {
  return {
    cliente: "",
    telefone: "",
    seguradora: "",
    numeroOs: "",
    placa: "",
    marca: "",
    modelo: "",
    cor: "",
    ano: "",
    km: "",
    tipoAtendimento: "",
    prioridade: "Normal",
    status: "Aguardando Aprovação",
    consultor: "",
    valorOrcamento: "",
    nomeOrcamentoPdf: "",
    dataEntrada: "",
    previsaoEntrega: "",
    checklistEntrada: [],
  };
}

function mapearVeiculo(row: any): Veiculo {
  return {
    id: Number(row.id),
    cliente: row.cliente ?? "",
    telefone: row.telefone ?? "",
    seguradora: row.seguradora ?? "",
    numeroOs: row.numero_os ?? "",
    placa: row.placa ?? "",
    marca: row.marca ?? "",
    modelo: row.modelo ?? "",
    cor: row.cor ?? "",
    ano: row.ano ?? "",
    km: row.km ?? "",
    tipoAtendimento: row.tipo_atendimento ?? "",
    prioridade: row.prioridade ?? "Normal",
    status: row.status ?? "Aguardando Aprovação",
    consultor: row.consultor ?? "",
    valorOrcamento:
      row.valor_orcamento == null ? "" : String(row.valor_orcamento),
    nomeOrcamentoPdf: row.nome_orcamento_pdf ?? "",
    dataEntrada: row.data_entrada ?? "",
    previsaoEntrega: row.previsao_entrega ?? "",
    checklistEntrada: Array.isArray(row.checklist_entrada)
      ? row.checklist_entrada
      : [],
  };
}

export default function CadastroVeiculos() {
  const [veiculo, setVeiculo] = useState(novoVeiculo());
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [veiculoSelecionado, setVeiculoSelecionado] =
    useState<Veiculo | null>(null);

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  const carregarVeiculos = useCallback(async () => {
    setCarregando(true);
    setErro("");

    const { data, error } = await supabase
      .from("veiculos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setErro("Erro ao carregar veículos: " + error.message);
    } else {
      setVeiculos((data ?? []).map(mapearVeiculo));
    }

    setCarregando(false);
  }, []);

  useEffect(() => {
    carregarVeiculos();
  }, [carregarVeiculos]);

  function atualizarCampo(campo: keyof Omit<Veiculo, "id">, valor: any) {
    setVeiculo((atual) => ({
      ...atual,
      [campo]: valor,
    }));
  }

  async function salvarVeiculo() {
    setErro("");
    setMensagem("");

    if (!veiculo.cliente.trim() || !veiculo.placa.trim()) {
      setErro("Preencha pelo menos o nome do cliente e a placa do veículo.");
      return;
    }

    setSalvando(true);

    try {
      const { data: oficinaId, error: oficinaError } =
        await supabase.rpc("get_my_oficina_id");

      if (oficinaError) throw oficinaError;

      if (!oficinaId) {
        throw new Error("Não foi possível identificar a oficina do usuário.");
      }

      const valor = veiculo.valorOrcamento.trim()
        ? Number(veiculo.valorOrcamento.trim().replace(",", "."))
        : null;

      if (valor !== null && !Number.isFinite(valor)) {
        throw new Error("Informe um valor de orçamento válido.");
      }

      const dados = {
        cliente: veiculo.cliente.trim(),
        telefone: veiculo.telefone,
        seguradora: veiculo.seguradora,
        numero_os: veiculo.numeroOs,
        placa: veiculo.placa.trim().toUpperCase(),
        marca: veiculo.marca,
        modelo: veiculo.modelo,
        cor: veiculo.cor,
        ano: veiculo.ano,
        km: veiculo.km,
        tipo_atendimento: veiculo.tipoAtendimento,
        prioridade: veiculo.prioridade,
        status: veiculo.status,
        consultor: veiculo.consultor,
        valor_orcamento: valor,
        nome_orcamento_pdf: veiculo.nomeOrcamentoPdf,
        data_entrada: veiculo.dataEntrada || null,
        previsao_entrega: veiculo.previsaoEntrega || null,
        checklist_entrada: veiculo.checklistEntrada,
        oficina_id: oficinaId,
      };

      const { data, error } = await supabase
        .from("veiculos")
        .insert(dados)
        .select("*")
        .single();

      if (error) throw error;

      const veiculoSalvo = mapearVeiculo(data);

      setVeiculos((atual) => [veiculoSalvo, ...atual]);
      setVeiculo(novoVeiculo());
      setMensagem("Veículo cadastrado com sucesso!");
    } catch (error: any) {
      setErro(error.message || "Não foi possível salvar o veículo.");
    } finally {
      setSalvando(false);
    }
  }

  async function avancarEtapa() {
    if (!veiculoSelecionado) return;

    setErro("");
    setMensagem("");

    const indiceAtual = etapas.indexOf(veiculoSelecionado.status);

    if (indiceAtual === -1 || indiceAtual >= etapas.length - 1) {
      setMensagem("Este veículo já está na última etapa.");
      return;
    }

    const proximaEtapa = etapas[indiceAtual + 1];

    const { data, error } = await supabase
      .from("veiculos")
      .update({ status: proximaEtapa })
      .eq("id", veiculoSelecionado.id)
      .select("*")
      .single();

    if (error) {
      setErro("Erro ao avançar etapa: " + error.message);
      return;
    }

    const atualizado = mapearVeiculo(data);

    setVeiculos((atual) =>
      atual.map((item) =>
        item.id === atualizado.id ? atualizado : item
      )
    );

    setVeiculoSelecionado(atualizado);
    setMensagem("Etapa atualizada com sucesso!");
  }

  return (
    <div className="min-h-screen flex">
      <Sidebar />

      <main
        className="flex-1 min-h-screen p-8 bg-cover bg-center bg-fixed"
        style={{ backgroundImage: "url('/fundo_funilariaApp.png')" }}
      >
        <h1 className="text-3xl font-bold mb-8">
          Cadastro de Veículos
        </h1>

        {erro && (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
            {erro}
          </div>
        )}

        {mensagem && (
          <div className="bg-green-100 text-green-700 p-4 rounded-lg mb-6">
            {mensagem}
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-bold mb-6">Dados do Cliente</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InputField
              label="Nome do Cliente"
              value={veiculo.cliente}
              onChange={(e) => atualizarCampo("cliente", e.target.value)}
            />

            <InputField
              label="Telefone"
              value={veiculo.telefone}
              onChange={(e) => atualizarCampo("telefone", e.target.value)}
            />

            <InputField
              label="Seguradora"
              value={veiculo.seguradora}
              onChange={(e) => atualizarCampo("seguradora", e.target.value)}
            />

            <InputField
              label="Número da OS"
              value={veiculo.numeroOs}
              onChange={(e) => atualizarCampo("numeroOs", e.target.value)}
            />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-bold mb-6">Tipo de Atendimento</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SelectField
              label="Tipo de Atendimento"
              options={["Seguradora", "Particular", "Loja / Semi-Novo"]}
              value={veiculo.tipoAtendimento}
              onChange={(e) =>
                atualizarCampo("tipoAtendimento", e.target.value)
              }
            />

            <SelectField
              label="Prioridade"
              options={["Normal", "Urgente", "Super Urgente"]}
              value={veiculo.prioridade}
              onChange={(e) => atualizarCampo("prioridade", e.target.value)}
            />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-bold mb-6">Dados do Veículo</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InputField
              label="Placa"
              value={veiculo.placa}
              onChange={(e) => atualizarCampo("placa", e.target.value)}
            />

            <InputField
              label="Marca"
              value={veiculo.marca}
              onChange={(e) => atualizarCampo("marca", e.target.value)}
            />

            <InputField
              label="Modelo"
              value={veiculo.modelo}
              onChange={(e) => atualizarCampo("modelo", e.target.value)}
            />

            <InputField
              label="Cor"
              value={veiculo.cor}
              onChange={(e) => atualizarCampo("cor", e.target.value)}
            />

            <InputField
              label="Ano"
              value={veiculo.ano}
              onChange={(e) => atualizarCampo("ano", e.target.value)}
            />

            <InputField
              label="Quilometragem"
              value={veiculo.km}
              onChange={(e) => atualizarCampo("km", e.target.value)}
            />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-bold mb-6">
            Informações da Oficina
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SelectField
              label="Status"
              options={etapas}
              value={veiculo.status}
              onChange={(e) => atualizarCampo("status", e.target.value)}
            />

            <InputField
              label="Consultor"
              value={veiculo.consultor}
              onChange={(e) => atualizarCampo("consultor", e.target.value)}
            />

            <InputField
              label="Valor do Orçamento"
              value={veiculo.valorOrcamento}
              onChange={(e) =>
                atualizarCampo("valorOrcamento", e.target.value)
              }
            />

            <InputField
              label="Data de Entrada"
              type="date"
              value={veiculo.dataEntrada}
              onChange={(e) => atualizarCampo("dataEntrada", e.target.value)}
            />

            <InputField
              label="Previsão de Entrega"
              type="date"
              value={veiculo.previsaoEntrega}
              onChange={(e) =>
                atualizarCampo("previsaoEntrega", e.target.value)
              }
            />

            <div>
              <label className="block text-sm font-medium mb-2">
                Orçamento em PDF
              </label>
              <input
                type="file"
                accept=".pdf"
                className="w-full border rounded-md p-2"
                onChange={(e) =>
                  atualizarCampo(
                    "nomeOrcamentoPdf",
                    e.target.files?.[0]?.name ?? ""
                  )
                }
              />
              {veiculo.nomeOrcamentoPdf && (
                <p className="text-sm text-gray-600 mt-2">
                  Arquivo selecionado: {veiculo.nomeOrcamentoPdf}
                </p>
              )}
            </div>
          </div>
        </div>

        <StatusFlow etapaAtual={veiculoSelecionado?.status ?? veiculo.status} />

        <CheckboxGroup
          titulo="Checklist de Entrada"
          itens={checklistItens}
          selecionados={veiculo.checklistEntrada}
          onChange={(itens) => atualizarCampo("checklistEntrada", itens)}
        />

        <div className="mb-10">
          <button
            onClick={salvarVeiculo}
            disabled={salvando}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 px-8 rounded-lg"
          >
            {salvando ? "Salvando..." : "Salvar Veículo"}
          </button>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-bold mb-6">
            Veículos Cadastrados
          </h2>

          {carregando ? (
            <p>Carregando veículos...</p>
          ) : veiculos.length === 0 ? (
            <p className="text-gray-600">
              Nenhum veículo cadastrado até o momento.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b">
                    <th className="p-3">Placa</th>
                    <th className="p-3">Cliente</th>
                    <th className="p-3">Marca / Modelo</th>
                    <th className="p-3">Cor</th>
                    <th className="p-3">Ano</th>
                    <th className="p-3">KM</th>
                    <th className="p-3">Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {veiculos.map((item) => (
                    <tr key={item.id} className="border-b">
                      <td className="p-3">{item.placa}</td>
                      <td className="p-3">{item.cliente}</td>
                      <td className="p-3">
                        {item.marca} {item.modelo}
                      </td>
                      <td className="p-3">{item.cor}</td>
                      <td className="p-3">{item.ano}</td>
                      <td className="p-3">{item.km}</td>
                      <td className="p-3">
                        <button
                          onClick={() => {
                            setVeiculoSelecionado(item);
                            setMensagem("");
                            setErro("");
                          }}
                          className="bg-slate-700 hover:bg-slate-800 text-white px-4 py-2 rounded"
                        >
                          Ver
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {veiculoSelecionado && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-bold mb-6">
              Detalhes do Veículo
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <p><strong>Cliente:</strong> {veiculoSelecionado.cliente}</p>
              <p><strong>Telefone:</strong> {veiculoSelecionado.telefone}</p>
              <p><strong>Seguradora:</strong> {veiculoSelecionado.seguradora}</p>
              <p><strong>Número da OS:</strong> {veiculoSelecionado.numeroOs}</p>
              <p><strong>Placa:</strong> {veiculoSelecionado.placa}</p>
              <p><strong>Marca:</strong> {veiculoSelecionado.marca}</p>
              <p><strong>Modelo:</strong> {veiculoSelecionado.modelo}</p>
              <p><strong>Cor:</strong> {veiculoSelecionado.cor}</p>
              <p><strong>Ano:</strong> {veiculoSelecionado.ano}</p>
              <p><strong>KM:</strong> {veiculoSelecionado.km}</p>
              <p><strong>Atendimento:</strong> {veiculoSelecionado.tipoAtendimento}</p>
              <p><strong>Prioridade:</strong> {veiculoSelecionado.prioridade}</p>
              <p><strong>Status:</strong> {veiculoSelecionado.status}</p>
              <p><strong>Consultor:</strong> {veiculoSelecionado.consultor}</p>
              <p><strong>Orçamento:</strong> {veiculoSelecionado.valorOrcamento}</p>
              <p><strong>Data de Entrada:</strong> {veiculoSelecionado.dataEntrada}</p>
              <p><strong>Previsão de Entrega:</strong> {veiculoSelecionado.previsaoEntrega}</p>
              <p><strong>PDF:</strong> {veiculoSelecionado.nomeOrcamentoPdf}</p>
            </div>

            <div className="mt-6">
              <p className="font-bold mb-2">Checklist de Entrada:</p>
              {veiculoSelecionado.checklistEntrada.length > 0
                ? veiculoSelecionado.checklistEntrada.join(", ")
                : "Nenhum item marcado."}
            </div>

            <button
              onClick={avancarEtapa}
              className="mt-6 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg"
            >
              Avançar Etapa
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
