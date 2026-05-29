import { useRef, useCallback, useState } from "react";

const ACCEPTED_EXTS = new Set([".pdf", ".docx", ".txt", ".md"]);
const ACCEPTED_MIME = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
]);

function isValidFile(file: File): boolean {
  const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  return ACCEPTED_EXTS.has(ext) || ACCEPTED_MIME.has(file.type);
}

// ─── Single file upload ───────────────────────────────────────────────────────

interface UseSingleUploadOptions {
  onFile: (file: File | null) => void;
  maxBytes?: number;
  onError?: (msg: string) => void;
}

export function useSingleUpload({ onFile, maxBytes = 10_485_760, onError }: UseSingleUploadOptions) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const accept = (file: File) => {
    if (!isValidFile(file)) {
      onError?.("Unsupported file type. Please upload a PDF, DOCX, or TXT file.");
      return;
    }
    if (file.size > maxBytes) {
      onError?.(`File is too large. Maximum size is ${(maxBytes / 1_048_576).toFixed(0)} MB.`);
      return;
    }
    onFile(file);
  };

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback(() => setIsDragging(false), []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) accept(file);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onFile]
  );

  const onChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) accept(file);
      // reset so the same file can be re-selected
      e.target.value = "";
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onFile]
  );

  const openPicker = () => inputRef.current?.click();

  return { inputRef, isDragging, onDragOver, onDragLeave, onDrop, onChange, openPicker };
}

// ─── Multi-file upload ────────────────────────────────────────────────────────

interface UseMultiUploadOptions {
  onFiles: (files: File[]) => void;
  maxFiles?: number;
  maxBytes?: number;
  onError?: (msg: string) => void;
}

export function useMultiUpload({ onFiles, maxFiles = 10, maxBytes = 10_485_760, onError }: UseMultiUploadOptions) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const acceptMany = (incoming: FileList | File[]) => {
    const valid: File[] = [];
    Array.from(incoming).forEach((file) => {
      if (!isValidFile(file)) {
        onError?.(`"${file.name}" is not a supported type (PDF, DOCX, TXT).`);
        return;
      }
      if (file.size > maxBytes) {
        onError?.(`"${file.name}" exceeds the ${(maxBytes / 1_048_576).toFixed(0)} MB limit.`);
        return;
      }
      valid.push(file);
    });
    if (valid.length) onFiles(valid.slice(0, maxFiles));
  };

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback(() => setIsDragging(false), []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      acceptMany(e.dataTransfer.files);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onFiles]
  );

  const onChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) acceptMany(e.target.files);
      e.target.value = "";
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onFiles]
  );

  const openPicker = () => inputRef.current?.click();

  return { inputRef, isDragging, onDragOver, onDragLeave, onDrop, onChange, openPicker };
}
