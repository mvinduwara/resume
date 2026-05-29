import { useState } from "react";
import ScoreCard, { CategoryBars } from "@/components/ScoreCard";
import SkillsChart from "@/components/SkillsChart";
import InterviewQuestions from "@/components/InterviewQuestions";
import type { ScreeningResult } from "@/types/screening";

type Tab = "overview" | "skills" | "insights" | "questions";

interface ResultsViewProps {
  result: ScreeningResult;
}

export default function ResultsView({ result }: ResultsViewProps) {
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(result, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `screening-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div>
      {/* Export bar */}
      <div className="export-bar">
        <span className="export-bar-label">
          ✦ Screening complete · {result.fileName}
        </span>
        <button className="btn-export btn-export-json" onClick={exportJson}>
          ↓ Export JSON
        </button>
      </div>

      {/* Score header */}
      <ScoreCard result={result} />

      {/* Tabs */}
      <div className="tab-bar">
        {(["overview", "skills", "insights", "questions"] as Tab[]).map((t) => (
          <button
            key={t}
            className={`tab ${activeTab === t ? "active" : ""}`}
            onClick={() => setActiveTab(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === "overview" && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <div className="card-icon" style={{ background: "var(--accent-bg)" }}>
                📊
              </div>
              Category Breakdown
            </div>
          </div>
          <div className="card-body">
            <CategoryBars categories={result.categories} />
          </div>
        </div>
      )}

      {/* Skills */}
      {activeTab === "skills" && <SkillsChart skills={result.skills} />}

      {/* Insights */}
      {activeTab === "insights" && (
        <div className="insights-grid">
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <div className="card-icon" style={{ background: "var(--green-bg)" }}>
                  ✦
                </div>
                Strengths
              </div>
            </div>
            <div className="card-body">
              <div className="insight-list">
                {result.strengths.map((s, i) => (
                  <div key={i} className="insight-item">
                    <span className="insight-icon">✓</span>
                    {s}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <div className="card-icon" style={{ background: "var(--red-bg)" }}>
                  △
                </div>
                Gaps
              </div>
            </div>
            <div className="card-body">
              <div className="insight-list">
                {result.gaps.length > 0 ? (
                  result.gaps.map((g, i) => (
                    <div key={i} className="insight-item">
                      <span className="insight-icon">△</span>
                      {g}
                    </div>
                  ))
                ) : (
                  <div style={{ color: "var(--text3)", fontSize: "0.82rem" }}>
                    No significant gaps identified.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Questions */}
      {activeTab === "questions" && (
        <InterviewQuestions questions={result.questions} />
      )}
    </div>
  );
}
