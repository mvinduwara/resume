import { useSingleUpload } from "@/hooks/useUpload";
import { formatBytes } from "@/lib/utils";

interface UploadZoneProps {
  file: File | null;
  onFile: (file: File | null) => void;
  label?: string;
  onError?: (msg: string) => void;
}

export default function UploadZone({
  file,
  onFile,
  label = "Resume",
  onError,
}: UploadZoneProps) {
  const { inputRef, isDragging, onDragOver, onDragLeave, onDrop, onChange, openPicker } =
    useSingleUpload({ onFile, onError });

  const fileIcon = (name: string) => {
    if (name.endsWith(".pdf")) return "📕";
    if (name.endsWith(".docx")) return "📘";
    return "📄";
  };

  return (
    <div>
      <div
        className={`upload-zone ${isDragging ? "drag-over" : ""}`}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={openPicker}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && openPicker()}
        aria-label={`Upload ${label} file`}
      >
        <div className="upload-icon">📄</div>
        <div className="upload-title">Drop {label} here</div>
        <div className="upload-sub">or click to browse your files</div>
        <div className="file-types">
          {["PDF", "DOCX", "TXT"].map((t) => (
            <span key={t} className="file-type-badge">{t}</span>
          ))}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,.txt"
        style={{ display: "none" }}
        onChange={onChange}
      />

      {file && (
        <div className="uploaded-file">
          <div className="file-icon">{fileIcon(file.name)}</div>
          <div className="file-info">
            <div className="file-name">{file.name}</div>
            <div className="file-size">{formatBytes(file.size)} · Ready to screen</div>
          </div>
          <button
            className="file-remove"
            onClick={(e) => { e.stopPropagation(); onFile(null); }}
            aria-label="Remove file"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
