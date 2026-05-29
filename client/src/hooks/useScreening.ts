import { useMutation } from "@tanstack/react-query";
import { screenResume, screenResumesBulk, ApiError } from "@/lib/api";
import { useSingleScreenStore, useBulkScreenStore } from "@/store/screeningStore";
import { errorMessage } from "@/lib/utils";
import type { ScreeningResult, BulkScreeningResponse } from "@/types/screening";

// ─── Single resume screening ──────────────────────────────────────────────────

export function useScreenResume() {
  const store = useSingleScreenStore();

  const mutation = useMutation<
    ScreeningResult,
    ApiError,
    { file: File; jobDescription: string }
  >({
    mutationFn: ({ file, jobDescription }) => screenResume(file, jobDescription),
    onMutate: () => {
      store.setLoading(true);
      store.setError(null);
      store.setResult(null);
    },
    onSuccess: (data) => {
      store.setResult(data);
      store.setLoading(false);
    },
    onError: (err) => {
      store.setError(errorMessage(err));
      store.setLoading(false);
    },
  });

  const run = () => {
    if (!store.resumeFile) {
      store.setError("Please upload a resume first.");
      return;
    }
    if (!store.jobDescription.trim()) {
      store.setError("Please enter a job description.");
      return;
    }
    mutation.mutate({
      file: store.resumeFile,
      jobDescription: store.jobDescription,
    });
  };

  return {
    run,
    isLoading: store.isLoading,
    result: store.result,
    error: store.error,
  };
}

// ─── Bulk screening ───────────────────────────────────────────────────────────

export function useBulkScreenResumes() {
  const store = useBulkScreenStore();

  const mutation = useMutation<
    BulkScreeningResponse,
    ApiError,
    { files: File[]; jobDescription: string }
  >({
    mutationFn: ({ files, jobDescription }) =>
      screenResumesBulk(files, jobDescription),
    onMutate: () => {
      store.setLoading(true);
      store.setError(null);
    },
    onSuccess: (data) => {
      store.setResults(data.results, data.totalProcessed, data.totalFailed);
    },
    onError: (err) => {
      store.setError(errorMessage(err));
    },
  });

  const run = () => {
    if (store.resumeFiles.length === 0) {
      store.setError("Please upload at least one resume.");
      return;
    }
    if (!store.jobDescription.trim()) {
      store.setError("Please enter a job description.");
      return;
    }
    mutation.mutate({
      files: store.resumeFiles,
      jobDescription: store.jobDescription,
    });
  };

  return {
    run,
    isLoading: store.isLoading,
    results: store.results,
    totalProcessed: store.totalProcessed,
    totalFailed: store.totalFailed,
    error: store.error,
  };
}
