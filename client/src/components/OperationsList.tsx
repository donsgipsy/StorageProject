import type { Operation } from "../types/Batch";
import { CULTURE_LABELS, OPERATION_LABELS } from "../types/Batch";

interface OperationsListProps {
  operations: Operation[];
}

function OperationsList({ operations }: OperationsListProps) {
  if (operations.length === 0) {
    return (
      <p className="empty">
        Операций пока нет. Здесь появятся приёмки, отгрузки и списания.
      </p>
    );
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Дата и время</th>
            <th>Операция</th>
            <th>Партия</th>
            <th className="num">Вес, кг</th>
            <th>Ячейка</th>
          </tr>
        </thead>
        <tbody>
          {operations.map((op) => (
            <tr key={op.id}>
              <td>{op.createdAt.slice(0, 16)}</td>
              <td>
                <span className={`op op--${op.type}`}>
                  {OPERATION_LABELS[op.type]}
                </span>
              </td>
              <td>
                №{op.batchId}, {CULTURE_LABELS[op.culture]}, {op.variety}
              </td>
              <td className="num">{op.weightKg}</td>
              <td>
                <span className="cell-tag">{op.cell}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default OperationsList;