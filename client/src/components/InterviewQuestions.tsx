import type { InterviewQuestion } from "@/types/screening";

interface InterviewQuestionsProps {
  questions: InterviewQuestion[];
}

export default function InterviewQuestions({ questions }: InterviewQuestionsProps) {
  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <div className="card-icon" style={{ background: "var(--teal-bg)" }}>💬</div>
          AI-Generated Interview Questions
        </div>
      </div>
      <div className="card-body">
        <div className="questions-list">
          {questions.map((q, i) => (
            <div key={i} className="question-item">
              <div className="question-category">{q.category}</div>
              <div className="question-text">{q.text}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
