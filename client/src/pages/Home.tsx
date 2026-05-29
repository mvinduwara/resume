import type { Page } from "@/types/screening";

interface HomePageProps {
  onNavigate: (page: Page) => void;
}

const FEATURES = [
  "Skills Match", "Years of Experience", "Education Fit", "Culture Alignment",
  "Career Trajectory", "Keyword Coverage", "Leadership Signals", "Technical Depth",
  "Interview Questions", "Gap Analysis", "Bonus Qualifications", "Seniority Level",
];

const STATS: [string, string][] = [
  ["10s",  "Avg. screening time"],
  ["92%",  "Accuracy rate"],
  ["15+",  "Scoring dimensions"],
  ["∞",    "Resumes supported"],
];

export default function HomePage({ onNavigate }: HomePageProps) {
  return (
    <div>
      {/* Hero */}
      <div className="hero">
        <div className="hero-badge">
          <div className="pulse" />
          Powered by Claude AI
        </div>
        <h1>Screen resumes with superintelligence</h1>
        <p className="hero-sub">
          Upload any resume, define your requirements, and get deep AI-powered analysis
          covering skills, experience, culture fit, and tailored interview questions
          in under 10 seconds.
        </p>
        <div className="hero-cta">
          <button
            className="btn-hero btn-hero-primary"
            onClick={() => onNavigate("screen")}
          >
            Screen a Resume →
          </button>
          <button
            className="btn-hero btn-hero-secondary"
            onClick={() => onNavigate("bulk-screen")}
          >
            Bulk Screen
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-row">
        {STATS.map(([num, label]) => (
          <div key={label} className="stat-item">
            <span className="stat-num">{num}</span>
            <span className="stat-label">{label}</span>
          </div>
        ))}
      </div>

      {/* Feature pills */}
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <p className="section-title">What it analyzes</p>
        <div className="feature-pills">
          {FEATURES.map((f) => (
            <div key={f} className="feature-pill">
              <span>◈</span> {f}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
