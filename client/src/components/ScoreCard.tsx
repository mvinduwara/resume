import { clampScore, verdictFromScore, verdictCls, barGradient } from "@/lib/utils";
import type { ScreeningResult } from "@/types/screening";

interface ScoreCircleProps {
  score: number;
  size?: number;
}

export function ScoreCircle({ score, size = 120 }: ScoreCircleProps) {
  const r = 46;
  const cx = 60;
  const cy = 60;
  const circumference = 2 * Math.PI * r;
  const clamped = clampScore(score);
  const dashArray = (clamped / 100) * circumference;
  const color = clamped >= 75 ? "#22c55e" : clamped >= 55 ? "#6c6fff" : "#fbbf24";

  return (
    <div className="score-circle" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 120 120">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--border)" strokeWidth={8} />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={8}
          strokeDasharray={`${dashArray} ${circumference}`}
          strokeLinecap="round"
          style={{
            transform: "rotate(-90deg)",
            transformOrigin: "center",
            transition: "stroke-dasharray 1.2s cubic-bezier(0.4,0,0.2,1)",
          }}
        />
      </svg>
      <div className="score-num">
        <div>{clamped}</div>
        <div className="score-pct">%</div>
      </div>
    </div>
  );
}

// ─── Full score header card ───────────────────────────────────────────────────

interface ScoreCardProps {
  result: ScreeningResult;
}

export default function ScoreCard({ result }: ScoreCardProps) {
  const verdict = verdictFromScore(result.overallScore);
  const cats = result.categories;

  return (
    <div className="score-main-card">
      <div className="score-circle-wrap">
        <ScoreCircle score={result.overallScore} />
      </div>

      <div className="score-main-info" style={{ flex: 1 }}>
        <h2>{result.jobTitle} Candidate</h2>

        <div className={`score-verdict ${verdictCls[verdict.level]}`}>
          {verdict.symbol} {verdict.label}
        </div>

        <div className="score-sub-grid">
          {(
            [
              ["Skills",     clampScore(cats.skills)],
              ["Experience", clampScore(cats.experience)],
              ["Education",  clampScore(cats.education)],
            ] as [string, number][]
          ).map(([label, val]) => (
            <div key={label} className="sub-score">
              <div className="sub-score-val">{val}%</div>
              <div className="sub-score-label">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Category breakdown bars ──────────────────────────────────────────────────

interface CategoryBarsProps {
  categories: ScreeningResult["categories"];
}

export function CategoryBars({ categories }: CategoryBarsProps) {
  const rows: [string, number][] = [
    ["Skills Fit",      clampScore(categories.skills)],
    ["Experience Fit",  clampScore(categories.experience)],
    ["Education Fit",   clampScore(categories.education)],
    ["Culture Fit",     clampScore(categories.culture)],
  ];

  return (
    <div className="category-bars">
      {rows.map(([label, val]) => (
        <div key={label} className="cat-bar-row">
          <div className="cat-bar-label">
            <span className="cat-bar-name">{label}</span>
            <span className="cat-bar-val">{val}%</span>
          </div>
          <div className="cat-bar-track">
            <div
              className="cat-bar-fill"
              style={{ width: `${val}%`, background: barGradient(val) }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
