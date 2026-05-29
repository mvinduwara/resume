import { useState, useEffect } from "react";

const STEPS = [
  "Extracting resume content",
  "Parsing job requirements",
  "Running AI analysis",
  "Scoring skills & experience",
  "Generating interview questions",
];

export default function LoadingState() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const iv = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length)), 900);
    return () => clearInterval(iv);
  }, []);

  return (
    <div className="loading-wrap">
      <div className="spinner" />
      <div style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--text)" }}>
        Analyzing resume with Claude AI…
      </div>
      <div className="loading-steps">
        {STEPS.map((s, i) => (
          <div
            key={i}
            className={`loading-step ${i < step ? "done" : i === step ? "active" : ""}`}
          >
            <div className="step-dot" />
            {s}
          </div>
        ))}
      </div>
    </div>
  );
}
