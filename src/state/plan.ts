import { useSyncExternalStore } from 'react';

export type Annotation =
  | { type: 'stroke'; color: string; strokeWidth: number; d: string }
  | { type: 'rect'; color: string; strokeWidth: number; x: number; y: number; w: number; h: number }
  | { type: 'circle'; color: string; strokeWidth: number; cx: number; cy: number; r: number }
  | { type: 'text'; color: string; x: number; y: number; text: string; fontSize?: number };

export type TextAnnotation = {
  id: string;
  x: number;
  y: number;
  width: number;
  text: string;
};
export type StickerAnnotation = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  emoji: string;
};
export type ShapeKind = 'rect' | 'circle' | 'line';
export type ShapeAnnotation = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  shape: ShapeKind;
  color: string;
};
export type SignatureAnnotation = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  png: string;
};

export type PlanFile = {
  id: string;
  name: string;
  uri: string;
  mimeType?: string;
  size?: number;
  notes?: string;
  /** iOS-only: base64 PKDrawing blob from PencilKit. */
  pencilKitData?: string;
  /** iOS-only: cached PNG URI of the flattened annotated file. */
  annotatedImageUri?: string;
  /** Android (and iOS fallback): JS+SVG annotations. */
  annotations?: Annotation[];
  /** File is staged in the editor but not yet committed to the plan. */
  draft?: boolean;
  /** Persisted markup overlay items (editable on re-open). */
  texts?: TextAnnotation[];
  stickers?: StickerAnnotation[];
  shapes?: ShapeAnnotation[];
  signatures?: SignatureAnnotation[];
};

let files: PlanFile[] = [];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const planStore = {
  getAll: () => files,
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  add: (file: Omit<PlanFile, 'id'>) => {
    files = [...files, { ...file, id: String(Date.now()) + Math.random().toString(36).slice(2, 6) }];
    emit();
  },
  remove: (id: string) => {
    files = files.filter((f) => f.id !== id);
    emit();
  },
  replace: (id: string, next: Omit<PlanFile, 'id'>) => {
    files = files.map((f) => (f.id === id ? { ...next, id: f.id } : f));
    emit();
  },
  update: (id: string, patch: Partial<Omit<PlanFile, 'id'>>) => {
    files = files.map((f) => (f.id === id ? { ...f, ...patch } : f));
    emit();
  },
  getById: (id: string) => files.find((f) => f.id === id),
};

/** Returns the current list of uploaded plan files. */
export function usePlanFiles(): PlanFile[] {
  return useSyncExternalStore(planStore.subscribe, planStore.getAll, planStore.getAll);
}

/** True when at least one plan file has been uploaded. */
export function useHasPlan(): boolean {
  const files = usePlanFiles();
  return files.length > 0;
}

/** Human-readable size (KB / MB). */
export function formatSize(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
