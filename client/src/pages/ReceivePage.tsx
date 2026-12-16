import { useNavigate } from "react-router-dom";
import type { Batch, Cell } from "../types/Batch";
import BatchForm from "../components/BatchForm";
interface ReceivePageProps {
  cells: Cell[];
  onAddBatch: (batch: Batch) => Promise<string | null>;
}
function ReceivePage({ cells, onAddBatch }: ReceivePageProps) {
  const navigate = useNavigate();
  async function handleAdd(batch: Batch): Promise<string | null> {
    const error = await onAddBatch(batch);
    if (!error) navigate("/");
    return error;
  }

  return (
    <div className="receive-page">
      <BatchForm cells={cells} onAddBatch={handleAdd} />
    </div>
  );
}

export default ReceivePage;