import { CANVAS_H, CANVAS_W, renderVideoFrame } from './renderer';
import { soundEngine } from './soundEngine';
import { CLIP_OFFSETS, CLIPS, TOTAL_DURATION } from './storyboard';

const EXPORT_W = 1920;
const EXPORT_H = 1080;
const EXPORT_SCALE = EXPORT_W / CANVAS_W;
const UPLOAD_CHUNK_BYTES = 4 * 1024 * 1024; // 4 MB chunks stay well below proxy body limits

export type ExportScope = 'full' | 'current';

export interface ExportProgress {
  fraction: number;
  label: string;
  done: boolean;
  error?: string;
  downloadUrl?: string;
  previewUrl?: string;
  filename?: string;
  sizeBytes?: number;
}

async function serverSupportsMp4Convert(): Promise<boolean> {
  try {
    const res = await fetch('/api/export-capabilities');
    if (!res.ok) return false;
    const data = (await res.json()) as { mp4Convert?: boolean };
    return Boolean(data.mp4Convert);
  } catch {
    return false;
  }
}

async function readErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const text = await res.text();
    try {
      const json = JSON.parse(text) as { error?: string };
      if (json.error) return json.error;
    } catch {
      if (text && text.length < 180) return text;
    }
  } catch {
    // ignore
  }
  return `${fallback} (HTTP ${res.status})`;
}

async function fetchMp4AsBlob(opts: {
  baseUrl: string;
  fileSize: number;
  signal: AbortSignal;
  onProgress: (p: ExportProgress) => void;
}): Promise<Blob> {
  const { baseUrl, fileSize, signal, onProgress } = opts;
  const parts: BlobPart[] = [];
  let received = 0;

  while (received < fileSize) {
    if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
    const start = received;
    const end = Math.min(fileSize - 1, start + UPLOAD_CHUNK_BYTES - 1);
    const sliceUrl = `${baseUrl}?start=${start}&end=${end}`;

    let gotChunk = false;
    let lastErr: unknown = null;
    for (let attempt = 0; attempt < 3 && !gotChunk; attempt++) {
      try {
        const res = await fetch(sliceUrl, { cache: 'no-store', signal });
        if (!res.ok) {
          throw new Error(await readErrorMessage(res, 'Failed to download encoded MP4'));
        }
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (ct.includes('text/html')) {
          throw new Error('Download was intercepted by an HTML page instead of returning the MP4 video.');
        }
        const buf = await res.arrayBuffer();
        if (buf.byteLength === 0) {
          throw new Error('Received empty MP4 chunk from server.');
        }
        parts.push(buf);
        received += buf.byteLength;
        gotChunk = true;
      } catch (err) {
        lastErr = err;
        if (signal.aborted || attempt === 2) throw err;
        await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
      }
    }
    if (!gotChunk) throw lastErr;

    const dlFrac = Math.min(1, received / Math.max(1, fileSize));
    onProgress({
      fraction: 0.9 + dlFrac * 0.09,
      label: `Preparing 1080p MP4… ${Math.round(dlFrac * 100)}%`,
      done: false,
    });
  }

  const mp4Blob = new Blob(parts, { type: 'video/mp4' });
  // Sanity-check ISO BMFF 'ftyp' header at bytes 4..8 so we never present a broken file
  if (mp4Blob.size >= 12) {
    const head = new Uint8Array(await mp4Blob.slice(0, 12).arrayBuffer());
    const sig = String.fromCharCode(head[4], head[5], head[6], head[7]);
    if (sig !== 'ftyp') {
      throw new Error('Downloaded data is not a valid MP4 video file.');
    }
  }
  return mp4Blob;
}

async function convertBlobViaChunkedServer(opts: {
  blob: Blob;
  filename: string;
  totalSec: number;
  signal: AbortSignal;
  onProgress: (p: ExportProgress) => void;
}): Promise<{ blobUrl: string; sizeBytes: number }> {
  const { blob, filename, totalSec, signal, onProgress } = opts;
  let jobId = '';
  let finishedCleanly = false;

  const cancelRemote = () => {
    if (jobId && !finishedCleanly) {
      void fetch(`/api/convert-mp4/cancel?jobId=${encodeURIComponent(jobId)}`, {
        method: 'POST',
      }).catch(() => {});
    }
  };
  signal.addEventListener('abort', cancelRemote, { once: true });

  try {
    const startRes = await fetch('/api/convert-mp4/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename, mimeType: blob.type }),
      signal,
    });
    if (!startRes.ok) {
      throw new Error(await readErrorMessage(startRes, 'Failed to start MP4 conversion'));
    }
    const startData = (await startRes.json()) as { jobId: string };
    jobId = startData.jobId;

    // Upload in 4 MB chunks with automatic retry so long 1080p episodes never hit 32 MB proxy limits
    const totalBytes = Math.max(1, blob.size);
    for (let offset = 0; offset < blob.size; offset += UPLOAD_CHUNK_BYTES) {
      if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
      const chunk = blob.slice(offset, offset + UPLOAD_CHUNK_BYTES);

      let uploaded = false;
      let lastErr: unknown = null;
      for (let attempt = 0; attempt < 3 && !uploaded; attempt++) {
        try {
          const chunkRes = await fetch(`/api/convert-mp4/chunk?jobId=${encodeURIComponent(jobId)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/octet-stream' },
            body: chunk,
            signal,
          });
          if (!chunkRes.ok) {
            throw new Error(await readErrorMessage(chunkRes, 'Chunk upload failed'));
          }
          uploaded = true;
        } catch (err) {
          lastErr = err;
          if (signal.aborted || attempt === 2) throw err;
          await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
        }
      }
      if (!uploaded) throw lastErr;

      const sent = Math.min(totalBytes, offset + chunk.size);
      const frac = sent / totalBytes;
      onProgress({
        fraction: 0.65 + frac * 0.1,
        label: `Uploading for MP4 encoding (${Math.round(frac * 100)}%)`,
        done: false,
      });
    }

    const finRes = await fetch(`/api/convert-mp4/finish?jobId=${encodeURIComponent(jobId)}`, {
      method: 'POST',
      signal,
    });
    if (!finRes.ok) {
      throw new Error(await readErrorMessage(finRes, 'Failed to start MP4 encoder'));
    }

    // Poll encoding progress until finished
    while (true) {
      if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
      await new Promise((r) => setTimeout(r, 900));
      const statusRes = await fetch(`/api/convert-mp4/status?jobId=${encodeURIComponent(jobId)}`, {
        signal,
      });
      if (!statusRes.ok) {
        throw new Error(await readErrorMessage(statusRes, 'Failed to check MP4 encoding status'));
      }
      const st = (await statusRes.json()) as {
        status: 'uploading' | 'encoding' | 'done' | 'error';
        encodedSec?: number;
        fileSize?: number;
        error?: string;
      };
      if (st.status === 'done') {
        if (!st.fileSize || st.fileSize <= 0) {
          throw new Error('Encoded MP4 file is empty.');
        }
        // Pull the real MP4 bytes back through authenticated fetch() chunks into a local Blob URL
        // so the preview iframe proxy can NEVER substitute an HTML auth page (the 10.98 KB bug!).
        const baseUrl = `/api/convert-mp4/download/${encodeURIComponent(jobId)}/${encodeURIComponent(filename)}`;
        const mp4Blob = await fetchMp4AsBlob({
          baseUrl,
          fileSize: st.fileSize,
          signal,
          onProgress,
        });
        finishedCleanly = true;
        // Free server temp files now that the browser has the verified local MP4 blob
        void fetch(`/api/convert-mp4/cancel?jobId=${encodeURIComponent(jobId)}`, {
          method: 'POST',
        }).catch(() => {});
        return {
          blobUrl: URL.createObjectURL(mp4Blob),
          sizeBytes: mp4Blob.size,
        };
      }
      if (st.status === 'error') {
        throw new Error(st.error || 'MP4 encoding failed.');
      }
      const encPct = Math.min(99, Math.round(((st.encodedSec ?? 0) / Math.max(0.1, totalSec)) * 100));
      onProgress({
        fraction: 0.75 + (encPct / 100) * 0.15,
        label: `Encoding 1080p MP4 (H.264)… ${encPct}%`,
        done: false,
      });
    }
  } catch (err) {
    cancelRemote();
    throw err;
  } finally {
    signal.removeEventListener('abort', cancelRemote);
  }
}

export async function exportVideoWebM(opts: {
  canvas: HTMLCanvasElement;
  scope: ExportScope;
  clipIndex: number;
  showCaptions: boolean;
  onProgress: (p: ExportProgress) => void;
  signal: AbortSignal;
}): Promise<void> {
  const { canvas, scope, clipIndex, showCaptions, onProgress, signal } = opts;

  if (typeof MediaRecorder === 'undefined') {
    onProgress({ fraction: 0, label: '', done: true, error: 'Your browser does not support video recording.' });
    return;
  }

  // Resume AudioContext immediately inside the click gesture so mobile Chrome never records silence
  soundEngine.ensureContext();

  const startClip = scope === 'full' ? 0 : clipIndex;
  const endClip = scope === 'full' ? CLIPS.length - 1 : clipIndex;
  const totalSec = scope === 'full' ? TOTAL_DURATION : CLIPS[clipIndex].duration;

  const canServerConvert = await serverSupportsMp4Convert();
  const nativeMp4Types = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/mp4;codecs=h264,aac',
    'video/mp4',
  ];
  const supportedNativeMp4 = nativeMp4Types.find((m) => MediaRecorder.isTypeSupported(m));

  if (!canServerConvert && !supportedNativeMp4) {
    onProgress({
      fraction: 0,
      label: '',
      done: true,
      error: 'MP4 encoding is unavailable on this browser and server.',
    });
    return;
  }

  onProgress({ fraction: 0, label: 'Loading audio clips…', done: false });
  for (let i = startClip; i <= endClip; i++) {
    if (signal.aborted) return;
    await soundEngine.loadClip(i);
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    onProgress({ fraction: 0, label: '', done: true, error: 'Canvas context unavailable.' });
    return;
  }

  // Render onto a native 1080p offscreen canvas so vector art & text stay razor-sharp
  // without slowing down the live 720p preview player.
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = EXPORT_W;
  exportCanvas.height = EXPORT_H;
  const exportCtx = exportCanvas.getContext('2d');
  if (!exportCtx) {
    onProgress({ fraction: 0, label: '', done: true, error: '1080p export context unavailable.' });
    return;
  }

  const stream = exportCanvas.captureStream(30);
  const audioTrack = soundEngine.getExportAudioTrack();
  if (audioTrack) stream.addTrack(audioTrack);

  // One continuous MediaRecorder stream across ALL clips guarantees zero skips, zero audio gaps,
  // and zero volume dips at clip boundaries.
  const webmTypes = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  const chosenMime = canServerConvert
    ? webmTypes.find((m) => MediaRecorder.isTypeSupported(m)) || supportedNativeMp4 || 'video/webm'
    : supportedNativeMp4!;

  const recorder = new MediaRecorder(stream, {
    mimeType: chosenMime,
    videoBitsPerSecond: 4_500_000,
  });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  let aborted = false;
  const abortHandler = () => {
    aborted = true;
    soundEngine.pauseAll();
    if (recorder.state !== 'inactive') recorder.stop();
  };
  signal.addEventListener('abort', abortHandler);

  recorder.start(500);
  soundEngine.setPlaybackRate(1);

  const recordWeight = canServerConvert ? 0.65 : 1;

  try {
    let elapsedTotal = 0;

    for (let i = startClip; i <= endClip; i++) {
      if (aborted) break;
      const clip = CLIPS[i];
      const clipStartMs = performance.now();
      let clipEnded = false;
      const firedSfx = new Set<string>();

      // Synchronous zero-gap launch for preloaded clips so end-to-end joins never skip or dip volume
      if (soundEngine.isClipLoaded(i)) {
        soundEngine.playClipSync(i, 0, () => {
          clipEnded = true;
        });
      } else {
        await soundEngine.playClipFrom(i, 0, () => {
          clipEnded = true;
        });
      }

      await new Promise<void>((resolve) => {
        const step = () => {
          if (aborted) {
            resolve();
            return;
          }
          const wallOffset = (performance.now() - clipStartMs) / 1000;
          // Drive animation directly from the live Web Audio clock so video never drifts ahead of speech
          const audioOffset = soundEngine.getCurrentClipTime();
          const currentOffset = Math.min(clip.duration, audioOffset ?? wallOffset);

          for (const shot of clip.shots) {
            if (shot.sfx && currentOffset >= shot.start && currentOffset < shot.end) {
              for (const cue of shot.sfx) {
                const key = `${shot.id}-${cue.at}-${cue.id}`;
                if (!firedSfx.has(key) && currentOffset >= shot.start + cue.at) {
                  firedSfx.add(key);
                  soundEngine.playSfx(cue.id, cue.volume ?? 0.5);
                }
              }
            }
          }

          exportCtx.setTransform(EXPORT_SCALE, 0, 0, EXPORT_SCALE, 0, 0);
          renderVideoFrame(exportCtx, {
            clipIndex: i,
            offsetSec: currentOffset,
            globalTimeSec: CLIP_OFFSETS[i] + currentOffset,
            voiceAmp: soundEngine.getVoiceAmplitude(),
            showCaptions,
          });
          // Mirror onto the visible player canvas so the user can watch recording progress
          ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
          ctx.drawImage(exportCanvas, 0, 0, CANVAS_W, CANVAS_H);

          const progressSec = elapsedTotal + currentOffset;
          const pct = Math.min(100, Math.round((progressSec / Math.max(0.1, totalSec)) * 100));
          onProgress({
            fraction: Math.min(recordWeight - 0.01, (progressSec / Math.max(0.1, totalSec)) * recordWeight),
            label: `Recording 1080p • ${clip.title} (${pct}%)`,
            done: false,
          });

          // Wait strictly for the real audio onended event so the end of a clip is NEVER cut off!
          if (clipEnded || wallOffset >= clip.duration + 0.75) {
            elapsedTotal += clip.duration;
            resolve();
            return;
          }
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }
  } finally {
    soundEngine.pauseAll();
  }

  if (aborted) {
    signal.removeEventListener('abort', abortHandler);
    onProgress({ fraction: 0, label: 'Cancelled', done: true });
    return;
  }

  await new Promise<void>((resolve) => {
    recorder.onstop = () => resolve();
    if (recorder.state !== 'inactive') recorder.stop();
    else resolve();
  });

  const downloadName =
    scope === 'full'
      ? 'Momo-6-Calm-Tricks-Mean-Girls-Full-Episode-1080p.mp4'
      : `Momo-6-Calm-Tricks-Clip-${clipIndex + 1}-1080p.mp4`;

  const recordedBlob = new Blob(chunks, { type: chosenMime });

  if (canServerConvert) {
    try {
      const { blobUrl, sizeBytes } = await convertBlobViaChunkedServer({
        blob: recordedBlob,
        filename: downloadName,
        totalSec,
        signal,
        onProgress,
      });
      signal.removeEventListener('abort', abortHandler);

      const mb = (sizeBytes / (1024 * 1024)).toFixed(1);
      onProgress({
        fraction: 1,
        label: `1080p MP4 ready (${mb} MB)! Tap Save 1080p MP4 below.`,
        done: true,
        downloadUrl: blobUrl,
        previewUrl: blobUrl,
        filename: downloadName,
        sizeBytes,
      });
      return;
    } catch (err) {
      signal.removeEventListener('abort', abortHandler);
      if (signal.aborted) {
        onProgress({ fraction: 0, label: 'Cancelled', done: true });
        return;
      }
      const message = err instanceof Error ? err.message : 'MP4 conversion failed.';
      onProgress({ fraction: 0, label: '', done: true, error: message });
      return;
    }
  }

  signal.removeEventListener('abort', abortHandler);

  const url = URL.createObjectURL(recordedBlob);
  const mb = (recordedBlob.size / (1024 * 1024)).toFixed(1);

  onProgress({
    fraction: 1,
    label: `1080p MP4 ready (${mb} MB)! Tap Save 1080p MP4 below.`,
    done: true,
    downloadUrl: url,
    previewUrl: url,
    filename: downloadName,
    sizeBytes: recordedBlob.size,
  });
}

const SMOOTH_FPS = 30;
const SMOOTH_SAMPLE_RATE = 48000;
const FRAME_BATCH_MAX_BYTES = 2.6 * 1024 * 1024;
const FRAME_BATCH_MAX_COUNT = 24;
const AUDIO_CHUNK_MAX_BYTES = Math.floor((3 * 1024 * 1024) / 4) * 4;

async function canvasToJpegBytes(canvas: HTMLCanvasElement, quality = 0.9): Promise<Uint8Array> {
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((b) => resolve(b), 'image/jpeg', quality);
  });
  if (blob) {
    return new Uint8Array(await blob.arrayBuffer());
  }
  // Fallback for older WebViews if toBlob returns null
  const dataUrl = canvas.toDataURL('image/jpeg', quality);
  const b64 = dataUrl.split(',')[1] || '';
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function packFrameBatch(frames: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const f of frames) total += 4 + f.byteLength;
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  let offset = 0;
  for (const f of frames) {
    view.setUint32(offset, f.byteLength, true);
    offset += 4;
    out.set(f, offset);
    offset += f.byteLength;
  }
  return out;
}

async function postBinaryWithRetry(
  url: string,
  body: BlobPart,
  signal: AbortSignal,
  fallbackError: string
): Promise<void> {
  let lastErr: unknown = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: new Blob([body], { type: 'application/octet-stream' }),
        signal,
      });
      if (!res.ok) {
        throw new Error(await readErrorMessage(res, fallbackError));
      }
      return;
    } catch (err) {
      lastErr = err;
      if (signal.aborted || attempt === 2) throw err;
      await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
    }
  }
  throw lastErr;
}

/**
 * Deterministic, frame-by-frame ("slow") 1080p MP4 exporter.
 * Never uses MediaRecorder or real-time wall-clock capture, so even slower Android phones
 * produce buttery smooth constant 30 fps H.264/AAC MP4 video with ZERO skipped frames and
 * sample-accurate audio continuity across every clip boundary.
 */
export async function exportVideoSmoothMp4(opts: {
  canvas: HTMLCanvasElement;
  scope: ExportScope;
  clipIndex: number;
  showCaptions: boolean;
  onProgress: (p: ExportProgress) => void;
  signal: AbortSignal;
}): Promise<void> {
  const { canvas, scope, clipIndex, showCaptions, onProgress, signal } = opts;

  const canServerConvert = await serverSupportsMp4Convert();
  if (!canServerConvert) {
    onProgress({
      fraction: 0,
      label: '',
      done: true,
      error: 'Smooth MP4 export requires the server video encoder, which is currently unavailable.',
    });
    return;
  }

  soundEngine.ensureContext();

  const startClip = scope === 'full' ? 0 : clipIndex;
  const endClip = scope === 'full' ? CLIPS.length - 1 : clipIndex;
  const totalSec = scope === 'full' ? TOTAL_DURATION : CLIPS[clipIndex].duration;
  const totalFrames = Math.max(1, Math.round(totalSec * SMOOTH_FPS));

  const downloadName =
    scope === 'full'
      ? 'Momo-6-Calm-Tricks-Mean-Girls-Full-Episode-1080p.mp4'
      : `Momo-6-Calm-Tricks-Clip-${clipIndex + 1}-1080p.mp4`;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    onProgress({ fraction: 0, label: '', done: true, error: 'Canvas context unavailable.' });
    return;
  }

  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = EXPORT_W;
  exportCanvas.height = EXPORT_H;
  const exportCtx = exportCanvas.getContext('2d');
  if (!exportCtx) {
    onProgress({ fraction: 0, label: '', done: true, error: '1080p export context unavailable.' });
    return;
  }

  let jobId = '';
  let finishedCleanly = false;
  const cancelRemote = () => {
    if (jobId && !finishedCleanly) {
      void fetch(`/api/convert-mp4/cancel?jobId=${encodeURIComponent(jobId)}`, {
        method: 'POST',
      }).catch(() => {});
    }
  };
  signal.addEventListener('abort', cancelRemote, { once: true });

  try {
    onProgress({ fraction: 0, label: 'Starting smooth 1080p export…', done: false });
    const startRes = await fetch('/api/smooth-mp4/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: downloadName,
        totalFrames,
        totalSec,
        fps: SMOOTH_FPS,
        sampleRate: SMOOTH_SAMPLE_RATE,
      }),
      signal,
    });
    if (!startRes.ok) {
      throw new Error(await readErrorMessage(startRes, 'Failed to start smooth MP4 export'));
    }
    const startData = (await startRes.json()) as { jobId: string };
    jobId = startData.jobId;

    let frameSeq = 0;
    let audioSeq = 0;
    let frameBatch: Uint8Array[] = [];
    let frameBatchBytes = 0;

    const flushFrameBatch = async () => {
      if (frameBatch.length === 0) return;
      const packed = packFrameBatch(frameBatch);
      const seq = frameSeq;
      frameBatch = [];
      frameBatchBytes = 0;
      await postBinaryWithRetry(
        `/api/smooth-mp4/frames?jobId=${encodeURIComponent(jobId)}&seq=${seq}`,
        packed.buffer.slice(packed.byteOffset, packed.byteOffset + packed.byteLength) as ArrayBuffer,
        signal,
        'Failed to upload video frame batch'
      );
      frameSeq++;
    };

    let cumSec = 0;
    let musicStep = 0;
    let musicTimeOffset = 0;
    let prevTrackId: string | null = null;
    let voiceAmp = 0;

    for (let i = startClip; i <= endClip; i++) {
      if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
      const clip = CLIPS[i];

      const clipStartFrame = Math.round(cumSec * SMOOTH_FPS);
      const clipStartSample = Math.round(cumSec * SMOOTH_SAMPLE_RATE);
      cumSec += clip.duration;
      const clipEndFrame = Math.max(clipStartFrame + 1, Math.round(cumSec * SMOOTH_FPS));
      const clipEndSample = Math.max(clipStartSample + 1, Math.round(cumSec * SMOOTH_SAMPLE_RATE));
      const clipSampleCount = clipEndSample - clipStartSample;

      // Keep the music beat continuous across clips that share the same soundtrack
      if (prevTrackId !== null && prevTrackId !== clip.trackId) {
        musicStep = 0;
        musicTimeOffset = 0;
      }
      prevTrackId = clip.trackId;

      onProgress({
        fraction: Math.min(0.79, (clipStartFrame / totalFrames) * 0.8),
        label: `Preparing audio • ${clip.title}…`,
        done: false,
      });

      // Preload voiceover & render exact, sample-accurate clip audio offline (zero dips, zero skips!)
      await soundEngine.loadClip(i);
      const audioResult = await soundEngine.renderClipAudioPcm16({
        clipIndex: i,
        sampleCount: clipSampleCount,
        sampleRate: SMOOTH_SAMPLE_RATE,
        musicStepStart: musicStep,
        musicTimeOffset,
      });
      musicStep = audioResult.nextMusicStep;
      musicTimeOffset = audioResult.nextMusicTimeOffset;

      // Upload clip PCM in <= 3 MB chunks and immediately release memory for mobile stability
      const pcm = audioResult.pcm;
      for (let off = 0; off < pcm.byteLength; off += AUDIO_CHUNK_MAX_BYTES) {
        const end = Math.min(pcm.byteLength, off + AUDIO_CHUNK_MAX_BYTES);
        const slice = pcm.buffer.slice(pcm.byteOffset + off, pcm.byteOffset + end) as ArrayBuffer;
        const seq = audioSeq;
        await postBinaryWithRetry(
          `/api/smooth-mp4/audio?jobId=${encodeURIComponent(jobId)}&seq=${seq}`,
          slice,
          signal,
          'Failed to upload audio chunk'
        );
        audioSeq++;
      }

      // Render every single frame deterministically at exact 30 fps timestamps
      for (let f = clipStartFrame; f < clipEndFrame; f++) {
        if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
        const offsetSec = Math.min(clip.duration, (f - clipStartFrame) / SMOOTH_FPS);
        voiceAmp = soundEngine.computeClipVoiceAmplitude(i, offsetSec, voiceAmp);

        exportCtx.setTransform(EXPORT_SCALE, 0, 0, EXPORT_SCALE, 0, 0);
        renderVideoFrame(exportCtx, {
          clipIndex: i,
          offsetSec,
          globalTimeSec: CLIP_OFFSETS[i] + offsetSec,
          voiceAmp,
          showCaptions,
        });

        // Update visible preview every 3rd frame to keep phone GPUs cool & responsive
        if (f % 3 === 0 || f === clipEndFrame - 1) {
          ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
          ctx.drawImage(exportCanvas, 0, 0, CANVAS_W, CANVAS_H);
        }

        const jpeg = await canvasToJpegBytes(exportCanvas, 0.85);
        if (
          frameBatch.length > 0 &&
          (frameBatchBytes + 4 + jpeg.byteLength > FRAME_BATCH_MAX_BYTES ||
            frameBatch.length >= FRAME_BATCH_MAX_COUNT)
        ) {
          await flushFrameBatch();
        }
        frameBatch.push(jpeg);
        frameBatchBytes += 4 + jpeg.byteLength;

        const doneFrames = f + 1;
        const pct = Math.min(100, Math.round((doneFrames / totalFrames) * 100));
        if (f % 2 === 0 || f === clipEndFrame - 1) {
          onProgress({
            fraction: Math.min(0.8, (doneFrames / totalFrames) * 0.8),
            label: `Rendering smooth 1080p • ${clip.title} (${doneFrames}/${totalFrames} • ${pct}%)`,
            done: false,
          });
          // Yield to UI event loop so Android Chrome stays responsive & Cancel works instantly
          await new Promise((r) => setTimeout(r, 0));
        }
      }
    }

    await flushFrameBatch();

    onProgress({
      fraction: 0.81,
      label: 'Finalizing smooth 1080p MP4…',
      done: false,
    });

    const finRes = await fetch(`/api/smooth-mp4/finish?jobId=${encodeURIComponent(jobId)}`, {
      method: 'POST',
      signal,
    });
    if (!finRes.ok) {
      throw new Error(await readErrorMessage(finRes, 'Failed to finalize smooth MP4'));
    }

    // Poll until H.264 video flush & AAC audio mux complete
    while (true) {
      if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
      await new Promise((r) => setTimeout(r, 800));
      const statusRes = await fetch(`/api/convert-mp4/status?jobId=${encodeURIComponent(jobId)}`, {
        signal,
      });
      if (!statusRes.ok) {
        throw new Error(await readErrorMessage(statusRes, 'Failed to check MP4 encoding status'));
      }
      const st = (await statusRes.json()) as {
        status: 'uploading' | 'encoding' | 'done' | 'error';
        stage?: string;
        encodedSec?: number;
        fileSize?: number;
        error?: string;
      };
      if (st.status === 'done') {
        if (!st.fileSize || st.fileSize <= 0) {
          throw new Error('Encoded MP4 file is empty.');
        }
        const baseUrl = `/api/convert-mp4/download/${encodeURIComponent(jobId)}/${encodeURIComponent(downloadName)}`;
        const mp4Blob = await fetchMp4AsBlob({
          baseUrl,
          fileSize: st.fileSize,
          signal,
          onProgress,
        });
        finishedCleanly = true;
        void fetch(`/api/convert-mp4/cancel?jobId=${encodeURIComponent(jobId)}`, {
          method: 'POST',
        }).catch(() => {});

        const blobUrl = URL.createObjectURL(mp4Blob);
        const mb = (mp4Blob.size / (1024 * 1024)).toFixed(1);
        onProgress({
          fraction: 1,
          label: `Smooth 1080p MP4 ready (${mb} MB)! Tap Save 1080p MP4 below.`,
          done: true,
          downloadUrl: blobUrl,
          previewUrl: blobUrl,
          filename: downloadName,
          sizeBytes: mp4Blob.size,
        });
        return;
      }
      if (st.status === 'error') {
        throw new Error(st.error || 'Smooth MP4 encoding failed.');
      }
      const encPct = Math.min(99, Math.round(((st.encodedSec ?? 0) / Math.max(0.1, totalSec)) * 100));
      const stageText =
        st.stage === 'muxing-audio'
          ? `Combining audio & video… ${encPct}%`
          : `Finalizing smooth 1080p MP4… ${encPct}%`;
      onProgress({
        fraction: 0.8 + (encPct / 100) * 0.1,
        label: stageText,
        done: false,
      });
    }
  } catch (err) {
    cancelRemote();
    if (signal.aborted) {
      onProgress({ fraction: 0, label: 'Cancelled', done: true });
      return;
    }
    const message = err instanceof Error ? err.message : 'Smooth MP4 export failed.';
    onProgress({ fraction: 0, label: '', done: true, error: message });
  } finally {
    signal.removeEventListener('abort', cancelRemote);
  }
}
