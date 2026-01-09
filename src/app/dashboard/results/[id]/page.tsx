import { ResultsClient } from "@/components/results/ResultsClient";

export default function ResultsPage({ params }: { params: { id: string } }) {
  return <ResultsClient id={params.id} />;
}
