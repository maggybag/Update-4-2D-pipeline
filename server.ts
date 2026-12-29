import dotenv from 'dotenv';
dotenv.config();

import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import os from 'os';
import crypto from 'crypto';
import { execFile, spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Dedicated v1beta client for Gemini 3.8 TTS models
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const STORY_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Catchy viral YouTube/TikTok storytime title' },
    tagline: { type: 'string', description: 'Short punchy subtitle under 10 words' },
    checklistTitle: { type: 'string', description: 'Header text for the notebook intro card (e.g. my morning)' },
    checklistItems: {
      type: 'array',
      items: { type: 'string' },
      description: 'Exactly 3 short uppercase checklist items (2-3 words each)',
    },
    comments: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          user: { type: 'string' },
          text: { type: 'string' },
          likes: { type: 'string' },
        },
        required: ['user', 'text', 'likes'],
      },
      description: '4 relatable viewer comments for the phone scroll scene',
    },
    scenes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Short 2-4 word scene label' },
          template: {
            type: 'string',
            enum: [
              'bus-chase',
              'bus-interior',
              'neighborhood',
              'split-screen',
              'checklist-intro',
              'bedroom-host',
              'phone-comments',
              'flashback',
              'bus-driver-pov',
              'ending-cta',
            ],
          },
          narration: {
            type: 'string',
            description: 'Spoken narration/dialogue line. Punchy, funny, relatable, conversational. 6-22 words.',
          },
          speaker: {
            type: 'string',
            enum: ['host', 'sister', 'driver', 'narrator'],
          },
          emotion: {
            type: 'string',
            enum: ['happy', 'shocked', 'panicked', 'sleepy', 'smug', 'laughing', 'zen', 'annoyed'],
          },
          camera: {
            type: 'string',
            enum: ['static', 'zoom-in', 'zoom-out', 'pan-right', 'pan-left', 'shake'],
          },
          weather: {
            type: 'string',
            enum: ['none', 'snow', 'sparkles', 'hearts', 'confetti'],
          },
          sfx: {
            type: 'string',
            enum: ['none', 'whoosh', 'knock', 'alarm', 'pop', 'flash', 'screech', 'laugh', 'ding', 'scratch'],
          },
          comicPopText: {
            type: 'string',
            description: 'Optional short comic burst text like WAIT!!!, KNOCK!, SNOOZE!, WHOA! or empty string',
          },
          leftLabel: {
            type: 'string',
            description: 'Short label for left side of split-screen (or empty string)',
          },
          rightLabel: {
            type: 'string',
            description: 'Short label for right side of split-screen (or empty string)',
          },
          flashbackLabel: {
            type: 'string',
            description: 'Short taped label for flashback scene like freshman year (or empty string)',
          },
          durationSec: {
            type: 'number',
            description: 'Recommended duration in seconds between 2.8 and 6.8',
          },
        },
        required: [
          'title',
          'template',
          'narration',
          'speaker',
          'emotion',
          'camera',
          'weather',
          'sfx',
          'comicPopText',
          'durationSec',
        ],
      },
    },
  },
  required: ['title', 'tagline', 'checklistTitle', 'checklistItems', 'comments', 'scenes'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  // Detect whether server-side ffmpeg is available for universal H.264/AAC MP4 export
  const hasFfmpeg = await new Promise<boolean>((resolve) => {
    execFile('ffmpeg', ['-version'], { timeout: 3000 }, (err) => resolve(!err));
  });

  app.get('/api/export-capabilities', (_req: Request, res: Response) => {
    res.json({ mp4Convert: hasFfmpeg });
  });

  const MAX_CHUNK_BYTES = 12 * 1024 * 1024; // 12 MB safety cap per chunk (client sends 4 MB)
  const MAX_TOTAL_BYTES = 900 * 1024 * 1024; // 900 MB total recording safety cap
  const MAX_SMOOTH_TOTAL_BYTES = 4 * 1024 * 1024 * 1024; // 4 GB streamed frame cap (piped to ffmpeg, not saved to disk)

  interface Mp4Job {
    id: string;
    mode: 'convert' | 'smooth';
    tmpIn: string;
    tmpOut: string;
    tmpVideo?: string;
    tmpAudio?: string;
    safeName: string;
    receivedBytes: number;
    status: 'uploading' | 'encoding' | 'done' | 'error';
    encodedSec: number;
    error?: string;
    proc: ReturnType<typeof spawn> | null;
    videoPipeProc?: ReturnType<typeof spawn> | null;
    videoPipeDone?: Promise<number | null>;
    videoPipeError?: string;
    nextFrameSeq?: number;
    nextAudioSeq?: number;
    frameCount?: number;
    totalFrames?: number;
    audioBytes?: number;
    fps?: number;
    sampleRate?: number;
    stage?: string;
    createdAt: number;
    updatedAt: number;
  }

  const mp4Jobs = new Map<string, Mp4Job>();

  const removeJobFiles = (job: Mp4Job) => {
    for (const f of [job.tmpIn, job.tmpOut, job.tmpVideo, job.tmpAudio]) {
      if (f) fs.promises.unlink(f).catch(() => {});
    }
  };

  const cleanupJob = (jobId: string) => {
    const job = mp4Jobs.get(jobId);
    if (!job) return;
    if (job.proc && !job.proc.killed) {
      try {
        job.proc.kill('SIGKILL');
      } catch {
        // ignore
      }
      job.proc = null;
    }
    if (job.videoPipeProc && !job.videoPipeProc.killed) {
      try {
        job.videoPipeProc.stdin?.destroy();
        job.videoPipeProc.kill('SIGKILL');
      } catch {
        // ignore
      }
      job.videoPipeProc = null;
    }
    removeJobFiles(job);
    mp4Jobs.delete(jobId);
  };

  // Sweep abandoned jobs older than 30 minutes
  setInterval(() => {
    const cutoff = Date.now() - 30 * 60 * 1000;
    for (const [id, job] of mp4Jobs.entries()) {
      if (job.updatedAt < cutoff) cleanupJob(id);
    }
  }, 5 * 60 * 1000).unref();

  const parseFfmpegTimeSec = (text: string): number | null => {
    const matches = text.match(/time=(\d+):(\d+):(\d+(?:\.\d+)?)/g);
    if (!matches || matches.length === 0) return null;
    const last = matches[matches.length - 1];
    const m = last.match(/time=(\d+):(\d+):(\d+(?:\.\d+)?)/);
    if (!m) return null;
    return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
  };

  app.post('/api/convert-mp4/start', (req: Request, res: Response) => {
    if (!hasFfmpeg) {
      res.status(501).json({ error: 'Server MP4 conversion is not available in this environment.' });
      return;
    }
    const id = crypto.randomUUID();
    const rawName = String(req.body?.filename || 'video.mp4').replace(/[^a-zA-Z0-9._-]/g, '_');
    const safeName = rawName.toLowerCase().endsWith('.mp4') ? rawName : `${rawName}.mp4`;
    const tmpIn = path.join(os.tmpdir(), `storyframe-${id}.input`);
    const tmpOut = path.join(os.tmpdir(), `storyframe-${id}.mp4`);

    fs.writeFileSync(tmpIn, Buffer.alloc(0));
    const now = Date.now();
    mp4Jobs.set(id, {
      id,
      mode: 'convert',
      tmpIn,
      tmpOut,
      safeName,
      receivedBytes: 0,
      status: 'uploading',
      encodedSec: 0,
      proc: null,
      createdAt: now,
      updatedAt: now,
    });

    res.json({ jobId: id });
  });

  app.post('/api/convert-mp4/chunk', (req: Request, res: Response) => {
    const jobId = String(req.query.jobId || '');
    const job = mp4Jobs.get(jobId);
    if (!job || job.status !== 'uploading') {
      res.status(404).json({ error: 'Upload session not found.' });
      return;
    }

    const contentLength = Number(req.headers['content-length'] || 0);
    if (contentLength > MAX_CHUNK_BYTES) {
      res.status(413).json({ error: 'Upload chunk too large.' });
      return;
    }

    job.updatedAt = Date.now();
    const ws = fs.createWriteStream(job.tmpIn, { flags: 'a' });
    let chunkBytes = 0;
    let failed = false;

    const abortChunk = (status: number, message: string) => {
      if (failed) return;
      failed = true;
      req.unpipe(ws);
      ws.destroy();
      if (!res.headersSent) res.status(status).json({ error: message });
    };

    req.on('data', (chunk: Buffer) => {
      if (failed) return;
      chunkBytes += chunk.length;
      job.receivedBytes += chunk.length;
      if (chunkBytes > MAX_CHUNK_BYTES || job.receivedBytes > MAX_TOTAL_BYTES) {
        abortChunk(413, 'Recorded video exceeds the maximum allowed upload size.');
      }
    });

    req.on('error', () => abortChunk(400, 'Upload chunk interrupted.'));
    ws.on('error', () => abortChunk(500, 'Failed to save upload chunk.'));

    req.pipe(ws);

    ws.on('finish', () => {
      if (failed) return;
      job.updatedAt = Date.now();
      res.json({ ok: true, receivedBytes: job.receivedBytes });
    });
  });

  app.post('/api/convert-mp4/finish', (req: Request, res: Response) => {
    const jobId = String(req.query.jobId || '');
    const job = mp4Jobs.get(jobId);
    if (!job) {
      res.status(404).json({ error: 'Upload session not found.' });
      return;
    }
    if (job.status === 'encoding' || job.status === 'done') {
      res.json({ ok: true, status: job.status });
      return;
    }
    if (job.receivedBytes <= 0) {
      job.status = 'error';
      job.error = 'No video data was uploaded.';
      res.status(400).json({ error: job.error });
      return;
    }

    job.status = 'encoding';
    job.updatedAt = Date.now();

    const args = [
      '-y',
      '-fflags', '+genpts',
      '-err_detect', 'ignore_err',
      '-i', job.tmpIn,
      '-vf', 'scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,scale=in_range=auto:out_range=tv,format=yuv420p',
      '-c:v', 'libx264',
      '-preset', 'veryfast',
      '-crf', '20',
      '-pix_fmt', 'yuv420p',
      '-color_range', 'tv',
      '-vsync', 'cfr',
      '-r', '30',
      '-c:a', 'aac',
      '-b:a', '192k',
      '-ar', '48000',
      '-af', 'aresample=async=1:first_pts=0',
      '-movflags', '+faststart',
      job.tmpOut,
    ];

    let stderrTail = '';
    const proc = spawn('ffmpeg', args, { stdio: ['ignore', 'ignore', 'pipe'] });
    job.proc = proc;

    proc.stderr?.on('data', (d: Buffer) => {
      const chunk = d.toString();
      stderrTail = (stderrTail + chunk).slice(-2000);
      const t = parseFfmpegTimeSec(chunk);
      if (t !== null) {
        job.encodedSec = Math.max(job.encodedSec, t);
        job.updatedAt = Date.now();
      }
    });

    proc.on('error', (err) => {
      if (!mp4Jobs.has(jobId)) return;
      job.proc = null;
      job.status = 'error';
      job.error = `Encoder failed to start: ${err.message}`;
      job.updatedAt = Date.now();
      fs.promises.unlink(job.tmpIn).catch(() => {});
    });

    proc.on('close', (code) => {
      if (!mp4Jobs.has(jobId)) return;
      job.proc = null;
      job.updatedAt = Date.now();
      fs.promises.unlink(job.tmpIn).catch(() => {});
      if (code === 0 && fs.existsSync(job.tmpOut)) {
        job.status = 'done';
      } else {
        console.error('ffmpeg convert failed:', code, stderrTail);
        const lastLine = stderrTail
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean)
          .slice(-1)[0];
        job.status = 'error';
        job.error = lastLine ? `MP4 encoding error: ${lastLine}` : `MP4 encoding failed (code ${code}).`;
      }
    });

    res.json({ ok: true, status: 'encoding' });
  });

  app.get('/api/convert-mp4/status', (req: Request, res: Response) => {
    const jobId = String(req.query.jobId || '');
    const job = mp4Jobs.get(jobId);
    if (!job) {
      res.status(404).json({ error: 'Encoding job not found.' });
      return;
    }
    let fileSize: number | undefined;
    if (job.status === 'done' && fs.existsSync(job.tmpOut)) {
      try {
        fileSize = fs.statSync(job.tmpOut).size;
      } catch {
        // ignore
      }
    }
    res.json({
      status: job.status,
      encodedSec: job.encodedSec,
      stage: job.stage,
      frameCount: job.frameCount,
      fileSize,
      error: job.error,
    });
  });

  // Helper to collect raw binary body safely with size limit
  const readRawBody = (req: Request, maxBytes: number): Promise<Buffer> =>
    new Promise((resolve, reject) => {
      const contentLength = Number(req.headers['content-length'] || 0);
      if (contentLength > maxBytes) {
        reject(Object.assign(new Error('Upload chunk too large.'), { status: 413 }));
        return;
      }
      const chunks: Buffer[] = [];
      let total = 0;
      let done = false;
      req.on('data', (chunk: Buffer) => {
        if (done) return;
        total += chunk.length;
        if (total > maxBytes) {
          done = true;
          reject(Object.assign(new Error('Upload chunk too large.'), { status: 413 }));
          req.destroy();
          return;
        }
        chunks.push(chunk);
      });
      req.on('end', () => {
        if (done) return;
        done = true;
        resolve(Buffer.concat(chunks));
      });
      req.on('error', () => {
        if (done) return;
        done = true;
        reject(Object.assign(new Error('Upload chunk interrupted.'), { status: 400 }));
      });
    });

  // Smooth zero-skip 1080p MP4 pipeline: accepts deterministic JPEG frame batches piped
  // straight into a persistent H.264 ffmpeg process + raw s16le stereo PCM audio chunks.
  app.post('/api/smooth-mp4/start', (req: Request, res: Response) => {
    if (!hasFfmpeg) {
      res.status(501).json({ error: 'Server MP4 conversion is not available in this environment.' });
      return;
    }
    const id = crypto.randomUUID();
    const rawName = String(req.body?.filename || 'video.mp4').replace(/[^a-zA-Z0-9._-]/g, '_');
    const safeName = rawName.toLowerCase().endsWith('.mp4') ? rawName : `${rawName}.mp4`;
    const fps = Math.max(15, Math.min(60, Math.round(Number(req.body?.fps) || 30)));
    const sampleRate = Math.max(24000, Math.min(48000, Math.round(Number(req.body?.sampleRate) || 48000)));
    const totalFrames = Math.max(0, Math.round(Number(req.body?.totalFrames) || 0));

    const tmpIn = path.join(os.tmpdir(), `storyframe-${id}.input`);
    const tmpVideo = path.join(os.tmpdir(), `storyframe-${id}.video.mp4`);
    const tmpAudio = path.join(os.tmpdir(), `storyframe-${id}.audio.pcm`);
    const tmpOut = path.join(os.tmpdir(), `storyframe-${id}.mp4`);

    fs.writeFileSync(tmpAudio, Buffer.alloc(0));

    const videoArgs = [
      '-y',
      '-f', 'image2pipe',
      '-vcodec', 'mjpeg',
      '-framerate', String(fps),
      '-i', 'pipe:0',
      '-vf', 'scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,scale=in_range=auto:out_range=tv,format=yuv420p',
      '-c:v', 'libx264',
      '-preset', 'veryfast',
      '-crf', '19',
      '-pix_fmt', 'yuv420p',
      '-color_range', 'tv',
      '-vsync', 'cfr',
      '-r', String(fps),
      '-an',
      tmpVideo,
    ];

    let stderrTail = '';
    const videoProc = spawn('ffmpeg', videoArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
    const now = Date.now();
    const job: Mp4Job = {
      id,
      mode: 'smooth',
      tmpIn,
      tmpVideo,
      tmpAudio,
      tmpOut,
      safeName,
      receivedBytes: 0,
      status: 'uploading',
      encodedSec: 0,
      proc: null,
      videoPipeProc: videoProc,
      nextFrameSeq: 0,
      nextAudioSeq: 0,
      frameCount: 0,
      totalFrames,
      audioBytes: 0,
      fps,
      sampleRate,
      stage: 'receiving',
      createdAt: now,
      updatedAt: now,
    };

    videoProc.stdin?.on('error', (err) => {
      if (!job.videoPipeError) {
        job.videoPipeError = `Video encoder stream closed: ${err.message}`;
      }
    });

    videoProc.stderr?.on('data', (d: Buffer) => {
      const chunk = d.toString();
      stderrTail = (stderrTail + chunk).slice(-2000);
      const t = parseFfmpegTimeSec(chunk);
      if (t !== null) {
        job.encodedSec = Math.max(job.encodedSec, t);
        job.updatedAt = Date.now();
      }
    });

    job.videoPipeDone = new Promise<number | null>((resolve) => {
      videoProc.on('error', (err) => {
        job.videoPipeError = `Video encoder failed to start: ${err.message}`;
        resolve(null);
      });
      videoProc.on('close', (code) => {
        if (code !== 0 && !job.videoPipeError) {
          const lastLine = stderrTail
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean)
            .slice(-1)[0];
          job.videoPipeError = lastLine
            ? `Video encoding error: ${lastLine}`
            : `Video encoding failed (code ${code}).`;
        }
        job.videoPipeProc = null;
        resolve(code);
      });
    });

    mp4Jobs.set(id, job);
    res.json({ jobId: id });
  });

  app.post('/api/smooth-mp4/frames', async (req: Request, res: Response) => {
    const jobId = String(req.query.jobId || '');
    const seq = Number(req.query.seq);
    const job = mp4Jobs.get(jobId);
    if (!job || job.mode !== 'smooth' || job.status !== 'uploading') {
      res.status(404).json({ error: 'Smooth export session not found.' });
      return;
    }
    if (!Number.isInteger(seq) || seq < 0) {
      res.status(400).json({ error: 'Invalid frame batch sequence number.' });
      return;
    }

    const expected = job.nextFrameSeq ?? 0;
    if (seq < expected) {
      res.json({ ok: true, duplicate: true, frameCount: job.frameCount ?? 0, nextFrameSeq: expected });
      return;
    }
    if (seq > expected) {
      res.status(409).json({ error: 'Out-of-order frame batch.', expectedSeq: expected });
      return;
    }

    if (job.videoPipeError || !job.videoPipeProc?.stdin || job.videoPipeProc.stdin.destroyed) {
      res.status(500).json({ error: job.videoPipeError || 'Video encoder is no longer accepting frames.' });
      return;
    }

    try {
      const buf = await readRawBody(req, MAX_CHUNK_BYTES);
      job.receivedBytes += buf.length;
      if (job.receivedBytes > MAX_SMOOTH_TOTAL_BYTES) {
        res.status(413).json({ error: 'Export data exceeds the maximum allowed upload size.' });
        return;
      }

      // Parse length-prefixed JPEG frames: [uint32 LE byteLength][JPEG bytes]...
      const frames: Buffer[] = [];
      let offset = 0;
      while (offset < buf.length) {
        if (offset + 4 > buf.length) {
          res.status(400).json({ error: 'Truncated frame batch header.' });
          return;
        }
        const len = buf.readUInt32LE(offset);
        offset += 4;
        if (len < 64 || len > 10 * 1024 * 1024 || offset + len > buf.length) {
          res.status(400).json({ error: 'Invalid frame payload inside batch.' });
          return;
        }
        const frame = buf.subarray(offset, offset + len);
        if (frame[0] !== 0xff || frame[1] !== 0xd8) {
          res.status(400).json({ error: 'Uploaded frame is not a valid JPEG image.' });
          return;
        }
        frames.push(frame);
        offset += len;
      }

      const stdin = job.videoPipeProc.stdin;
      for (const frame of frames) {
        if (job.videoPipeError || stdin.destroyed) {
          res.status(500).json({ error: job.videoPipeError || 'Video encoder stream closed early.' });
          return;
        }
        const ok = stdin.write(frame);
        if (!ok) {
          await new Promise<void>((resolve, reject) => {
            const onDrain = () => {
              cleanup();
              resolve();
            };
            const onErr = (err: Error) => {
              cleanup();
              reject(err);
            };
            const onClose = () => {
              cleanup();
              resolve();
            };
            const cleanup = () => {
              stdin.off('drain', onDrain);
              stdin.off('error', onErr);
              stdin.off('close', onClose);
            };
            stdin.once('drain', onDrain);
            stdin.once('error', onErr);
            stdin.once('close', onClose);
          });
        }
      }

      job.nextFrameSeq = expected + 1;
      job.frameCount = (job.frameCount ?? 0) + frames.length;
      job.updatedAt = Date.now();
      res.json({ ok: true, frameCount: job.frameCount, nextFrameSeq: job.nextFrameSeq });
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status || 500;
      const message = err instanceof Error ? err.message : 'Failed to process frame batch.';
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/smooth-mp4/audio', async (req: Request, res: Response) => {
    const jobId = String(req.query.jobId || '');
    const seq = Number(req.query.seq);
    const job = mp4Jobs.get(jobId);
    if (!job || job.mode !== 'smooth' || job.status !== 'uploading' || !job.tmpAudio) {
      res.status(404).json({ error: 'Smooth export session not found.' });
      return;
    }
    if (!Number.isInteger(seq) || seq < 0) {
      res.status(400).json({ error: 'Invalid audio chunk sequence number.' });
      return;
    }

    const expected = job.nextAudioSeq ?? 0;
    if (seq < expected) {
      res.json({ ok: true, duplicate: true, audioBytes: job.audioBytes ?? 0, nextAudioSeq: expected });
      return;
    }
    if (seq > expected) {
      res.status(409).json({ error: 'Out-of-order audio chunk.', expectedSeq: expected });
      return;
    }

    try {
      const buf = await readRawBody(req, MAX_CHUNK_BYTES);
      if (buf.length % 4 !== 0) {
        res.status(400).json({ error: 'Audio PCM chunk must be aligned to 16-bit stereo samples.' });
        return;
      }
      job.receivedBytes += buf.length;
      if (job.receivedBytes > MAX_SMOOTH_TOTAL_BYTES) {
        res.status(413).json({ error: 'Export data exceeds the maximum allowed upload size.' });
        return;
      }
      await fs.promises.appendFile(job.tmpAudio, buf);
      job.audioBytes = (job.audioBytes ?? 0) + buf.length;
      job.nextAudioSeq = expected + 1;
      job.updatedAt = Date.now();
      res.json({ ok: true, audioBytes: job.audioBytes, nextAudioSeq: job.nextAudioSeq });
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status || 500;
      const message = err instanceof Error ? err.message : 'Failed to save audio chunk.';
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/smooth-mp4/finish', (req: Request, res: Response) => {
    const jobId = String(req.query.jobId || '');
    const job = mp4Jobs.get(jobId);
    if (!job || job.mode !== 'smooth' || !job.tmpVideo || !job.tmpAudio) {
      res.status(404).json({ error: 'Smooth export session not found.' });
      return;
    }
    if (job.status === 'encoding' || job.status === 'done') {
      res.json({ ok: true, status: job.status });
      return;
    }
    if ((job.frameCount ?? 0) <= 0) {
      job.status = 'error';
      job.error = 'No video frames were rendered.';
      res.status(400).json({ error: job.error });
      return;
    }

    job.status = 'encoding';
    job.stage = 'finalizing-video';
    job.updatedAt = Date.now();

    void (async () => {
      try {
        if (job.videoPipeProc?.stdin && !job.videoPipeProc.stdin.destroyed) {
          job.videoPipeProc.stdin.end();
        }
        const vCode = job.videoPipeDone ? await job.videoPipeDone : 0;
        if (!mp4Jobs.has(jobId)) return;
        if (vCode !== 0 || job.videoPipeError || !fs.existsSync(job.tmpVideo!)) {
          throw new Error(job.videoPipeError || `Video encoding failed (code ${vCode}).`);
        }

        job.stage = 'muxing-audio';
        job.updatedAt = Date.now();
        const sampleRate = job.sampleRate ?? 48000;
        const hasAudio = (job.audioBytes ?? 0) > 0 && fs.existsSync(job.tmpAudio!);

        const muxArgs = hasAudio
          ? [
              '-y',
              '-i', job.tmpVideo!,
              '-f', 's16le',
              '-ar', String(sampleRate),
              '-ac', '2',
              '-i', job.tmpAudio!,
              '-map', '0:v:0',
              '-map', '1:a:0',
              '-c:v', 'copy',
              '-c:a', 'aac',
              '-b:a', '192k',
              '-ar', '48000',
              '-af', 'aresample=async=1:first_pts=0',
              '-movflags', '+faststart',
              job.tmpOut,
            ]
          : [
              '-y',
              '-i', job.tmpVideo!,
              '-c:v', 'copy',
              '-movflags', '+faststart',
              job.tmpOut,
            ];

        await new Promise<void>((resolve, reject) => {
          let stderrTail = '';
          const muxProc = spawn('ffmpeg', muxArgs, { stdio: ['ignore', 'ignore', 'pipe'] });
          job.proc = muxProc;
          muxProc.stderr?.on('data', (d: Buffer) => {
            const chunk = d.toString();
            stderrTail = (stderrTail + chunk).slice(-2000);
            const t = parseFfmpegTimeSec(chunk);
            if (t !== null) {
              job.encodedSec = Math.max(job.encodedSec, t);
              job.updatedAt = Date.now();
            }
          });
          muxProc.on('error', (err) => {
            job.proc = null;
            reject(new Error(`Audio mux failed to start: ${err.message}`));
          });
          muxProc.on('close', (code) => {
            job.proc = null;
            if (code === 0 && fs.existsSync(job.tmpOut)) {
              resolve();
            } else {
              console.error('ffmpeg smooth mux failed:', code, stderrTail);
              const lastLine = stderrTail
                .split(/\r?\n/)
                .map((l) => l.trim())
                .filter(Boolean)
                .slice(-1)[0];
              reject(new Error(lastLine ? `MP4 mux error: ${lastLine}` : `MP4 mux failed (code ${code}).`));
            }
          });
        });

        if (!mp4Jobs.has(jobId)) return;
        fs.promises.unlink(job.tmpVideo!).catch(() => {});
        fs.promises.unlink(job.tmpAudio!).catch(() => {});
        job.status = 'done';
        job.stage = 'done';
        job.updatedAt = Date.now();
      } catch (err: unknown) {
        if (!mp4Jobs.has(jobId)) return;
        fs.promises.unlink(job.tmpVideo!).catch(() => {});
        fs.promises.unlink(job.tmpAudio!).catch(() => {});
        job.status = 'error';
        job.error = err instanceof Error ? err.message : 'Smooth MP4 encoding failed.';
        job.updatedAt = Date.now();
      }
    })();

    res.json({ ok: true, status: 'encoding' });
  });

  const sendConvertedMp4 = (jobId: string, req: Request, res: Response) => {
    const job = mp4Jobs.get(jobId);
    if (!job || job.status !== 'done' || !fs.existsSync(job.tmpOut)) {
      res.status(404).json({ error: 'Converted MP4 is not ready.' });
      return;
    }

    fs.stat(job.tmpOut, (err, stats) => {
      if (err) {
        cleanupJob(jobId);
        res.status(500).json({ error: 'Failed to read converted MP4.' });
        return;
      }

      const isInline = req.query.inline === '1';
      const disp = isInline ? 'inline' : 'attachment';
      const encodedName = encodeURIComponent(job.safeName);

      res.setHeader('Content-Type', 'video/mp4');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Content-Disposition', `${disp}; filename="${job.safeName}"; filename*=UTF-8''${encodedName}`);

      // Explicit query-param byte-slice support (works even when proxies strip Range headers)
      const qStart = req.query.start !== undefined ? Number(req.query.start) : NaN;
      const qEnd = req.query.end !== undefined ? Number(req.query.end) : NaN;
      if (Number.isFinite(qStart) && Number.isFinite(qEnd)) {
        const start = Math.max(0, Math.floor(qStart));
        const end = Math.min(stats.size - 1, Math.floor(qEnd));
        if (start <= end && start < stats.size) {
          res.status(200);
          res.setHeader('Content-Range', `bytes ${start}-${end}/${stats.size}`);
          res.setHeader('Content-Length', String(end - start + 1));
          const rs = fs.createReadStream(job.tmpOut, { start, end });
          rs.on('error', () => {
            if (!res.headersSent) res.status(500).end();
            else res.end();
          });
          rs.pipe(res);
          job.updatedAt = Date.now();
          return;
        }
        res.status(416).json({ error: 'Requested byte range is invalid.' });
        return;
      }

      // Standard HTTP Range support
      const range = req.headers.range;
      if (range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (match) {
          const start = match[1] ? parseInt(match[1], 10) : 0;
          const end = match[2] ? parseInt(match[2], 10) : stats.size - 1;
          if (start >= 0 && start <= end && end < stats.size) {
            res.status(206);
            res.setHeader('Content-Range', `bytes ${start}-${end}/${stats.size}`);
            res.setHeader('Content-Length', String(end - start + 1));
            const rs = fs.createReadStream(job.tmpOut, { start, end });
            rs.on('error', () => {
              if (!res.headersSent) res.status(500).end();
              else res.end();
            });
            rs.pipe(res);
            job.updatedAt = Date.now();
            return;
          }
        }
      }

      res.setHeader('Content-Length', String(stats.size));
      job.updatedAt = Date.now();
      const rs = fs.createReadStream(job.tmpOut);
      rs.on('error', () => {
        cleanupJob(jobId);
        if (!res.headersSent) res.status(500).end();
        else res.end();
      });
      rs.pipe(res);
    });
  };

  // URL path ends explicitly in .mp4 so Android/iOS Chrome always recognizes it as an MP4 video
  app.get('/api/convert-mp4/download/:jobId/:filename', (req: Request, res: Response) => {
    sendConvertedMp4(String(req.params.jobId || ''), req, res);
  });

  app.get('/api/convert-mp4/download', (req: Request, res: Response) => {
    sendConvertedMp4(String(req.query.jobId || ''), req, res);
  });

  app.post('/api/convert-mp4/cancel', (req: Request, res: Response) => {
    const jobId = String(req.query.jobId || '');
    if (jobId) cleanupJob(jobId);
    res.json({ ok: true });
  });

  app.post('/api/generate-story', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(400).json({ error: 'GEMINI_API_KEY is not configured in Secrets.' });
        return;
      }

      const {
        idea = '',
        theme = 'winter-dusk',
        pacing = 'viral',
        sceneCount = 9,
        channelName = "Lily's Teen Tips",
        hostName = 'Lily',
        costarName = 'Maya',
      } = req.body || {};

      const cleanIdea = String(idea).trim().slice(0, 600);
      if (!cleanIdea) {
        res.status(400).json({ error: 'Please enter a story idea first.' });
        return;
      }

      const targetScenes = Math.max(6, Math.min(12, Number(sceneCount) || 9));
      const pacingGuide =
        pacing === 'fast'
          ? 'Ultra-punchy, snappy 3–4 second cuts like a viral TikTok/Shorts hook.'
          : pacing === 'mini'
            ? 'Rich storytelling beats with comedic timing, 4–6 second scenes.'
            : 'Balanced YouTube storytime pacing, high retention 3.5–5.5 second scenes.';

      const systemInstruction = `You are a top viral 2D animated storytime director & comedy writer (think relatable high-energy animated teen/lifestyle storytelling with cold-open hooks, torn-paper split-screen comparisons, notebook checklist intros, cozy bedroom talking-head segments, scrolling phone comments, and retro film-strip flashbacks).

Rules:
1. Write exactly ${targetScenes} scenes that flow as ONE hilarious, cohesive, high-retention episode.
2. Start Scene 1 with an irresistible COLD OPEN action hook (use "bus-chase" or "bus-interior") and dramatic urgency.
3. Include at least ONE "split-screen" comparison scene contrasting ${hostName} (composed/ironic) vs ${costarName} (pure chaos).
4. Include ONE "checklist-intro" title card early (around scene 3 or 4) with a punchy narration line introducing ${channelName}.
5. Include ONE "bedroom-host" talking-head scene and ONE "phone-comments" viewer-comment overlay scene.
6. Include ONE "flashback" scene (with flashbackLabel like "freshman year" or "3 hours earlier") and ONE "bus-driver-pov" or punchline reveal.
7. End with "ending-cta" inviting viewers to comment or watch part 2.
8. Keep narration snappy, spoken naturally, funny, and under 22 words per scene so animated lip-sync and word-by-word captions feel crisp.
9. Theme mood: ${theme}. Pacing: ${pacingGuide}.
10. Host name: ${hostName}. Co-star/sibling/bestie name: ${costarName}. Channel name: ${channelName}.
11. Return ONLY valid JSON matching the requested schema.`;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Create an engaging animated storytime episode based on this premise:\n"${cleanIdea}"`,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: STORY_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'The model returned an empty script. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to generate episode script.';
      console.error('Story generation error:', message);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/generate-voice', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(400).json({ error: 'GEMINI_API_KEY is not configured in Secrets.' });
        return;
      }

      const { text = '', speaker = 'host', emotion = 'happy' } = req.body || {};
      const cleanText = String(text).trim().slice(0, 500);
      if (!cleanText) {
        res.status(400).json({ error: 'Narration text is required.' });
        return;
      }

      // Distinct expressive voices matching each character role
      const voiceBySpeaker: Record<string, string> = {
        host: 'Kore',
        sister: 'Zephyr',
        driver: 'Charon',
        narrator: 'Puck',
      };

      const styleByRoleAndEmotion: Record<string, string> = {
        panicked: 'Breathless, panicked, comedic urgency, yelling slightly',
        shocked: 'Wide-eyed disbelief, dramatic gasping tone, expressive',
        sleepy: 'Groggy, half-asleep, slow yawning cadence',
        smug: 'Confident, playful, slightly sarcastic smirk in voice',
        laughing: 'Bright, bubbly, chuckling while speaking',
        zen: 'Serene, exaggeratedly calm meditation voice',
        annoyed: 'Deadpan, dry, tired comedy sigh',
        happy: 'Upbeat, friendly, energetic YouTube storytime narrator',
      };

      const voice = voiceBySpeaker[String(speaker)] || 'Kore';
      const emotionStyle = styleByRoleAndEmotion[String(emotion)] || styleByRoleAndEmotion.happy;
      const roleHint =
        speaker === 'sister'
          ? 'Younger sister, energetic and chaotic. '
          : speaker === 'driver'
            ? 'Dry, weary school bus driver with deadpan timing. '
            : 'Relatable animated storytime host. ';

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: cleanText,
            annotations: [
              {
                type: 'speech_metadata',
                style: `${roleHint}${emotionStyle}`,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: 'en-US',
              voice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({ error: 'Voice generator returned no audio data.' });
        return;
      }

      res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
        voice,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to generate voiceover.';
      console.error('Voice generation error:', message);
      res.status(500).json({ error: message });
    }
  });

  // Vite middleware in dev; static dist serving in production
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.join(__dirname, 'dist'));
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StoryFrame Studio running on http://localhost:${PORT}`);
  });
}

startServer();
