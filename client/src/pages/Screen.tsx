import { useState } from "react";
import UploadZone from "@/components/UploadZone";
import JobDescriptionPanel from "@/components/JobDescriptionPanel";
import LoadingState from "@/components/LoadingState";
import ResultsView from "@/components/ResultsView";
import Toast from "@/components/Toast";
import { useSingleScreenStore } from "@/store/screeningStore";
import { useScreenResume } from "@/hooks/useScreening";

export default function ScreenPage() {
  const store = useSingleScreenStore();
  const { run, isLoading } = useScreenResume();
  const [toast, setToast] = useState("");

  const handleFileError = (msg: string) => setToast(msg);

  const handleScreen = () => {
    if (!store.resumeFile) { setToast("Please upload a resume first."); return; }
    if (!store.jobDescription.trim()) { setToast("Please enter a job description."); return; }
    run();
  };

  // Show error as toast whenever the store has one
  const error = store.error;
  const toastMsg = toast || error || "";

  return (
    <div className="page">
      {/* Input form */}
      {!store.result && !isLoading && (
        <>
          <div style={{ marginBottom: "1.5rem" }}>
            <h1 className="section-title">Screen a Resume</h1>
            <p className="section-sub">
              Upload a candidate's resume and paste the job description to begin AI screening.
            </p>
          </div>

          <div className="screener-layout">
            {/* Upload panel */}
            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <div className="card-icon" style={{ background: "var(--accent-bg)" }}>
                    📄
                  </div>
                  Resume Upload
                </div>
              </div>
              <div className="card-body">
                <UploadZone
                  file={store.resumeFile}
                  onFile={store.setResumeFile}
                  onError={handleFileError}
                />
              </div>
            </div>

            {/* JD panel */}
            <JobDescriptionPanel
              value={store.jobDescription}
              onChange={store.setJobDescription}
            />
          </div>

          <div className="screen-btn-wrap">
            <button
              className="btn-screen"
              onClick={handleScreen}
              disabled={!store.resumeFile || !store.jobDescription.trim()}
            >
              ⚡ Run AI Screening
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
      {store.result && !isLoading && (
        <>
          <ResultsView result={store.result} />
          <div style={{ marginTop: "1.5rem", textAlign: "center" }}>
            <button
              className="btn-sm btn-outline"
              style={{ padding: "10px 24px" }}
              onClick={store.reset}
            >
              ← Screen another resume
            </button>
          </div>
        </>
      )}

      {/* Toast */}
      {toastMsg && (
        <Toast
          message={toastMsg}
          onDismiss={() => { setToast(""); store.setError(null); }}
        />
      )}
    </div>
  );
}
