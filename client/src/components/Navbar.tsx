import type { Page } from "@/types/screening";

interface NavbarProps {
  page: Page;
  onNavigate: (page: Page) => void;
}

export default function Navbar({ page, onNavigate }: NavbarProps) {
  return (
    <nav>
      <a
        href="#"
        className="nav-logo"
        onClick={(e) => { e.preventDefault(); onNavigate("home"); }}
      >
        <div className="logo-badge">IQ</div>
        ResumeIQ
      </a>

      <div className="nav-tabs">
        {(["screen", "bulk-screen"] as Page[]).map((p) => (
          <button
            key={p}
            className={`nav-tab ${page === p ? "active" : ""}`}
            onClick={() => onNavigate(p)}
          >
            {p === "screen" ? "Screen" : "Bulk Screen"}
          </button>
        ))}
      </div>

      <div className="nav-right">
        <button className="btn-sm btn-outline">Docs</button>
        <button className="btn-sm btn-primary">API Access</button>
      </div>
    </nav>
  );
}
