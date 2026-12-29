import { CLIPS } from './storyboard';
import { SubtitleCue } from './types';

const STORAGE_KEY = 'calm-tricks-captions-v1';

// Snapshot untouched defaults once at module load so Reset always restores originals cleanly.
const DEFAULT_SUBTITLES: SubtitleCue[][] = CLIPS.map((c) =>
  c.subtitles.map((s) => ({ ...s }))
);

type SavedMap = Record<string, SubtitleCue[]>;

function readSaved(): SavedMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as SavedMap;
  } catch {
    return {};
  }
}

function writeSaved(map: SavedMap) {
  try {
    if (Object.keys(map).length === 0) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    }
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

export function sanitizeSubtitles(subs: SubtitleCue[], clipDuration: number): SubtitleCue[] {
  return subs
    .map((s) => {
      const start = Math.max(0, Math.min(clipDuration - 0.1, Number(s.start.toFixed(2))));
      const end = Math.max(start + 0.1, Math.min(clipDuration, Number(s.end.toFixed(2))));
      return {
        ...s,
        start,
        end,
      };
    })
    .sort((a, b) => a.start - b.start);
}

// Apply persisted caption edits straight into live CLIPS so both preview & MP4 export reflect them immediately.
export function loadSavedCaptionsIntoClips(): Set<number> {
  const saved = readSaved();
  const modified = new Set<number>();
  CLIPS.forEach((clip, idx) => {
    const override = saved[clip.id];
    if (Array.isArray(override) && override.length > 0) {
      clip.subtitles = sanitizeSubtitles(
        override.map((s) => ({
          start: Number(s.start) || 0,
          end: Number(s.end) || 0.5,
          speaker: s.speaker || 'momo',
          text: String(s.text ?? ''),
          ...(s.isDialogue ? { isDialogue: true } : {}),
        })),
        clip.duration
      );
      modified.add(idx);
    }
  });
  return modified;
}

export function saveClipSubtitles(clipIndex: number, nextSubs: SubtitleCue[]): SubtitleCue[] {
  const clip = CLIPS[clipIndex];
  if (!clip) return [];
  const cleaned = sanitizeSubtitles(nextSubs, clip.duration);
  clip.subtitles = cleaned;
  const saved = readSaved();
  saved[clip.id] = cleaned;
  writeSaved(saved);
  return cleaned;
}

export function resetClipSubtitles(clipIndex: number): SubtitleCue[] {
  const clip = CLIPS[clipIndex];
  if (!clip) return [];
  const orig = DEFAULT_SUBTITLES[clipIndex].map((s) => ({ ...s }));
  clip.subtitles = orig;
  const saved = readSaved();
  delete saved[clip.id];
  writeSaved(saved);
  return orig;
}

export function getClipSubtitlesCopy(clipIndex: number): SubtitleCue[] {
  const clip = CLIPS[clipIndex];
  if (!clip) return [];
  return clip.subtitles.map((s) => ({ ...s }));
}

export function exportAllSubtitlesJson(): string {
  const out: Record<string, SubtitleCue[]> = {};
  CLIPS.forEach((clip) => {
    out[clip.id] = clip.subtitles;
  });
  return JSON.stringify(out, null, 2);
}
