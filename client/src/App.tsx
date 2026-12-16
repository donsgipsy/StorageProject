import { useEffect, useState } from "react";
import { NavLink, Route, Routes } from "react-router-dom";
import type { Batch, Cell, Operation } from "./types/Batch";
import StockPage from "./pages/StockPage";
import ReceivePage from "./pages/ReceivePage";
import HistoryPage from "./pages/HistoryPage";
import "./App.css";
const JSON_HEADERS = { "Content-Type": "application/json" };
async function request(url: string, init?: RequestInit): Promise<string | null> {
  const res = await fetch(url, init);
  if (res.ok) return null;
  const data = await res.json().catch(() => null);
  return data?.error ?? "Ошибка запроса";
}
function navClass({ isActive }: { isActive: boolean }) {
  return isActive ? "nav-link nav-link--active" : "nav-link";
}
function App() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [cells, setCells] = useState<Cell[]>([]);
  const [operations, setOperations] = useState<Operation[]>([]);
  async function loadAll() {
    const [b, c, o] = await Promise.all([
      fetch("/api/batches").then((r) => r.json()),
      fetch("/api/cells").then((r) => r.json()),
      fetch("/api/operations").then((r) => r.json()),
    ]);
    setBatches(b);
    setCells(c);
    setOperations(o);
  }
  useEffect(() => {
    loadAll();
  }, []);
  async function addBatch(batch: Batch): Promise<string | null> {
    const error = await request("/api/batches", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify({
        culture: batch.culture,
        variety: batch.variety,
        weightKg: batch.weightKg,
        cell: batch.cell,
      }),
    });
    if (!error) await loadAll();
    return error;
  }
  async function shipBatch(id: number, weightKg: number) {
    const error = await request(`/api/batches/${id}/ship`, {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify({ weightKg }),
    });
    if (error) window.alert(error);
    else await loadAll();
  }
  async function deleteBatch(id: number) {
    const error = await request(`/api/batches/${id}`, { method: "DELETE" });
    if (error) window.alert(error);
    else await loadAll();
  }
  return (
    <div className="app">
      <header className="app-header">
        <h1>Учёт хранения урожая</h1>
        <nav className="nav">
          <NavLink to="/" end className={navClass}>
            Склад
          </NavLink>
          <NavLink to="/receive" className={navClass}>
            Приёмка
          </NavLink>
          <NavLink to="/history" className={navClass}>
            История
          </NavLink>
        </nav>
      </header>
      <Routes>
        <Route
          path="/"
          element={
            <StockPage
              batches={batches}
              cells={cells}
              onShip={shipBatch}
              onDelete={deleteBatch}
            />
          }
        />
        <Route
          path="/receive"
          element={<ReceivePage cells={cells} onAddBatch={addBatch} />}
        />
        <Route path="/history" element={<HistoryPage operations={operations} />} />
      </Routes>
    </div>
  );
}
export default App;