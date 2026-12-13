import express from "express";
import Database from "better-sqlite3";
const db = new Database("harvest.db");
db.exec(`
  CREATE TABLE IF NOT EXISTS cells (
    code TEXT PRIMARY KEY,
    capacity_kg REAL NOT NULL
  );

  CREATE TABLE IF NOT EXISTS batches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    culture TEXT NOT NULL,
    variety TEXT NOT NULL,
    weight_kg REAL NOT NULL,
    cell TEXT NOT NULL,
    received_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS operations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    batch_id INTEGER NOT NULL,
    culture TEXT NOT NULL,
    variety TEXT NOT NULL,
    cell TEXT NOT NULL,
    weight_kg REAL NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  );
`);
const { n } = db.prepare("SELECT COUNT(*) AS n FROM cells").get() as { n: number };
if (n === 0) {
  const add = db.prepare("INSERT INTO cells (code, capacity_kg) VALUES (?, ?)");
  add.run("A1", 20000);
  add.run("A2", 20000);
  add.run("B1", 10000);
}
const CULTURES = ["wheat", "potato", "sunflower", "corn"];
interface BatchRow {
  id: number;
  culture: string;
  variety: string;
  weightKg: number;
  cell: string;
}
const insertOperation = db.prepare(
  `INSERT INTO operations (type, batch_id, culture, variety, cell, weight_kg)
   VALUES (?, ?, ?, ?, ?, ?)`
);
const app = express();
app.use(express.json());
app.get("/api/cells", (_req, res) => {
  const rows = db
    .prepare(
      `SELECT c.code, c.capacity_kg AS capacityKg, COALESCE(SUM(b.weight_kg), 0) AS usedKg
       FROM cells c
       LEFT JOIN batches b ON b.cell = c.code
       GROUP BY c.code
       ORDER BY c.code`
    )
    .all();
  res.json(rows);
});
app.get("/api/batches", (_req, res) => {
  const rows = db
    .prepare(
      `SELECT id, culture, variety, weight_kg AS weightKg, cell, received_at AS receivedAt
       FROM batches
       ORDER BY id`
    )
    .all();
  res.json(rows);
});
app.post("/api/batches", (req, res) => {
  const { culture, variety, weightKg, cell } = req.body;
  const weight = Number(weightKg);
  if (
    !CULTURES.includes(culture) ||
    typeof variety !== "string" ||
    variety.trim().length < 2 ||
    !(weight > 0)
  ) {
    return res.status(400).json({ error: "Неверные данные формы" });
  }
  const cellRow = db
    .prepare("SELECT capacity_kg AS capacityKg FROM cells WHERE code = ?")
    .get(cell) as { capacityKg: number } | undefined;
  if (!cellRow) {
    return res.status(404).json({ error: "Ячейка не найдена" });
  }
  const { used } = db
    .prepare("SELECT COALESCE(SUM(weight_kg), 0) AS used FROM batches WHERE cell = ?")
    .get(cell) as { used: number };
  const free = cellRow.capacityKg - used;
  if (weight > free) {
    return res
      .status(400)
      .json({ error: `В ячейке ${cell} не хватает места: свободно ${free} кг` });
  }
  const receive = db.transaction(() => {
    const id = db
      .prepare(
        `INSERT INTO batches (culture, variety, weight_kg, cell, received_at)
         VALUES (?, ?, ?, ?, date('now', 'localtime'))`
      )
      .run(culture, variety.trim(), weight, cell).lastInsertRowid;
    insertOperation.run("receive", id, culture, variety.trim(), cell, weight);
  });
  receive();
  res.status(201).json({ ok: true });
});
app.post("/api/batches/:id/ship", (req, res) => {
  const id = Number(req.params.id);
  const weight = Number(req.body.weightKg);
  const batch = db
    .prepare(
      "SELECT id, culture, variety, weight_kg AS weightKg, cell FROM batches WHERE id = ?"
    )
    .get(id) as BatchRow | undefined;
  if (!batch) {
    return res.status(404).json({ error: "Партия не найдена" });
  }
  if (!(weight > 0)) {
    return res.status(400).json({ error: "Вес должен быть больше 0" });
  }
  if (weight > batch.weightKg) {
    return res.status(400).json({ error: `В партии только ${batch.weightKg} кг` });
  }
  const ship = db.transaction(() => {
    if (weight === batch.weightKg) {
      db.prepare("DELETE FROM batches WHERE id = ?").run(id);
    } else {
      db.prepare("UPDATE batches SET weight_kg = weight_kg - ? WHERE id = ?").run(weight, id);
    }
    insertOperation.run("ship", id, batch.culture, batch.variety, batch.cell, weight);
  });
  ship();
  res.json({ ok: true });
});
app.delete("/api/batches/:id", (req, res) => {
  const id = Number(req.params.id);
  const batch = db
    .prepare(
      "SELECT id, culture, variety, weight_kg AS weightKg, cell FROM batches WHERE id = ?"
    )
    .get(id) as BatchRow | undefined;
  if (!batch) {
    return res.status(404).json({ error: "Партия не найдена" });
  }
  const writeOff = db.transaction(() => {
    db.prepare("DELETE FROM batches WHERE id = ?").run(id);
    insertOperation.run("writeoff", id, batch.culture, batch.variety, batch.cell, batch.weightKg);
  });
  writeOff();
  res.status(204).end();
});
app.get("/api/operations", (_req, res) => {
  const rows = db
    .prepare(
      `SELECT id, type, batch_id AS batchId, culture, variety, cell,
              weight_kg AS weightKg, created_at AS createdAt
       FROM operations
       ORDER BY id DESC
       LIMIT 30`
    )
    .all();
  res.json(rows);
});
app.listen(3001, () => console.log("API: http://localhost:3001"));