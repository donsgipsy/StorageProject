import type { Batch } from "../types/Batch";
import { CULTURE_LABELS } from "../types/Batch";

interface BatchListProps {
  batches: Batch[];
  onShip: (id: number, weightKg: number) => void;
  onDelete: (id: number) => void;
}

function BatchList({ batches, onShip, onDelete }: BatchListProps) {
  if (batches.length === 0) {
    return (
      <p className="empty">
        Партий пока нет. Примите первую партию через форму слева.
      </p>
    );
  }

  function handleShip(batch: Batch) {
    const input = window.prompt(
      `Сколько кг отгрузить? В партии ${batch.weightKg} кг`
    );
    if (input === null) return;

    const weight = Number(input.replace(",", "."));
    if (Number.isNaN(weight) || weight <= 0) {
      window.alert("Введите число больше 0");
      return;
    }
    onShip(batch.id, weight);
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>№</th>
            <th>Культура</th>
            <th>Сорт</th>
            <th className="num">Вес, кг</th>
            <th>Ячейка</th>
            <th>Дата приёмки</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {batches.map((batch) => (
            <tr key={batch.id}>
              <td>{batch.id}</td>
              <td>
                <span className={`culture culture--${batch.culture}`}>
                  {CULTURE_LABELS[batch.culture]}
                </span>
              </td>
              <td>{batch.variety}</td>
              <td className="num">{batch.weightKg}</td>
              <td>
                <span className="cell-tag">{batch.cell}</span>
              </td>
              <td>{batch.receivedAt}</td>
              <td>
                <div className="actions">
                  <button className="btn-ship" onClick={() => handleShip(batch)}>
                    Отгрузить
                  </button>
                  <button className="btn-danger" onClick={() => onDelete(batch.id)}>
                    Списать
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default BatchList;