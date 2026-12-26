 
type CheckboxGroupProps = {
  titulo: string;
  itens: string[];
  selecionados?: string[];
  onChange?: (selecionados: string[]) => void;
};

export default function CheckboxGroup({
  titulo,
  itens,
  selecionados = [],
  onChange,
}: CheckboxGroupProps) {
  function alternarItem(item: string) {
    const novosSelecionados = selecionados.includes(item)
      ? selecionados.filter((selecionado) => selecionado !== item)
      : [...selecionados, item];

    onChange?.(novosSelecionados);
  }

  return (
    <div className="bg-white rounded-lg shadow p-6 mb-8">
      <h2 className="text-xl font-bold mb-6">
        {titulo}
      </h2>

      <div className="grid grid-cols-2 gap-4">
        {itens.map((item) => (
          <label
            key={item}
            className="flex items-center gap-2"
          >
            <input
              type="checkbox"
              checked={selecionados.includes(item)}
              onChange={() => alternarItem(item)}
            />

            {item}
          </label>
        ))}
      </div>
    </div>
  );
}
