export type BatchCulture = "wheat" | "potato" | "sunflower" | "corn";

export const CULTURE_LABELS: Record<BatchCulture, string> = {
  wheat: "Пшеница",
  potato: "Картофель",
  sunflower: "Подсолнечник",
  corn: "Кукуруза",
};

export interface Batch {
  id: number;
  culture: BatchCulture;
  variety: string;
  weightKg: number;
  cell: string;
  receivedAt: string;
}

export interface Cell {
  code: string;
  capacityKg: number;
  usedKg: number;
}

export type OperationType = "receive" | "ship" | "writeoff";

export const OPERATION_LABELS: Record<OperationType, string> = {
  receive: "Приёмка",
  ship: "Отгрузка",
  writeoff: "Списание",
};

export interface Operation {
  id: number;
  type: OperationType;
  batchId: number;
  culture: BatchCulture;
  variety: string;
  cell: string;
  weightKg: number;
  createdAt: string;
}