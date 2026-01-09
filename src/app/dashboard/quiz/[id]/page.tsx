import { QuizClient } from "@/components/quiz/QuizClient";

export default function QuizPage({ params }: { params: { id:string } }) {
    return <QuizClient id={params.id} />;
}
