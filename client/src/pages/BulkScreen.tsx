import { useState } from "react";
import LoadingState from "@/components/LoadingState";
import ResultsTable from "@/components/ResultsTable";
import Toast from "@/components/Toast";
import { useBulkScreenStore } from "@/store/screeningStore";
import { useBulkScreenResumes } from "@/hooks/useScreening";
import { useMultiUpload } from "@/hooks/useUpload";
import { formatBytes } from "@/lib/utils";

export default function BulkScreenPage() {
  const store = useBulkScreenStore();
  const { run, isLoading } = useBulkScreenResumes();
  const [toast, setToast] = useState("");

  const { inputRef, isDragging, onDragOver, onDragLeave, onDrop, onChange, openPicker } =
    useMultiUpload({
      onFiles: store.addFiles,
      onError: setToast,
    });

  const handleScreen = () => {
    if (!store.resumeFiles.length) { setToast("Please upload at least one resume."); return; }
    if (!store.jobDescription.trim()) { setToast("Please enter a job description."); return; }
    run();
  };

  const toastMsg = toast || store.error || "";
  const hasResults = store.results.length > 0;

  return (
    <div className="page">
      <div style={{ marginBottom: "1.5rem" }}>
        <h1 className="section-title">Bulk Resume Screening</h1>
        <p className="section-sub">
          Upload up to 10 resumes at once and rank them against a single job description.
        </p>
      </div>

      {/* Input form */}
      {!hasResults && !isLoading && (
        <>
          <div className="screener-layout">
            {/* Multi-file upload */}
            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <div className="card-icon" style={{ background: "var(--teal-bg)" }}>
                    📚
                  </div>
                  Resumes ({store.resumeFiles.length}/10)
                </div>
                <button
                  className="btn-sm btn-outline"
                  style={{ fontSize: "0.78rem", padding: "5px 12px" }}
                  onClick={openPicker}
                  disabled={store.resumeFiles.length >= 10}
                >
                  + Add files
                </button>
              </div>

              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.docx,.txt"
                multiple
                style={{ display: "none" }}
                onChange={onChange}
              />

              <div className="card-body">
                {store.resumeFiles.length === 0 ? (
                  <div
                    className={`upload-zone ${isDragging ? "drag-over" : ""}`}
                    onDragOver={onDragOver}
                    onDragLeave={onDragLeave}
                    onDrop={onDrop}
                    onClick={openPicker}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && openPicker()}
                  >
                    <div className="upload-icon">📚</div>
                    <div className="upload-title">Drop multiple resumes</div>
                    <div className="upload-sub">Up to 10 files · PDF, DOCX, TXT</div>
                  </div>
                ) : (
                  <div className="bulk-list">
                    {store.resumeFiles.map((f, i) => (
                      <div key={i} className="uploaded-file">
                        <div className="file-icon">📄</div>
                        <div className="file-info">
                          <div className="file-name">{f.name}</div>
                          <div className="file-size">{formatBytes(f.size)}</div>
                        </div>
                        <button
                          className="file-remove"
                          onClick={() => store.removeFile(i)}
                          aria-label={`Remove ${f.name}`}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Job description */}
            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <div className="card-icon" style={{ background: "var(--teal-bg)" }}>
                    📋
                  </div>
                  Job Description
                </div>
              </div>
              <div className="card-body">
                <textarea
                  className="jd-textarea"
                  placeholder="Paste the job description to rank all resumes against…"
                  value={store.jobDescription}
                  onChange={(e) => store.setJobDescription(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="screen-btn-wrap">
            <button
              className="btn-screen"
              onClick={handleScreen}
              disabled={!store.resumeFiles.length || !store.jobDescription.trim()}
            >
              ⚡ Screen {store.resumeFiles.length || "..."} Resumes
            </button>
          </div>
        </>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="card" style={{ maxWidth: 520, margin: "3rem auto" }}>
          <div className="card-body">
            <LoadingState />
          </div>
        </div>
      )}

      {/* Results */}
      {hasResults && !isLoading && (
        <>
          {store.totalFailed > 0 && (
            <div
              style={{
                padding: "10px 16px",
                background: "var(--red-bg)",
                border: "1px solid rgba(248,113,113,0.2)",
                borderRadius: "var(--r)",
                fontSize: "0.82rem",
                color: "var(--red)",
                marginBottom: "1rem",
              }}
            >
              ⚠ {store.totalFailed} file{store.totalFailed > 1 ? "s" : ""} failed to process
              and have been excluded from rankings.
            </div>
          )}

          <ResultsTable results={store.results} />

          <div style={{ marginTop: "1rem", textAlign: "center" }}>
            <button
              className="btn-sm btn-outline"
              style={{ padding: "10px 24px" }}
              onClick={store.reset}
            >
              ← New batch
            </button>
          </div>
        </>
      )}

      {toastMsg && (
        <Toast
          message={toastMsg}
          onDismiss={() => { setToast(""); store.setError(null); }}
        />
      )}
    </div>
  );
}
