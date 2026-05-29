import type { SkillsBreakdown } from "@/types/screening";

interface SkillGroupProps {
  title: string;
  skills: string[];
  pillClass: string;
  emptyMsg?: string;
}

function SkillGroup({ title, skills, pillClass, emptyMsg = "None identified" }: SkillGroupProps) {
  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">{title}</div>
      </div>
      <div className="card-body">
        <div className="skills-list">
          {skills.length > 0 ? (
            skills.map((s) => (
              <div key={s} className={`skill-pill ${pillClass}`}>
                <div className="skill-dot" />
                {s}
              </div>
            ))
          ) : (
            <div style={{ color: "var(--text3)", fontSize: "0.82rem" }}>{emptyMsg}</div>
          )}
        </div>
      </div>
    </div>
  );
}

interface SkillsChartProps {
  skills: SkillsBreakdown;
}

export default function SkillsChart({ skills }: SkillsChartProps) {
  return (
    <div className="skills-container">
      <SkillGroup
        title="✓ Matched Skills"
        skills={skills.matched}
        pillClass="skill-matched"
        emptyMsg="No matches found"
      />
      <SkillGroup
        title="✗ Missing Skills"
        skills={skills.missing}
        pillClass="skill-missing"
        emptyMsg="No gaps identified"
      />
      <SkillGroup
        title="+ Bonus Skills"
        skills={skills.bonus}
        pillClass="skill-bonus"
        emptyMsg="No bonus skills"
      />
    </div>
  );
}
