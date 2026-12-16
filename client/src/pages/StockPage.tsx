import { useState } from "react";
import type { Batch, BatchCulture, Cell } from "../types/Batch";
import { CULTURE_LABELS } from "../types/Batch";
import CellsPanel from "../components/CellsPanel";
import BatchList from "../components/BatchList";

interface StockPageProps {
  batches: Batch[];
  cells: Cell[];
  onShip: (id: number, weightKg: number) => void;
  onDelete: (id: number) => void;
}

function StockPage({ batches, cells, onShip, onDelete }: StockPageProps) {
  const [cultureFilter, setCultureFilter] = useState<"all" | BatchCulture>("all");
  const [search, setSearch] = useState("");

  const totalKg = batches.reduce((sum, b) => sum + b.weightKg, 0);
  const freeKg = cells.reduce((sum, c) => sum + c.capacityKg - c.usedKg, 0);

  const visibleBatches = batches.filter(
    (b) =>
      (cultureFilter === "all" || b.culture === cultureFilter) &&
      b.variety.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div>
      <p className="summary">
        <span>
          Партий: <strong>{batches.length}</strong>
        </span>
        <span>
          На складе: <strong>{totalKg}</strong> кг
        </span>
        <span>
          Свободно: <strong>{freeKg}</strong> кг
        </span>
      </p>

      <CellsPanel cells={cells} />

      <h2 className="section-title">Партии на складе</h2>

      <div className="filters">
        <select
          value={cultureFilter}
          onChange={(event) =>
            setCultureFilter(event.target.value as "all" | BatchCulture)
          }
        >
          <option value="all">Все культуры</option>
          {(Object.keys(CULTURE_LABELS) as BatchCulture[]).map((c) => (
            <option key={c} value={c}>
              {CULTURE_LABELS[c]}
            </option>
          ))}
        </select>
        <input
          type="search"
          placeholder="Поиск по сорту"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {batches.length > 0 && visibleBatches.length === 0 ? (
        <p className="empty">Ничего не найдено. Измените культуру или текст поиска.</p>
      ) : (
        <BatchList batches={visibleBatches} onShip={onShip} onDelete={onDelete} />
      )}
    </div>
  );
}

export default StockPage;