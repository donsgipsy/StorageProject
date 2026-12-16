import { useState, type FormEvent } from "react";
import type { Batch, BatchCulture, Cell } from "../types/Batch";
import { CULTURE_LABELS } from "../types/Batch";
interface BatchFormProps {
  cells: Cell[];
  onAddBatch: (batch: Batch) => Promise<string | null>;
}
const CULTURES: BatchCulture[] = ["wheat", "potato", "sunflower", "corn"];
function BatchForm({ cells, onAddBatch }: BatchFormProps) {
  const [culture, setCulture] = useState<BatchCulture>("wheat");
  const [variety, setVariety] = useState("");
  const [weight, setWeight] = useState("");
  const [cell, setCell] = useState("");
  const [error, setError] = useState("");
  const weightNumber = Number(weight);
  const isValid =
    variety.trim().length >= 2 &&
    weight !== "" &&
    weightNumber > 0 &&
    cell !== "";
  function resetForm() {
    setCulture("wheat");
    setVariety("");
    setWeight("");
    setCell("");
  }
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (variety.trim().length < 2) {
      setError("Сорт должен содержать не менее 2 символов");
      return;
    }
    if (weight === "" || Number.isNaN(weightNumber) || weightNumber <= 0) {
      setError("Вес должен быть числом больше 0");
      return;
    }
    if (cell === "") {
      setError("Выберите ячейку");
      return;
    }
    const serverError = await onAddBatch({
      id: Date.now(),
      culture,
      variety: variety.trim(),
      weightKg: weightNumber,
      cell,
      receivedAt: new Date().toISOString().slice(0, 10),
    });
    if (serverError) {
      setError(serverError);
      return;
    }
    resetForm();
    setError("");
  }
  return (
    <form onSubmit={handleSubmit} className="batch-form">
      <h2>Приёмка партии</h2>
      <label>
        Культура
        <select
          value={culture}
          onChange={(event) => setCulture(event.target.value as BatchCulture)}
        >
          {CULTURES.map((c) => (
            <option key={c} value={c}>
              {CULTURE_LABELS[c]}
            </option>
          ))}
        </select>
      </label>
      <label>
        Сорт
        <input
          type="text"
          maxLength={50}
          value={variety}
          onChange={(event) => setVariety(event.target.value)}
        />
        <small>Символов: {variety.length} / 50</small>
      </label>
      <label>
        Вес, кг
        <input
          type="number"
          value={weight}
          onChange={(event) => setWeight(event.target.value)}
        />
      </label>
      <label>
        Ячейка
        <select value={cell} onChange={(event) => setCell(event.target.value)}>
          <option value="">Выберите ячейку</option>
          {cells.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code}, свободно {c.capacityKg - c.usedKg} кг
            </option>
          ))}
        </select>
      </label>
      {error && <p className="error">{error}</p>}
      <div className="form-actions">
        <button type="submit" className="btn-primary" disabled={!isValid}>
          Принять партию
        </button>
        <button type="button" className="btn-secondary" onClick={resetForm}>
          Очистить форму
        </button>
      </div>
    </form>
  );
}
export default BatchForm;