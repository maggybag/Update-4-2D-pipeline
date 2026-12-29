import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { CLIP_OFFSETS, CLIPS } from '../video/storyboard';
import { SpeakerId, SubtitleCue } from '../video/types';
import { exportAllSubtitlesJson } from '../video/captionStore';

interface CaptionTimingEditorProps {
  activeClipIndex: number;
  getCurrentOffsetSec: () => number;
  modifiedClips: Set<number>;
  onUpdateClipSubtitles: (clipIndex: number, subs: SubtitleCue[]) => void;
  onResetClipSubtitles: (clipIndex: number) => void;
  onJumpTo: (globalSec: number) => void;
  onClose: () => void;
}

function fmtSec(sec: number): string {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = s - m * 60;
  return `${String(m).padStart(2, '0')}:${r < 10 ? '0' : ''}${r.toFixed(2)}`;
}

const SPEAKER_COLORS: Record<string, string> = {
  momo: 'bg-[#D85A8B]/20 text-[#F9B7D0] border-[#D85A8B]/40',
  kendra: 'bg-[#9E6BFF]/20 text-[#DEC9FF] border-[#9E6BFF]/40',
  sister: 'bg-[#E6A34B]/20 text-[#FDE0AE] border-[#E6A34B]/40',
  tori: 'bg-[#48B0A0]/20 text-[#B4F0E5] border-[#48B0A0]/40',
  paige: 'bg-[#D96B52]/20 text-[#FFC9BA] border-[#D96B52]/40',
  janelle: 'bg-[#5B8FD9]/20 text-[#C4DBFF] border-[#5B8FD9]/40',
};

const SPEAKERS: SpeakerId[] = ['momo', 'kendra', 'sister', 'tori', 'paige', 'janelle'];

export default function CaptionTimingEditor({
  activeClipIndex,
  getCurrentOffsetSec,
  modifiedClips,
  onUpdateClipSubtitles,
  onResetClipSubtitles,
  onJumpTo,
  onClose,
}: CaptionTimingEditorProps) {
  const [selectedClipIdx, setSelectedClipIdx] = useState(activeClipIndex);
  const [selectedCueIdx, setSelectedCueIdx] = useState(0);
  const [liveTime, setLiveTime] = useState(() => getCurrentOffsetSec());
  const [followPlayback, setFollowPlayback] = useState(true);
  const [copied, setCopied] = useState(false);
  const [subs, setSubs] = useState<SubtitleCue[]>(() =>
    CLIPS[activeClipIndex].subtitles.map((s) => ({ ...s }))
  );

  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Follow clip changes when video advances automatically
  useEffect(() => {
    if (followPlayback && activeClipIndex !== selectedClipIdx) {
      setSelectedClipIdx(activeClipIndex);
      setSubs(CLIPS[activeClipIndex].subtitles.map((s) => ({ ...s })));
      setSelectedCueIdx(0);
    }
  }, [activeClipIndex, followPlayback, selectedClipIdx]);

  // Poll smooth playback timestamp for the pinned tap-to-sync bar (10Hz)
  useEffect(() => {
    const id = window.setInterval(() => {
      setLiveTime(getCurrentOffsetSec());
    }, 100);
    return () => window.clearInterval(id);
  }, [getCurrentOffsetSec]);

  const activeClip = CLIPS[selectedClipIdx];
  const isViewingPlayingClip = selectedClipIdx === activeClipIndex;

  // Determine which caption is currently playing on screen
  const playingCueIdx = isViewingPlayingClip
    ? subs.findIndex((s) => liveTime >= s.start && liveTime < s.end)
    : -1;

  // Smoothly keep the playing line visible when following playback
  useEffect(() => {
    if (followPlayback && playingCueIdx >= 0) {
      rowRefs.current[playingCueIdx]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [followPlayback, playingCueIdx]);

  const selectClip = (idx: number) => {
    setSelectedClipIdx(idx);
    setSubs(CLIPS[idx].subtitles.map((s) => ({ ...s })));
    setSelectedCueIdx(0);
    setFollowPlayback(idx === activeClipIndex);
  };

  const commit = (next: SubtitleCue[], keepSelection?: number) => {
    const sorted = [...next]
      .map((s) => ({
        ...s,
        start: Math.max(0, Math.min(activeClip.duration - 0.1, Number(s.start.toFixed(2)))),
        end: Math.max(0.1, Math.min(activeClip.duration, Number(s.end.toFixed(2)))),
      }))
      .map((s) => (s.end <= s.start ? { ...s, end: Math.min(activeClip.duration, Number((s.start + 0.2).toFixed(2))) } : s));

    onUpdateClipSubtitles(selectedClipIdx, sorted);
    setSubs(CLIPS[selectedClipIdx].subtitles.map((s) => ({ ...s })));
    if (keepSelection !== undefined) {
      setSelectedCueIdx(Math.max(0, Math.min(sorted.length - 1, keepSelection)));
    }
  };

  const nowForClip = () => {
    if (selectedClipIdx !== activeClipIndex) return null;
    return Number(Math.max(0, Math.min(activeClip.duration, getCurrentOffsetSec())).toFixed(2));
  };

  const setCueStartToNow = (idx: number) => {
    const now = nowForClip();
    if (now === null) {
      onJumpTo(CLIP_OFFSETS[selectedClipIdx] + Math.max(0, subs[idx].start - 0.1));
      return;
    }
    const next = subs.map((s, i) => {
      if (i !== idx) return s;
      const newEnd = s.end <= now + 0.15 ? Math.min(activeClip.duration, Number((now + 1.5).toFixed(2))) : s.end;
      return { ...s, start: now, end: newEnd };
    });
    setFollowPlayback(false);
    commit(next, idx);
  };

  const setCueEndToNow = (idx: number, advanceNext = false) => {
    const now = nowForClip();
    if (now === null) {
      onJumpTo(CLIP_OFFSETS[selectedClipIdx] + Math.max(0, subs[idx].start - 0.1));
      return;
    }
    const next = subs.map((s, i) => {
      if (i !== idx) return s;
      const safeEnd = Math.max(s.start + 0.15, now);
      return { ...s, end: Math.min(activeClip.duration, Number(safeEnd.toFixed(2))) };
    });
    setFollowPlayback(false);
    const targetIdx = advanceNext && idx + 1 < subs.length ? idx + 1 : idx;
    commit(next, targetIdx);
  };

  // One-tap rhythm helper: ends current block right now AND starts the very next block right now!
  const nextLineStartsNow = () => {
    const now = nowForClip();
    if (now === null) {
      onJumpTo(CLIP_OFFSETS[selectedClipIdx]);
      return;
    }
    const next = subs.map((s, i) => {
      if (i === selectedCueIdx) {
        return { ...s, end: Math.max(s.start + 0.15, Math.min(activeClip.duration, now)) };
      }
      if (i === selectedCueIdx + 1) {
        const end = s.end <= now + 0.15 ? Math.min(activeClip.duration, Number((now + 1.8).toFixed(2))) : s.end;
        return { ...s, start: now, end };
      }
      return s;
    });
    setFollowPlayback(false);
    commit(next, Math.min(subs.length - 1, selectedCueIdx + 1));
  };

  const nudgeCue = (idx: number, field: 'start' | 'end', delta: number) => {
    const next = subs.map((s, i) => {
      if (i !== idx) return s;
      const val = Number((s[field] + delta).toFixed(2));
      if (field === 'start') {
        const clamped = Math.max(0, Math.min(s.end - 0.15, val));
        return { ...s, start: clamped };
      }
      const clamped = Math.max(s.start + 0.15, Math.min(activeClip.duration, val));
      return { ...s, end: clamped };
    });
    setFollowPlayback(false);
    commit(next, idx);
  };

  const shiftWholeClip = (delta: number) => {
    const next = subs.map((s) => ({
      ...s,
      start: Math.max(0, Math.min(activeClip.duration - 0.2, Number((s.start + delta).toFixed(2)))),
      end: Math.max(0.2, Math.min(activeClip.duration, Number((s.end + delta).toFixed(2)))),
    }));
    commit(next, selectedCueIdx);
  };

  const addCueAfter = (idx: number) => {
    const ref = subs[idx];
    const start = ref ? Math.min(activeClip.duration - 0.5, Number((ref.end + 0.05).toFixed(2))) : 0;
    const end = Math.min(activeClip.duration, Number((start + 2.0).toFixed(2)));
    const next = [
      ...subs.slice(0, idx + 1),
      { start, end, speaker: ref?.speaker ?? 'momo', text: 'New caption line' },
      ...subs.slice(idx + 1),
    ];
    setFollowPlayback(false);
    commit(next, idx + 1);
  };

  const deleteCue = (idx: number) => {
    if (subs.length <= 1) return;
    const next = subs.filter((_, i) => i !== idx);
    setFollowPlayback(false);
    commit(next, Math.max(0, idx - 1));
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportAllSubtitlesJson());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const selectedCue = subs[selectedCueIdx] ?? subs[0];

  return (
    <section className="rounded-2xl bg-[#26141E] border border-[#4E2B3D] shadow-xl overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 bg-[#2E1824] border-b border-[#452635] flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-sm sm:text-base font-bold text-[#FFF7F2]">
            Fix Caption Timing
          </h2>
          <p className="text-[11px] text-[#C99EAE]">
            Play the video and tap <strong className="text-[#FFF7F2]">Set Start</strong> / <strong className="text-[#FFF7F2]">Set End</strong> as you hear each line. Saves automatically.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleCopyJson()}
            className="px-2.5 py-1.5 rounded-lg bg-[#3A202E] hover:bg-[#4B2B3C] text-[11px] font-semibold text-[#F2D3DF] flex items-center gap-1"
            title="Copy all saved caption timings as JSON"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#7EE2A8]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            disabled={!modifiedClips.has(selectedClipIdx)}
            onClick={() => {
              onResetClipSubtitles(selectedClipIdx);
              setSubs(CLIPS[selectedClipIdx].subtitles.map((s) => ({ ...s })));
            }}
            className="px-2.5 py-1.5 rounded-lg bg-[#3A202E] hover:bg-[#4B2B3C] disabled:opacity-40 text-[11px] font-semibold text-[#F2D3DF] flex items-center gap-1"
            title="Reset this clip's captions back to default"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#C99EAE] hover:text-white hover:bg-[#3A202E]"
            title="Close caption editor"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Clip switcher pills */}
      <div className="px-4 py-2.5 bg-[#22121A] border-b border-[#3C212F] flex gap-1.5 overflow-x-auto">
        {CLIPS.map((c, idx) => {
          const active = idx === selectedClipIdx;
          const edited = modifiedClips.has(idx);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => selectClip(idx)}
              className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors flex items-center gap-1.5 ${
                active
                  ? 'bg-[#D85A8B] border-[#F09BB9] text-white'
                  : 'bg-[#2E1924] border-[#452635] text-[#D7B2C1] hover:text-white'
              }`}
            >
              <span>{c.code}</span>
              {edited && <span className="w-1.5 h-1.5 rounded-full bg-[#FDE49B]" title="Has custom edits" />}
            </button>
          );
        })}
      </div>

      {/* Sticky Live Tap-to-Sync Bar */}
      <div className="px-4 py-3 bg-[#321B27] border-b border-[#4C2A3B] flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="min-w-0 truncate">
            <span className="font-mono text-[#FDE49B] mr-1.5">#{selectedCueIdx + 1}</span>
            <span className="text-[#FFF7F2] font-medium">
              {selectedCue ? selectedCue.text : 'Select a caption block'}
            </span>
          </div>
          <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-[#1E1017] text-[#FDE49B] tabular-nums shrink-0">
            {isViewingPlayingClip ? fmtSec(liveTime) : 'Other clip'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setCueStartToNow(selectedCueIdx)}
            className="py-2.5 px-2 rounded-xl bg-[#2F7D5B] hover:bg-[#38946C] active:scale-[0.98] text-white text-xs sm:text-sm font-bold shadow transition-all"
          >
            Set Start
          </button>
          <button
            type="button"
            onClick={() => setCueEndToNow(selectedCueIdx, false)}
            className="py-2.5 px-2 rounded-xl bg-[#D85A8B] hover:bg-[#E46B9A] active:scale-[0.98] text-white text-xs sm:text-sm font-bold shadow transition-all"
          >
            Set End
          </button>
          <button
            type="button"
            onClick={nextLineStartsNow}
            disabled={selectedCueIdx >= subs.length - 1}
            className="py-2.5 px-2 rounded-xl bg-[#6B48B8] hover:bg-[#7D58CE] disabled:opacity-40 active:scale-[0.98] text-white text-xs sm:text-sm font-bold shadow transition-all"
            title="Ends this caption and starts the next caption right now"
          >
            Next Starts Now
          </button>
        </div>

        {/* Whole-clip shift bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px] text-[#C9A6B5]">
          <span>Shift entire clip:</span>
          <div className="flex items-center gap-1">
            {[-0.5, -0.1, 0.1, 0.5].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => shiftWholeClip(d)}
                className="px-2 py-1 rounded-md bg-[#23121B] hover:bg-[#3E2231] font-mono text-[#FFF7F2] border border-[#49293A]"
              >
                {d > 0 ? `+${d}s` : `${d}s`}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={followPlayback}
              onChange={(e) => setFollowPlayback(e.target.checked)}
              className="accent-[#D85A8B]"
            />
            <span>Auto-scroll</span>
          </label>
        </div>
      </div>

      {/* Scrollable Caption Blocks List */}
      <div className="max-h-[340px] overflow-y-auto p-3 flex flex-col gap-2">
        {subs.map((cue, idx) => {
          const isSelected = idx === selectedCueIdx;
          const isPlayingNow = idx === playingCueIdx;
          const speakerCls = SPEAKER_COLORS[cue.speaker] ?? SPEAKER_COLORS.momo;

          return (
            <div
              key={`${selectedClipIdx}-${idx}`}
              ref={(el) => {
                rowRefs.current[idx] = el;
              }}
              onClick={() => setSelectedCueIdx(idx)}
              className={`rounded-xl border p-2.5 transition-all cursor-pointer flex flex-col gap-2 ${
                isSelected
                  ? 'bg-[#3A1F2D] border-[#F09BB9] shadow-md'
                  : isPlayingNow
                    ? 'bg-[#311A26] border-[#FDE49B]/70'
                    : 'bg-[#211119] border-[#3C212F] hover:border-[#5D364A]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[11px] font-bold text-[#FDE49B] min-w-[24px]">
                    #{idx + 1}
                  </span>
                  <select
                    value={cue.speaker}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      const next = subs.map((s, i) =>
                        i === idx ? { ...s, speaker: e.target.value as SpeakerId } : s
                      );
                      commit(next, idx);
                    }}
                    className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md border bg-transparent ${speakerCls}`}
                  >
                    {SPEAKERS.map((sp) => (
                      <option key={sp} value={sp} className="bg-[#23121B] text-white">
                        {sp}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const next = subs.map((s, i) =>
                        i === idx ? { ...s, isDialogue: !s.isDialogue } : s
                      );
                      commit(next, idx);
                    }}
                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md border ${
                      cue.isDialogue
                        ? 'bg-[#FDE49B]/20 text-[#FDE49B] border-[#FDE49B]/40'
                        : 'bg-[#2C1822] text-[#B88F9F] border-[#452635]'
                    }`}
                    title="Bubble = character mouth moves & shows speech bubble; VO = bottom caption only"
                  >
                    {cue.isDialogue ? 'Bubble' : 'VO'}
                  </button>
                  {isPlayingNow && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#FDE49B] text-[#1E1017]">
                      LIVE
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCueIdx(idx);
                      onJumpTo(CLIP_OFFSETS[selectedClipIdx] + Math.max(0, cue.start - 0.15));
                    }}
                    className="px-2 py-1 rounded-md bg-[#2E1924] hover:bg-[#D85A8B] text-[#FFF7F2] text-[10px] font-semibold flex items-center gap-1 transition-colors"
                    title="Jump to play this line"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Play</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      addCueAfter(idx);
                    }}
                    className="p-1 rounded-md text-[#C99EAE] hover:text-white hover:bg-[#4B2B3C]"
                    title="Add line after this"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={subs.length <= 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteCue(idx);
                    }}
                    className="p-1 rounded-md text-[#C99EAE] hover:text-rose-300 hover:bg-[#4B2B3C] disabled:opacity-30"
                    title="Delete line"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <input
                type="text"
                value={cue.text}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  const next = subs.map((s, i) =>
                    i === idx ? { ...s, text: e.target.value } : s
                  );
                  setSubs(next);
                  onUpdateClipSubtitles(selectedClipIdx, next);
                }}
                className="w-full px-2.5 py-1.5 rounded-lg bg-[#1A0D14] border border-[#3E2231] focus:border-[#D85A8B] focus:outline-none text-xs sm:text-sm text-[#FFF7F2]"
              />

              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                {/* Start control */}
                <div className="flex items-center gap-1 bg-[#1A0D14] border border-[#3C212F] rounded-lg p-0.5">
                  <span className="pl-1.5 text-[10px] font-bold text-[#7EE2A8]">IN</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      nudgeCue(idx, 'start', -0.1);
                    }}
                    className="px-1.5 py-0.5 rounded hover:bg-[#3A202E] text-[#E6C5D3] font-mono"
                  >
                    −
                  </button>
                  <span className="font-mono text-[#FFF7F2] tabular-nums min-w-[44px] text-center">
                    {cue.start.toFixed(2)}s
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      nudgeCue(idx, 'start', 0.1);
                    }}
                    className="px-1.5 py-0.5 rounded hover:bg-[#3A202E] text-[#E6C5D3] font-mono"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCueStartToNow(idx);
                    }}
                    className="px-1.5 py-0.5 rounded bg-[#2F7D5B]/80 hover:bg-[#38946C] text-white text-[10px] font-bold"
                  >
                    Now
                  </button>
                </div>

                {/* End control */}
                <div className="flex items-center gap-1 bg-[#1A0D14] border border-[#3C212F] rounded-lg p-0.5">
                  <span className="pl-1.5 text-[10px] font-bold text-[#F09BB9]">OUT</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      nudgeCue(idx, 'end', -0.1);
                    }}
                    className="px-1.5 py-0.5 rounded hover:bg-[#3A202E] text-[#E6C5D3] font-mono"
                  >
                    −
                  </button>
                  <span className="font-mono text-[#FFF7F2] tabular-nums min-w-[44px] text-center">
                    {cue.end.toFixed(2)}s
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      nudgeCue(idx, 'end', 0.1);
                    }}
                    className="px-1.5 py-0.5 rounded hover:bg-[#3A202E] text-[#E6C5D3] font-mono"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCueEndToNow(idx, false);
                    }}
                    className="px-1.5 py-0.5 rounded bg-[#D85A8B]/85 hover:bg-[#E46B9A] text-white text-[10px] font-bold"
                  >
                    Now
                  </button>
                </div>

                <span className="text-[10px] font-mono text-[#9E7587] ml-auto">
                  {(cue.end - cue.start).toFixed(2)}s
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
