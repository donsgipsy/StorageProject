import type { Cell } from "../types/Batch";

interface CellsPanelProps {
  cells: Cell[];
}

function CellsPanel({ cells }: CellsPanelProps) {
  return (
    <section className="cells">
      <h2 className="section-title">Ячейки</h2>
      <div className="cells-grid">
        {cells.map((cell) => {
          const percent = Math.min(
            100,
            Math.round((cell.usedKg / cell.capacityKg) * 100)
          );
          return (
            <div key={cell.code} className="cell-card">
              <div className="cell-card-head">
                <span className="cell-tag">{cell.code}</span>
                <span>{percent}%</span>
              </div>
              <div className="bar">
                <div
                  className={percent >= 90 ? "bar-fill bar-fill--full" : "bar-fill"}
                  style={{ width: `${percent}%` }}
                />
              </div>
              <p className="cell-card-text">
                {cell.usedKg} из {cell.capacityKg} кг
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default CellsPanel;