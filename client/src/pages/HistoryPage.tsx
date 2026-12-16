import type { Operation } from "../types/Batch";
import OperationsList from "../components/OperationsList";

interface HistoryPageProps {
  operations: Operation[];
}

function HistoryPage({ operations }: HistoryPageProps) {
  return (
    <div>
      <h2 className="section-title">История операций</h2>
      <OperationsList operations={operations} />
    </div>
  );
}

export default HistoryPage;