import { AnalysisClient } from "@/components/analysis/AnalysisClient";

export default function AnalysisPage({ params }: { params: { id: string } }) {
  return <AnalysisClient id={params.id} />;
}
