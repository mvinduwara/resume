import { verdictFromScore, verdictCls, stripExt } from "@/lib/utils";
import type { BulkScreeningResult } from "@/types/screening";

interface ResultsTableProps {
  results: BulkScreeningResult[];
}

export default function ResultsTable({ results }: ResultsTableProps) {
  const exportAll = () => {
    const blob = new Blob([JSON.stringify(results, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `bulk-screening-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div>
      <div className="export-bar">
        <span className="export-bar-label">
          ✦ {results.filter((r) => r.status === "success").length} candidates ranked
        </span>
        <button className="btn-export btn-export-json" onClick={exportAll}>
          ↓ Export All
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">🏆 Candidate Rankings</div>
        </div>
        <div className="card-body">
          <div className="bulk-list">
            {results.map((r, i) => {
              if (r.status === "error") {
                return (
                  <div key={i} className="bulk-item" style={{ opacity: 0.5 }}>
                    <div className="bulk-rank">—</div>
                    <div className="bulk-name">{stripExt(r.result.fileName)}</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--red)", marginLeft: "auto" }}>
                      {r.error ?? "Processing failed"}
                    </div>
                  </div>
                );
              }

              const verdict = verdictFromScore(r.result.overallScore);
              const rankCls = i === 0 ? "rank-1" : i === 1 ? "rank-2" : i === 2 ? "rank-3" : "";

              return (
                <div key={i} className="bulk-item">
                  <div className={`bulk-rank ${rankCls}`}>#{r.rank}</div>
                  <div className="bulk-name">{stripExt(r.result.fileName)}</div>
                  <div className="bulk-score-bar">
                    <div
                      className="bulk-score-fill"
                      style={{ width: `${r.result.overallScore}%` }}
                    />
                  </div>
                  <span className="bulk-score-pct">{r.result.overallScore}%</span>
                  <span className={`bulk-verdict ${verdictCls[verdict.level]}`}>
                    {verdict.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
