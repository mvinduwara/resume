import { create } from "zustand";
import type { ScreeningResult, BulkScreeningResult, Page } from "@/types/screening";

// ─── Single screening state ───────────────────────────────────────────────────

interface SingleScreenState {
  resumeFile: File | null;
  jobDescription: string;
  isLoading: boolean;
  result: ScreeningResult | null;
  error: string | null;

  setResumeFile: (file: File | null) => void;
  setJobDescription: (jd: string) => void;
  setLoading: (v: boolean) => void;
  setResult: (r: ScreeningResult | null) => void;
  setError: (e: string | null) => void;
  reset: () => void;
}

export const useSingleScreenStore = create<SingleScreenState>((set) => ({
  resumeFile: null,
  jobDescription: "",
  isLoading: false,
  result: null,
  error: null,

  setResumeFile: (file) => set({ resumeFile: file, error: null }),
  setJobDescription: (jd) => set({ jobDescription: jd, error: null }),
  setLoading: (v) => set({ isLoading: v }),
  setResult: (r) => set({ result: r }),
  setError: (e) => set({ error: e, isLoading: false }),
  reset: () =>
    set({ resumeFile: null, jobDescription: "", isLoading: false, result: null, error: null }),
}));

// ─── Bulk screening state ─────────────────────────────────────────────────────

interface BulkScreenState {
  resumeFiles: File[];
  jobDescription: string;
  isLoading: boolean;
  results: BulkScreeningResult[];
  totalProcessed: number;
  totalFailed: number;
  error: string | null;

  addFiles: (files: File[]) => void;
  removeFile: (index: number) => void;
  setJobDescription: (jd: string) => void;
  setLoading: (v: boolean) => void;
  setResults: (r: BulkScreeningResult[], processed: number, failed: number) => void;
  setError: (e: string | null) => void;
  reset: () => void;
}

export const useBulkScreenStore = create<BulkScreenState>((set, get) => ({
  resumeFiles: [],
  jobDescription: "",
  isLoading: false,
  results: [],
  totalProcessed: 0,
  totalFailed: 0,
  error: null,

  addFiles: (incoming) =>
    set((s) => ({
      resumeFiles: [...s.resumeFiles, ...incoming].slice(0, 10),
      error: null,
    })),
  removeFile: (index) =>
    set((s) => ({ resumeFiles: s.resumeFiles.filter((_, i) => i !== index) })),
  setJobDescription: (jd) => set({ jobDescription: jd, error: null }),
  setLoading: (v) => set({ isLoading: v }),
  setResults: (r, processed, failed) =>
    set({ results: r, totalProcessed: processed, totalFailed: failed, isLoading: false }),
  setError: (e) => set({ error: e, isLoading: false }),
  reset: () =>
    set({
      resumeFiles: [],
      jobDescription: "",
      isLoading: false,
      results: [],
      totalProcessed: 0,
      totalFailed: 0,
      error: null,
    }),
}));

// ─── Navigation state ─────────────────────────────────────────────────────────

interface NavState {
  page: Page;
  setPage: (p: Page) => void;
}

export const useNavStore = create<NavState>((set) => ({
  page: "home",
  setPage: (p) => set({ page: p }),
}));
