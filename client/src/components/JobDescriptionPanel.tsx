interface JobDescriptionPanelProps {
  value: string;
  onChange: (v: string) => void;
}

export default function JobDescriptionPanel({ value, onChange }: JobDescriptionPanelProps) {
  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <div className="card-icon" style={{ background: "var(--teal-bg)" }}>📋</div>
          Job Description
        </div>
        <span style={{ fontSize: "0.75rem", color: "var(--text3)" }}>
          {value.length} chars
        </span>
      </div>
      <div className="card-body">
        <textarea
          className="jd-textarea"
          placeholder={
            "Paste the full job description here…\n\n" +
            "Include required skills, experience level, responsibilities, " +
            "and any other criteria you want the AI to evaluate against."
          }
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  );
}
