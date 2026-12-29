import { drawAmbientSparkles, drawAtmosphereVeil, drawBackground, drawBackgroundLife, drawForeground, drawVignette } from './backgrounds';
import { drawBrollFrame, drawSelfiePreview } from './broll';
import { drawCharacter, INK, SPEAKER_META } from './characters';
import { drawIllustratedIcon, drawOverlay, drawPopups, drawPropShowcase } from './overlays';
import { CLIPS } from './storyboard';
import { CalloutCardSpec, ClipSpec, Shot, SpeakerId, SubtitleCue } from './types';

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
}

export function findActiveShot(clip: ClipSpec, offsetSec: number): Shot {
  for (let i = clip.shots.length - 1; i >= 0; i--) {
    if (offsetSec >= clip.shots[i].start) return clip.shots[i];
  }
  return clip.shots[0];
}

export function findActiveSubtitle(clip: ClipSpec, offsetSec: number): SubtitleCue | null {
  for (const cue of clip.subtitles) {
    if (offsetSec >= cue.start && offsetSec < cue.end) return cue;
  }
  return null;
}

function easeOutBack(x: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const t = Math.max(0, Math.min(1, x));
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

// High-contrast Ava-style rounded corner badge (white sticker rim + coral/charcoal pill)
function drawTimeTag(ctx: CanvasRenderingContext2D, text: string, elapsed: number) {
  const pop = easeOutBack(Math.min(1, elapsed / 0.28));
  const upper = text.toUpperCase();
  const isHot = upper.includes('TEASER') || upper.includes('FLASHBACK') || upper.includes('HOOK') || upper.includes('TRAP') || upper.includes('TWIST') || upper.includes('MONDAY');
  const isGlow = upper.includes('SUNSET') || upper.includes('RECAP') || upper.includes('RULES') || upper.includes('FINALE') || upper.includes('RESPECT');
  const isRain = upper.includes('TRICK') || upper.includes('RINK') || upper.includes('COURTYARD') || upper.includes('QUIET');
  const fill = isHot ? '#D63868' : isGlow ? '#D85A8B' : isRain ? '#4C3D8F' : '#262033';

  ctx.save();
  ctx.font = '800 13px "JetBrains Mono", monospace';
  const tw = ctx.measureText(text).width;
  const pw = tw + 30;
  const ph = 32;
  const x = CANVAS_W - pw - 26;
  const y = 22;

  ctx.translate(x + pw / 2, y + ph / 2);
  ctx.scale(0.86 + 0.14 * pop, 0.86 + 0.14 * pop);
  ctx.translate(-pw / 2, -ph / 2);

  // Soft ambient drop shadow
  ctx.fillStyle = 'rgba(18, 12, 26, 0.24)';
  ctx.beginPath();
  ctx.roundRect(0, 4, pw, ph, ph / 2);
  ctx.fill();

  // Crisp white sticker border + color-coded pill fill
  ctx.fillStyle = fill;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(0, 0, pw, ph, ph / 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, pw / 2, ph / 2 + 0.5);
  ctx.restore();
}

// Crisp white-bordered side-anchored Polaroid callout card (never covers the character's face)
function drawCalloutCard(
  ctx: CanvasRenderingContext2D,
  card: CalloutCardSpec,
  shotElapsed: number,
  globalTimeSec: number
) {
  const startAt = card.at ?? 0.12;
  const dt = shotElapsed - startAt;
  if (dt < 0) return;
  if (card.until !== undefined && shotElapsed > card.until + 0.25) return;

  const enter = easeOutBack(Math.min(1, dt / 0.34));
  const exitAlpha =
    card.until !== undefined && shotElapsed > card.until
      ? Math.max(0, 1 - (shotElapsed - card.until) / 0.25)
      : 1;
  if (exitAlpha <= 0.02) return;

  const side = card.side ?? 'left';
  const cw = 214;
  const ch = card.subtitle ? 228 : 206;
  const targetX = side === 'left' ? 42 : CANVAS_W - cw - 42;
  const slideOffset = (1 - Math.min(1, dt / 0.34)) * (side === 'left' ? -110 : 110);
  const idleFloat = Math.sin(globalTimeSec * 2.2) * 3;
  const cx = targetX + slideOffset;
  const cy = 128 + idleFloat;
  const tilt = card.tilt ?? (side === 'left' ? -0.045 : 0.045);
  const accent = card.accent ?? '#E64B6A';

  ctx.save();
  ctx.globalAlpha = exitAlpha;
  ctx.translate(cx + cw / 2, cy + ch / 2);
  ctx.rotate(tilt);
  ctx.scale(0.88 + 0.12 * enter, 0.88 + 0.12 * enter);
  ctx.translate(-cw / 2, -ch / 2);

  // Soft shadow
  ctx.fillStyle = 'rgba(20, 12, 26, 0.24)';
  ctx.beginPath();
  ctx.roundRect(6, 10, cw, ch, 18);
  ctx.fill();

  // Crisp white Polaroid frame
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = 'rgba(75, 36, 53, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(0, 0, cw, ch, 18);
  ctx.fill();
  ctx.stroke();

  // Soft tinted inner artwork square
  const artBg =
    card.variant === 'recap'
      ? '#FFF2F6'
      : accent === '#4F9A66'
        ? '#EEF9F1'
        : accent === '#4E7BB5'
          ? '#EEF5FF'
          : '#FFF4F7';
  ctx.fillStyle = artBg;
  ctx.beginPath();
  ctx.roundRect(12, 12, cw - 24, 122, 12);
  ctx.fill();

  if (card.icon) {
    ctx.save();
    ctx.translate(cw / 2, 72);
    ctx.scale(1.08, 1.08);
    drawIllustratedIcon(ctx, card.icon, globalTimeSec);
    if (card.crossed) {
      ctx.strokeStyle = '#E03E52';
      ctx.lineWidth = 7.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.moveTo(-26, 26);
      ctx.lineTo(26, -26);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Title + optional tiny subtitle below the art
  ctx.fillStyle = '#241D2E';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 20px "Bricolage Grotesque", sans-serif';
  ctx.fillText(card.title, cw / 2, card.subtitle ? 158 : 164);

  if (card.subtitle) {
    ctx.fillStyle = '#6D6478';
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(card.subtitle, cw / 2, 182);
  }

  // Bold pill badge overlapping the bottom edge (classic Ava-style context tag!)
  ctx.font = '800 11px "JetBrains Mono", monospace';
  const bw = Math.min(cw - 16, ctx.measureText(card.badge).width + 26);
  const bh = 25;
  const bx = (cw - bw) / 2;
  const by = ch - 13;
  ctx.fillStyle = accent;
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, bh / 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(card.badge, cw / 2, by + bh / 2 + 0.5);
  ctx.restore();
}

function drawFilmstripBorder(ctx: CanvasRenderingContext2D) {
  // Subtle warm nostalgic cinema memory wash (no distracting sprocket bars!)
  ctx.save();
  ctx.fillStyle = 'rgba(170, 128, 88, 0.16)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // Subtle letterbox cinema bars top/bottom during flashbacks for movie feel
  ctx.fillStyle = 'rgba(24, 14, 22, 0.72)';
  ctx.fillRect(0, 0, CANVAS_W, 38);
  ctx.fillRect(0, CANVAS_H - 38, CANVAS_W, 38);
  ctx.restore();
}

// Split a subtitle line into crisp 3-5 word phrases breaking cleanly at punctuation
function splitCaptionPhrases(text: string): string[][] {
  const words = text.split(/\s+/).filter(Boolean);
  const phrases: string[][] = [];
  let cur: string[] = [];
  let curChars = 0;

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const nextChars = curChars + (cur.length > 0 ? 1 : 0) + w.length;
    const endsPunct = /[.!?,;:—–]$/.test(w);
    const shouldBreakBefore = cur.length >= 5 || (cur.length >= 3 && nextChars > 28);

    if (shouldBreakBefore) {
      phrases.push(cur);
      cur = [w];
      curChars = w.length;
    } else {
      cur.push(w);
      curChars = nextChars;
    }

    if (endsPunct && cur.length > 0) {
      phrases.push(cur);
      cur = [];
      curChars = 0;
    }
  }
  if (cur.length > 0) phrases.push(cur);
  return phrases;
}

const SPOKEN_TOKEN_WEIGHTS: Record<string, number> = {
  '1': 3.5, '2': 3.2, '3': 3.5, '4': 3.5, '5': 3.8,
  '6': 3.5, '8': 3.2, '10': 3.5, '12': 4.4, '14': 6.6,
  a: 3.0, b: 3.4, i: 2.8, pm: 4.5, ok: 4.5,
};

function spokenWordWeight(word: string): number {
  const bare = word.replace(/[^a-zA-Z0-9]/g, '');
  const lower = bare.toLowerCase();
  const base = SPOKEN_TOKEN_WEIGHTS[lower] ?? Math.max(2.2, bare.length);
  const pauseBonus = /[.!?]$/.test(word) ? 5.6 : /[,;:—–]$/.test(word) ? 3.2 : 0;
  return base + 1.4 + pauseBonus;
}

// High-contrast dark charcoal karaoke pill (pops cleanly on every bright or dark background!)
// spoken + current word in crisp white (#FFFFFF), upcoming words in soft muted gray.
function drawCleanCaption(ctx: CanvasRenderingContext2D, cue: SubtitleCue, offsetSec: number) {
  const phrases = splitCaptionPhrases(cue.text);
  if (phrases.length === 0) return;

  // Weight each word by real spoken syllable/digit length + punctuation pauses so timing tracks cadence naturally
  const flatWords: { word: string; phraseIdx: number; wordInPhrase: number; weight: number }[] = [];
  phrases.forEach((ph, pIdx) => {
    ph.forEach((w, wIdx) => {
      flatWords.push({
        word: w,
        phraseIdx: pIdx,
        wordInPhrase: wIdx,
        weight: spokenWordWeight(w),
      });
    });
  });

  const totalWeight = flatWords.reduce((s, x) => s + x.weight, 0);
  const dur = Math.max(0.25, cue.end - cue.start);
  const rel = Math.max(0, Math.min(dur - 0.001, offsetSec - cue.start));
  const targetWeight = (rel / dur) * totalWeight;

  let acc = 0;
  let activeFlat = flatWords[flatWords.length - 1];
  for (const fw of flatWords) {
    acc += fw.weight;
    if (targetWeight < acc) {
      activeFlat = fw;
      break;
    }
  }

  const phrase = phrases[activeFlat.phraseIdx];
  const activeIdx = activeFlat.wordInPhrase;

  ctx.save();
  const fontSize = 26;
  const spokenFont = `800 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
  const upcomingFont = `600 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
  const spaceW = 9;

  const widths = phrase.map((w, i) => {
    ctx.font = i <= activeIdx ? spokenFont : upcomingFont;
    return ctx.measureText(w).width;
  });
  const totalW = widths.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, phrase.length - 1);

  const pillW = Math.min(980, Math.max(150, totalW + 72));
  const pillH = 54;
  const bx = (CANVAS_W - pillW) / 2;
  const by = CANVAS_H - pillH - 26;

  // Soft ambient shadow
  ctx.fillStyle = 'rgba(14, 10, 20, 0.30)';
  ctx.beginPath();
  ctx.roundRect(bx, by + 5, pillW, pillH, pillH / 2);
  ctx.fill();

  // Crisp dark charcoal rounded pill (unmistakable contrast on bright pastel or dark rooms)
  ctx.fillStyle = 'rgba(28, 23, 38, 0.90)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, pillW, pillH, pillH / 2);
  ctx.fill();
  ctx.stroke();

  // Two-tone progressive text reveal
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  let curX = (CANVAS_W - totalW) / 2;
  const textY = by + pillH / 2 + 1;

  phrase.forEach((word, i) => {
    if (i <= activeIdx) {
      ctx.font = spokenFont;
      ctx.fillStyle = '#FFFFFF';
    } else {
      ctx.font = upcomingFont;
      ctx.fillStyle = 'rgba(218, 212, 228, 0.48)';
    }
    ctx.fillText(word, curX, textY);
    curX += widths[i] + spaceW;
  });

  ctx.restore();
}

// Split dialogue into crisp compact Ava-style bubble beats (max ~5 words so bubbles stay tight & punchy!)
function splitDialogueChunks(text: string): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length <= 5) return [text];
  const chunks: string[] = [];
  let cur: string[] = [];
  for (let i = 0; i < words.length; i++) {
    cur.push(words[i]);
    const endsSentence = /[.!?]$/.test(words[i]);
    const endsClause = /[,;:—–]$/.test(words[i]) && cur.length >= 2;
    const nextIsShortEnd = i === words.length - 2 && words[i + 1].length <= 5;
    if (endsSentence || endsClause || (cur.length >= 5 && !nextIsShortEnd) || cur.length >= 6) {
      chunks.push(cur.join(' '));
      cur = [];
    }
  }
  if (cur.length > 0) chunks.push(cur.join(' '));
  return chunks;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

interface HeadBox {
  id: string;
  cx: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

function boxesOverlap(ax: number, ay: number, aw: number, ah: number, b: HeadBox, pad = 12): boolean {
  return (
    ax < b.right + pad &&
    ax + aw > b.left - pad &&
    ay < b.bottom + pad &&
    ay + ah > b.top - pad
  );
}

// Compute live screen-space head bounding box for EVERY character in the shot
function getAllHeadBoxes(
  shot: Shot,
  shotProgress: number,
  focusAnchorX: number,
  focusAnchorY: number,
  screenTargetY: number,
  panX: number,
  panY: number,
  zoom: number
): HeadBox[] {
  return shot.chars.map((ch) => {
    const curX = ch.endX !== undefined ? ch.x + (ch.endX - ch.x) * shotProgress : ch.x;
    const curY = ch.endY !== undefined ? ch.y + (ch.endY - ch.y) * shotProgress : ch.y;
    const cx = CANVAS_W / 2 + panX + (curX - focusAnchorX) * zoom;
    const top = screenTargetY + panY + (curY - 512 * ch.scale - focusAnchorY) * zoom;
    const bottom = screenTargetY + panY + (curY - 345 * ch.scale - focusAnchorY) * zoom;
    const halfW = 68 * ch.scale * zoom;
    return {
      id: ch.id,
      cx,
      left: cx - halfW,
      right: cx + halfW,
      top,
      bottom,
    };
  });
}

// Match each speech bubble's subtle inner outline ring to the character's active outfit palette!
function getOutfitBubbleColor(shot: Shot, speakerId: SpeakerId): string {
  const ch = shot.chars.find((c) => c.id === speakerId);
  if (ch) {
    if (speakerId === 'momo') {
      const momoMap: Record<string, string> = {
        'boba-street': '#E85D95',
        'rink-neon': '#9E68E6',
        'stage-dance': '#F06EA6',
        'diner-chic': '#E85B74',
        'courtyard-preppy': '#3CA389',
        'cafeteria-cool': '#4396E0',
        'sunset-cozy': '#C92E52',
        pajamas: '#E85D95',
      };
      if (ch.outfit && momoMap[ch.outfit]) return momoMap[ch.outfit];
    }
    if (speakerId === 'kendra') {
      const kendraMap: Record<string, string> = {
        'kendra-boba': '#E04F7C',
        'kendra-rink': '#F73B98',
        'kendra-stage': '#E33B5B',
        'kendra-diner': '#EA8338',
        'kendra-courtyard': '#A8476A',
        'kendra-cafeteria': '#8B4CC4',
      };
      if (ch.kendraOutfit && kendraMap[ch.kendraOutfit]) return kendraMap[ch.kendraOutfit];
    }
    if (speakerId === 'tori') {
      const toriMap: Record<string, string> = {
        'boba-tori': '#C98A5B',
        'rink-tori': '#3A7CE8',
        'stage-tori': '#6E4C7A',
        'diner-tori': '#D6495C',
        'courtyard-tori': '#7E63D9',
        'cafeteria-tori': '#3AA396',
      };
      if (ch.toriOutfit && toriMap[ch.toriOutfit]) return toriMap[ch.toriOutfit];
    }
    if (speakerId === 'paige') {
      return ch.paigeOutfit === 'paige-cafe' ? '#3D708A' : '#268B86';
    }
    if (speakerId === 'janelle') {
      const janelleMap: Record<string, string> = {
        'janelle-thrift': '#D49A2A',
        'janelle-boba': '#D9785C',
        'janelle-rink': '#8E6CD9',
        'janelle-stage': '#2F8C7E',
      };
      if (ch.janelleOutfit && janelleMap[ch.janelleOutfit]) return janelleMap[ch.janelleOutfit];
    }
    if (speakerId === 'claire') return '#D99426';
    if (speakerId === 'becca') return '#8E53B8';
    if (speakerId === 'marcus') return '#2B4D8C';
    if (speakerId === 'sister') return '#8E354A';
  }
  return SPEAKER_META[speakerId]?.color ?? '#E85D95';
}

// Natural talking lip-sync blending live audio amplitude with a crisp syllable rhythm so mouths ALWAYS animate when talking!
function computeLipSync(isTalking: boolean, voiceAmp: number, globalTimeSec: number, sub: SubtitleCue | null, actingTalk = false): number {
  if (!isTalking || (!sub && !actingTalk)) return 0;
  // Combine audio RMS with a multi-harmonic speech-syllable curve
  const syllable =
    0.42 +
    0.34 * Math.sin(globalTimeSec * 15.2) +
    0.22 * Math.sin(globalTimeSec * 23.7 + 1.1) +
    0.16 * Math.cos(globalTimeSec * 9.4);
  const cadence = Math.max(0, Math.min(1, syllable));
  // Subtle micro-pauses between words feel much more alive than constant flapping
  const seed = sub ? sub.start * 3 : 1.7;
  const pauseGate = Math.sin(globalTimeSec * 5.8 + seed) > -0.78 ? 1 : 0.14;
  const driven = actingTalk ? cadence * 0.72 * pauseGate : Math.max(voiceAmp * 1.28, cadence * 0.86 * pauseGate);
  return Math.max(0, Math.min(1, driven));
}

// Crisp Ava-style white speech bubble centered directly ABOVE the talking character's head,
// with a clean centered bottom pointer tail and an outfit-matched inner colored outline ring!
function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  cue: SubtitleCue,
  offsetSec: number,
  speakerBox: HeadBox,
  allHeads: HeadBox[],
  accentColor?: string
): boolean {
  const chunks = splitDialogueChunks(cue.text);
  if (chunks.length === 0) return false;

  const totalChars = chunks.reduce((s, c) => s + c.length + 3, 0);
  const dur = Math.max(0.28, cue.end - cue.start);
  const rel = Math.max(0, Math.min(dur - 0.001, offsetSec - cue.start));
  const targetChar = (rel / dur) * totalChars;

  let acc = 0;
  let chunkIdx = chunks.length - 1;
  let chunkStartRel = 0;
  for (let i = 0; i < chunks.length; i++) {
    const w = chunks[i].length + 3;
    if (targetChar < acc + w) {
      chunkIdx = i;
      chunkStartRel = (acc / totalChars) * dur;
      break;
    }
    acc += w;
  }

  const chunkText = chunks[chunkIdx];
  const chunkElapsed = Math.max(0, rel - chunkStartRel);
  const pop = easeOutBack(Math.min(1, chunkElapsed / 0.16));

  ctx.save();
  ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
  const lines = wrapLines(ctx, chunkText, 300);
  const lineH = 27;
  const maxLineW = Math.max(...lines.map((l) => ctx.measureText(l).width), 78);
  const bw = Math.min(340, maxLineW + 38);
  const bh = lines.length * lineH + 22;

  // Tail height & exact crown anchor — sits snugly RIGHT above the talking character's head!
  const tailH = 16;
  const idealBx = speakerBox.cx - bw / 2;
  let bx = Math.max(20, Math.min(CANVAS_W - bw - 20, idealBx));
  let by = Math.max(18, speakerBox.top - bh - tailH - 4);
  let tailMode: 'bottom' | 'left' | 'right' = 'bottom';

  // Only adjust vertically if the bubble would overlap another character's face/head box
  const otherHeads = allHeads.filter((h) => h.id !== speakerBox.id);
  if (otherHeads.some((h) => boxesOverlap(bx, by, bw, bh, h, 4))) {
    const highestOtherTop = Math.min(...otherHeads.map((h) => h.top), speakerBox.top);
    const raisedY = highestOtherTop - bh - tailH - 2;
    if (raisedY >= 14) {
      by = raisedY;
    } else {
      // Tight close-up fallback: nudge slightly left/right while keeping pointer angled cleanly at the speaker
      const nudgeLeft = Math.max(20, Math.min(CANVAS_W - bw - 20, speakerBox.cx - bw * 0.72));
      const nudgeRight = Math.max(20, Math.min(CANVAS_W - bw - 20, speakerBox.cx - bw * 0.28));
      if (!otherHeads.some((h) => boxesOverlap(nudgeLeft, by, bw, bh, h, 4))) {
        bx = nudgeLeft;
      } else if (!otherHeads.some((h) => boxesOverlap(nudgeRight, by, bw, bh, h, 4))) {
        bx = nudgeRight;
      } else if (speakerBox.cx < CANVAS_W / 2 && speakerBox.right + 14 + bw <= CANVAS_W - 20) {
        bx = speakerBox.right + 14;
        by = Math.max(28, speakerBox.top - 6);
        tailMode = 'left';
      } else if (speakerBox.left - 14 - bw >= 20) {
        bx = speakerBox.left - 14 - bw;
        by = Math.max(28, speakerBox.top - 6);
        tailMode = 'right';
      }
    }
  }

  // Clamp pointer base squarely to the active speaker's crown!
  const tailBaseX =
    tailMode === 'bottom'
      ? Math.max(bx + 26, Math.min(bx + bw - 26, speakerBox.cx))
      : tailMode === 'left'
        ? bx
        : bx + bw;
  const tailTipX =
    tailMode === 'bottom'
      ? Math.max(bx + 20, Math.min(bx + bw - 20, speakerBox.cx))
      : tailMode === 'left'
        ? bx - 16
        : bx + bw + 16;
  const tailTipY =
    tailMode === 'bottom'
      ? by + bh + tailH
      : Math.max(by + 20, Math.min(by + bh - 18, speakerBox.top + 32));

  // Scale bounce from the bottom pointer tip so the bubble pops straight up out of the speaker's head!
  const anchorX = tailMode === 'bottom' ? tailTipX : bx + bw / 2;
  const anchorY = tailMode === 'bottom' ? by + bh + tailH * 0.6 : by + bh / 2;
  ctx.translate(anchorX, anchorY);
  const s = 0.84 + 0.16 * pop;
  ctx.scale(s, s);
  ctx.translate(-anchorX, -anchorY);

  const ringColor = accentColor ?? SPEAKER_META[cue.speaker]?.color ?? '#E85D95';
  const r = 16;

  const traceBubblePath = (offsetY = 0) => {
    ctx.beginPath();
    if (tailMode === 'bottom') {
      const halfBase = 10;
      const tL = Math.max(bx + r, tailBaseX - halfBase);
      const tR = Math.min(bx + bw - r, tailBaseX + halfBase);
      ctx.moveTo(bx + r, by + offsetY);
      ctx.lineTo(bx + bw - r, by + offsetY);
      ctx.quadraticCurveTo(bx + bw, by + offsetY, bx + bw, by + offsetY + r);
      ctx.lineTo(bx + bw, by + offsetY + bh - r);
      ctx.quadraticCurveTo(bx + bw, by + offsetY + bh, bx + bw - r, by + offsetY + bh);
      // Clean crisp Ava-style centered bottom pointer triangle
      ctx.lineTo(tR, by + offsetY + bh);
      ctx.lineTo(tailTipX, tailTipY + offsetY);
      ctx.lineTo(tL, by + offsetY + bh);
      ctx.lineTo(bx + r, by + offsetY + bh);
      ctx.quadraticCurveTo(bx, by + offsetY + bh, bx, by + offsetY + bh - r);
      ctx.lineTo(bx, by + offsetY + r);
      ctx.quadraticCurveTo(bx, by + offsetY, bx + r, by + offsetY);
    } else if (tailMode === 'left') {
      const ty = Math.max(by + r + 8, Math.min(by + bh - r - 8, by + bh * 0.52));
      ctx.moveTo(bx + r, by + offsetY);
      ctx.lineTo(bx + bw - r, by + offsetY);
      ctx.quadraticCurveTo(bx + bw, by + offsetY, bx + bw, by + offsetY + r);
      ctx.lineTo(bx + bw, by + offsetY + bh - r);
      ctx.quadraticCurveTo(bx + bw, by + offsetY + bh, bx + bw - r, by + offsetY + bh);
      ctx.lineTo(bx + r, by + offsetY + bh);
      ctx.quadraticCurveTo(bx, by + offsetY + bh, bx, by + offsetY + bh - r);
      ctx.lineTo(bx, ty + 9 + offsetY);
      ctx.lineTo(tailTipX, tailTipY + offsetY);
      ctx.lineTo(bx, ty - 9 + offsetY);
      ctx.lineTo(bx, by + offsetY + r);
      ctx.quadraticCurveTo(bx, by + offsetY, bx + r, by + offsetY);
    } else {
      const ty = Math.max(by + r + 8, Math.min(by + bh - r - 8, by + bh * 0.52));
      ctx.moveTo(bx + r, by + offsetY);
      ctx.lineTo(bx + bw - r, by + offsetY);
      ctx.quadraticCurveTo(bx + bw, by + offsetY, bx + bw, by + offsetY + r);
      ctx.lineTo(bx + bw, ty - 9 + offsetY);
      ctx.lineTo(tailTipX, tailTipY + offsetY);
      ctx.lineTo(bx + bw, ty + 9 + offsetY);
      ctx.lineTo(bx + bw, by + offsetY + bh - r);
      ctx.quadraticCurveTo(bx + bw, by + offsetY + bh, bx + bw - r, by + offsetY + bh);
      ctx.lineTo(bx + r, by + offsetY + bh);
      ctx.quadraticCurveTo(bx, by + offsetY + bh, bx, by + offsetY + bh - r);
      ctx.lineTo(bx, by + offsetY + r);
      ctx.quadraticCurveTo(bx, by + offsetY, bx + r, by + offsetY);
    }
    ctx.closePath();
  };

  // Subtle clean shadow so crisp white card pops against any bright or dark background
  ctx.fillStyle = 'rgba(22, 14, 30, 0.22)';
  traceBubblePath(4.5);
  ctx.fill();

  // Crisp pure-white fill + bold clean comic outline (exact Ava silhouette!)
  ctx.fillStyle = '#FFFFFF';
  traceBubblePath(0);
  ctx.fill();

  // Signature outfit-matched colored INNER outline ring (clean, vibrant, never cluttered!)
  ctx.strokeStyle = ringColor;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.roundRect(bx + 5, by + 5, bw - 10, bh - 10, Math.max(9, r - 4));
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Outer crisp ink contour drawn last so corners & triangle tip stay razor-sharp!
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.1;
  ctx.lineJoin = 'round';
  traceBubblePath(0);
  ctx.stroke();

  // Clean bold dialogue text centered inside the bubble
  ctx.fillStyle = '#18121E';
  ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const startY = by + bh / 2 - ((lines.length - 1) * lineH) / 2 + 1;
  lines.forEach((line, i) => {
    ctx.fillText(line, bx + bw / 2, startY + i * lineH);
  });

  ctx.restore();
  return true;
}

export function renderPosterFrame(ctx: CanvasRenderingContext2D, globalT = 0) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawBackground(ctx, 'boba-cafe', globalT);
  drawAtmosphereVeil(ctx, 'boba-cafe', globalT);
  drawBackgroundLife(ctx, 'boba-cafe', globalT, false);
  drawAmbientSparkles(ctx, globalT, true);

  // Title ribbon
  ctx.save();
  ctx.fillStyle = 'rgba(75,36,53,0.22)';
  ctx.beginPath();
  ctx.roundRect(156, 46, 980, 148, 28);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(150, 40, 980, 148, 28);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#D63868';
  ctx.font = '800 14px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ANIMATED STORYTIME  •  07:48  •  STOP FIGHTING BACK', 640, 80);
  ctx.fillStyle = INK;
  ctx.font = '800 33px "Bricolage Grotesque", sans-serif';
  ctx.fillText('6 Calm Tricks That Make Mean Girls Respect You', 640, 128);
  ctx.fillStyle = '#6B4958';
  ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Momo  •  Tori  •  Kendra  •  Paige  •  Janelle', 640, 164);
  ctx.restore();

  const blink = globalT % 3.6 > 3.45 ? 1 : 0;
  drawCharacter(ctx, 'kendra', 235, 672, 0.92, {
    expr: 'smirk',
    kendraOutfit: 'kendra-boba',
    blink,
    prop: 'boba-cup',
    time: globalT,
  });
  drawCharacter(ctx, 'tori', 455, 674, 0.93, {
    expr: 'sweet',
    toriOutfit: 'boba-tori',
    blink: globalT % 4.1 > 3.95 ? 1 : 0,
    prop: 'boba-cup',
    time: globalT,
  });
  drawCharacter(ctx, 'paige', 1055, 670, 0.9, {
    expr: 'smirk',
    paigeOutfit: 'paige-cafe',
    blink: globalT % 3.9 > 3.75 ? 1 : 0,
    flipX: true,
    time: globalT,
  });
  drawCharacter(ctx, 'janelle', 895, 672, 0.89, {
    expr: 'shy-smile',
    janelleOutfit: 'janelle-thrift',
    blink: globalT % 4.3 > 4.15 ? 1 : 0,
    flipX: true,
    time: globalT,
  });
  drawCharacter(ctx, 'momo', 680, 678, 1.0, {
    expr: 'confident',
    outfit: 'boba-street',
    blink,
    prop: 'boba-cup',
    pose: 'idle',
    glow: 0.62,
    floatingStars: true,
    time: globalT,
  });
}

export interface RenderFrameOpts {
  clipIndex: number;
  offsetSec: number;
  globalTimeSec: number;
  voiceAmp: number;
  showCaptions: boolean;
}

// Reusable single offscreen canvas for true outgoing-to-incoming scene transitions
let prevTransitionCanvas: HTMLCanvasElement | null = null;
let prevTransitionCacheKey = '';
function getPrevCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (!prevTransitionCanvas) {
    prevTransitionCanvas = document.createElement('canvas');
    prevTransitionCanvas.width = CANVAS_W;
    prevTransitionCanvas.height = CANVAS_H;
  }
  return prevTransitionCanvas;
}

function getTransitionDuration(tr: Shot['transition']): number {
  switch (tr) {
    case 'wave-wipe':
      return 0.56;
    case 'iris':
      return 0.48;
    case 'fade':
      return 0.44;
    case 'zoom':
      return 0.44;
    case 'diag-wipe':
    case 'wipe':
    case 'slide':
    case 'push-left':
    case 'push-right':
      return 0.42;
    case 'flash':
      return 0.30;
    default:
      return 0;
  }
}

function drawShotContent(
  ctx: CanvasRenderingContext2D,
  shot: Shot,
  sub: SubtitleCue | null,
  shotElapsed: number,
  shotDuration: number,
  shotProgress: number,
  globalTimeSec: number,
  voiceAmp: number,
  offsetSec: number,
  showCaptions: boolean,
  clip?: ClipSpec
): boolean {
  // Rig-calibrated framing:
  // K = 500/591 (~0.846). Local eyes ~= 175, chin ~= 250, chest ~= 330, feet = 665.
  // Relative to character base y: eyeY = y - 415*scale, chestY = y - 283*scale, hairTop = y - 512*scale.
  const focus = shot.shotFocus ?? 'wide';
  const hasBlockingOverlay = Boolean(
    shot.overlay &&
      shot.overlay.type !== 'none' &&
      shot.overlay.type !== 'counter-pill' &&
      shot.overlay.type !== 'habit-badge' &&
      shot.overlay.type !== 'stamp' &&
      shot.overlay.type !== 'sneaky-meter' &&
      shot.overlay.type !== 'polaroid-peek' &&
      shot.overlay.type !== 'trick-badge' &&
      shot.overlay.type !== 'calm-pause-timer' &&
      shot.overlay.type !== 'glance-highlight'
  );

  // Pick the active character for vertical anchor alignment.
  // Never switch focusChar dynamically on `sub.speaker` — when `sub` turns null during
  // micro-pauses between lines (or changes speaker mid-shot), switching focusChar
  // snaps the entire camera vertically like a shake/jitter!
  let focusChar = shot.chars[0];
  if (shot.chars.length > 1) {
    if (shot.focusX !== undefined) {
      focusChar = shot.chars.reduce((best, c) =>
        Math.abs(c.x - shot.focusX!) < Math.abs(best.x - shot.focusX!) ? c : best
      );
    } else if (focus === 'closeup' || focus === 'extreme') {
      const firstSubInShot = clip
        ? clip.subtitles.find(
            (c) =>
              c.end > shot.start &&
              c.start < shot.end &&
              shot.chars.some((ch) => ch.id === c.speaker)
          )
        : undefined;
      const firstSpeaker = firstSubInShot
        ? shot.chars.find((c) => c.id === firstSubInShot.speaker)
        : undefined;
      if (firstSpeaker) focusChar = firstSpeaker;
    }
  }

  // Live character positions computed with NATURAL brisk walk/run physics (never slow-motion mud-walking!).
  // Entering characters walk briskly in at ~190 px/s (run ~300 px/s) and plant into 'idle' once they arrive.
  // Exiting characters stand for the beat first, then briskly walk/run out near the end of the shot.
  const liveChars = shot.chars.map((ch) => {
    const enterP = Math.min(1, shotElapsed / 0.36);
    const ease = easeOutCubic(enterP);
    let offsetX = 0;
    let offsetY = 0;
    if (ch.enterFrom === 'left') offsetX = (1 - ease) * -260;
    else if (ch.enterFrom === 'right') offsetX = (1 - ease) * 260;
    else if (ch.enterFrom === 'bottom') offsetY = (1 - ease) * 190;

    let moveP = shotProgress;
    let isMoving = false;
    let effectivePose = ch.pose;
    const wantsMove = ch.endX !== undefined || ch.endY !== undefined;
    if (wantsMove && shotDuration > 0) {
      const dx = ch.endX !== undefined ? ch.endX - ch.x : 0;
      const dy = ch.endY !== undefined ? ch.endY - ch.y : 0;
      const dist = Math.hypot(dx, dy);
      const isRunPose = ch.pose === 'run' || ch.pose === 'drag-lead' || ch.pose === 'drag-pull';
      const speedPx = isRunPose ? 295 : 195;
      const isExitMove =
        ch.endX !== undefined &&
        shot.chars.length >= 2 &&
        Math.abs(ch.endX - CANVAS_W / 2) > Math.abs(ch.x - CANVAS_W / 2) + 25;

      if (dist > 2 && ch.pose !== 'drag-lead' && ch.pose !== 'drag-pull') {
        const moveDur = Math.min(shotDuration, Math.max(0.6, dist / speedPx));
        if (isExitMove) {
          const moveStart = Math.max(0.25, shotDuration - moveDur - 0.12);
          const rawP = Math.max(0, Math.min(1, (shotElapsed - moveStart) / Math.max(0.01, moveDur)));
          moveP = rawP * rawP * (3 - 2 * rawP); // smoothstep out of frame
          isMoving = rawP > 0.01 && rawP < 0.995;
          effectivePose = isMoving ? (isRunPose ? 'run' : 'walk') : 'idle';
        } else {
          const rawP = Math.max(0, Math.min(1, shotElapsed / Math.max(0.01, moveDur)));
          moveP = 1 - Math.pow(1 - rawP, 2.2); // gentle ease-out onto mark
          isMoving = rawP < 0.99;
          effectivePose = isMoving ? ch.pose : 'idle';
        }
      } else {
        isMoving = ch.pose === 'walk' || isRunPose;
      }
    }

    const curX = (ch.endX !== undefined ? ch.x + (ch.endX - ch.x) * moveP : ch.x) + offsetX;
    const curY = (ch.endY !== undefined ? ch.y + (ch.endY - ch.y) * moveP : ch.y) + offsetY;
    return { ch, curX, curY, effectivePose, isMoving };
  });

  const hasDragPair =
    liveChars.some((c) => c.ch.pose === 'drag-lead') &&
    liveChars.some((c) => c.ch.pose === 'drag-pull');

  // True movie-lens framing with guaranteed headroom & partner bounds:
  // Background, animated extras, characters, AND foreground ALL zoom & track inside ONE unified camera!
  const focusLive = liveChars.find((c) => c.ch === focusChar) ?? liveChars[0];
  let focusScale = 1;
  let focusAnchorX = CANVAS_W / 2;
  let focusAnchorY = CANVAS_H / 2;
  let screenTargetY = CANVAS_H / 2;

  if (hasBlockingOverlay) {
    focusScale = 1;
    focusAnchorX = CANVAS_W / 2;
    focusAnchorY = CANVAS_H / 2;
    screenTargetY = CANVAS_H / 2;
  } else if (focus === 'wide') {
    if (shot.chars.length > 0) {
      focusScale = shot.foreground ? 1.03 : hasDragPair ? 1.18 : 1.04;
      focusAnchorY = hasDragPair ? 404 : 362;
      screenTargetY = hasDragPair ? 396 : 368;
    } else {
      focusScale = 1.02;
    }
  } else if (focus === 'medium') {
    const isMulti = shot.chars.length > 1;
    focusScale = isMulti ? 1.28 : 1.32;
    if (isMulti) {
      // Stable average chest height from rest positions so neither pauses between lines,
      // speaker changes, nor character entrances can bump the camera vertically.
      focusAnchorY =
        shot.chars.reduce((sum, c) => sum + (c.y - 320 * c.scale), 0) / shot.chars.length;
      screenTargetY = 392;
    } else if (focusLive) {
      const chestY = focusLive.curY - 320 * focusLive.ch.scale;
      focusAnchorY = chestY;
      screenTargetY = 396;
    } else {
      focusAnchorY = 320;
      screenTargetY = 396;
    }
  } else if (focus === 'closeup') {
    // True movie head-and-shoulders close-up (2.22x): pairs stand close (515/765 = 250px) across every scene!
    // Speaker stays razor-sharp near center while any edge listener softens naturally like an 85mm cinema lens.
    const isBedroomTightCloseup = shot.bg === 'bedroom-desk' && shot.focusX !== undefined;
    focusScale = isBedroomTightCloseup ? 2.0 : 2.22;
    if (focusLive) {
      // Anchor eyes right along the cinematic upper third while preserving full bow/hair/ponytail headroom!
      const headCenterY = focusLive.curY - 418 * focusLive.ch.scale;
      focusAnchorY = headCenterY + (isBedroomTightCloseup ? 30 : 26);
      screenTargetY = isBedroomTightCloseup ? 254 : 258;
    } else {
      focusAnchorY = 225;
      screenTargetY = 258;
    }
  } else if (focus === 'extreme') {
    focusScale = 2.28;
    if (focusLive) {
      const eyeY = focusLive.curY - 418 * focusLive.ch.scale;
      focusAnchorY = eyeY + 8;
      screenTargetY = 282;
    } else {
      focusAnchorY = 215;
      screenTargetY = 282;
    }
  }

  // Track live character midpoint for dolly/tracking shots & keep 2+ shots centered together
  if (shot.focusX !== undefined) {
    focusAnchorX = shot.focusX;
  } else if (hasDragPair && liveChars.length >= 2) {
    focusAnchorX = liveChars.reduce((sum, c) => sum + c.curX, 0) / liveChars.length;
  } else if (focus === 'medium' && liveChars.length >= 2) {
    focusAnchorX = liveChars.reduce((sum, c) => sum + c.curX, 0) / liveChars.length;
  } else if (focus !== 'wide' && liveChars.length === 1) {
    focusAnchorX = liveChars[0].curX;
  }
  // Only honor manual focusY on wide shots — on medium/closeup/extreme keep heads safely framed!
  if (shot.focusY !== undefined && focus === 'wide' && !hasBlockingOverlay) {
    focusAnchorY = shot.focusY;
  }

  // Living cinema camera push-in + subtle organic handheld breathing (never static!)
  const isOverlayCard = hasBlockingOverlay;
  const z0 = shot.camera?.zoom ?? 1;
  const z1 = shot.camera?.zoomEnd ?? (isOverlayCard ? 1.0 : focus === 'wide' ? 1.03 : 1.045);
  // Clamp aggressive per-shot zoom multipliers so closeups never clip foreheads/bows!
  const maxShotZoomMult = focus === 'closeup' || focus === 'extreme' ? 1.06 : focus === 'medium' ? 1.08 : 1.08;
  const clampedZ0 = Math.min(z0, maxShotZoomMult);
  const clampedZ1 = Math.min(z1, maxShotZoomMult);
  let rawZoom = (clampedZ0 + (clampedZ1 - clampedZ0) * shotProgress) * focusScale;

  // On wide/medium multi-character shots, cap zoom so ALL characters remain comfortably inside the horizontal frame!
  if (!isOverlayCard && liveChars.length >= 2 && (focus === 'wide' || focus === 'medium')) {
    const xs = liveChars.map((c) => c.curX);
    const minCharX = Math.min(...xs) - 110;
    const maxCharX = Math.max(...xs) + 110;
    const span = Math.max(1, maxCharX - minCharX);
    const maxFitZoom = (CANVAS_W - 60) / span;
    rawZoom = Math.min(rawZoom, Math.max(1.03, maxFitZoom));
  }

  const panX = isOverlayCard ? 0 : (shot.camera?.panX ?? 0) * shotProgress;
  const panY = isOverlayCard ? 0 : (shot.camera?.panY ?? 0) * shotProgress;
  const breathX = isOverlayCard ? 0 : Math.sin(globalTimeSec * 0.85) * (focus === 'wide' ? 1.8 : 2.6);
  const breathY = isOverlayCard ? 0 : Math.cos(globalTimeSec * 0.65) * (focus === 'wide' ? 1.2 : 1.8);
  const shakeAmt =
    shot.camera?.shake && shotElapsed < 0.65
      ? shot.camera.shake * (1 - shotElapsed / 0.65)
      : 0;
  const sx = shakeAmt ? Math.sin(globalTimeSec * 48) * shakeAmt : 0;
  const sy = shakeAmt ? Math.cos(globalTimeSec * 53) * shakeAmt : 0;

  // Guarantee zero blank edges outside [0..CANVAS_W, 0..CANVAS_H] under any zoom, pan, or shake
  const minSafeZoom = isOverlayCard ? 1.0 : 1.03 + (shakeAmt ? shakeAmt * 0.008 : 0);
  const zoom = Math.max(minSafeZoom, rawZoom);
  const camPanX = panX + breathX + sx;
  const camPanY = panY + breathY + sy;

  // Hard headroom guarantee: NEVER let the focused character's hair/bow get clipped above the top edge!
  if (!isOverlayCard && focusLive) {
    const hairTopWorld =
      focus === 'closeup' || focus === 'extreme'
        ? focusLive.curY - 548 * focusLive.ch.scale
        : Math.min(...shot.chars.map((c) => Math.min(c.y, c.endY ?? c.y) - 548 * c.scale));
    const minTopScreen = focus === 'extreme' ? 8 : focus === 'closeup' ? 28 : 44;
    const predictedTop = screenTargetY + camPanY + (hairTopWorld - focusAnchorY) * zoom;
    if (predictedTop < minTopScreen) {
      focusAnchorY -= (minTopScreen - predictedTop) / zoom;
    }
  }

  const minAnchorX = (CANVAS_W / 2 + camPanX) / zoom;
  const maxAnchorX = CANVAS_W - (CANVAS_W / 2 - camPanX) / zoom;
  focusAnchorX =
    minAnchorX <= maxAnchorX
      ? Math.max(minAnchorX, Math.min(maxAnchorX, focusAnchorX))
      : CANVAS_W / 2;

  const minAnchorY = (screenTargetY + camPanY) / zoom;
  const maxAnchorY = CANVAS_H - (CANVAS_H - screenTargetY - camPanY) / zoom;
  focusAnchorY =
    minAnchorY <= maxAnchorY
      ? Math.max(minAnchorY, Math.min(maxAnchorY, focusAnchorY))
      : CANVAS_H / 2;

  // Keep painted environments CRISP on closeups (like a real 2D animated film!).
  // Only blur for dedicated graphic inserts (phone-insert, poll-card, or explicit overlay cards).
  const useBlur = Boolean(
    shot.overlay?.type === 'phone-insert' ||
      shot.overlay?.type === 'poll-card' ||
      shot.overlay?.type === 'jade-text' ||
      shot.overlay?.type === 'one-second-trick' ||
      shot.overlay?.type === 'story-preview-fan' ||
      shot.overlay?.type === 'compare-cards' ||
      shot.overlay?.type === 'mean-girl-title' ||
      shot.overlay?.type === 'journal-page' ||
      shot.overlay?.type === 'fake-praise-warn' ||
      shot.overlay?.type === 'six-rules-recap' ||
      shot.overlay?.type === 'comment-poll-2v4'
  );

  // 1. UNIFIED MOVIE CAMERA — background, extras, actors, contact bursts, AND foreground all move together!
  ctx.save();
  ctx.translate(CANVAS_W / 2 + camPanX, screenTargetY + camPanY);
  ctx.scale(zoom, zoom);
  ctx.translate(-focusAnchorX, -focusAnchorY);

  drawBackground(ctx, shot.bg, globalTimeSec, useBlur);
  // Paint subtle room veil BEFORE living background students so students stay 100% solid & crisp (zero hazy wash!)
  drawAtmosphereVeil(ctx, shot.bg, globalTimeSec);
  drawBackgroundLife(ctx, shot.bg, globalTimeSec, useBlur);
  drawAmbientSparkles(ctx, globalTimeSec, Boolean(shot.moodSparkles));

  // 2b. Render characters with Ava-style bouncy walk/run, partner-directed eye gaze, and live lip-sync
  const isBedroomBg = shot.bg === 'bedroom-desk' || shot.bg === 'bedroom-closet' || shot.bg === 'bedroom-desk-sunset';
  const isLipglossHandoff = shot.id === 'c1-s2b' && shot.chars.some((c) => c.id === 'mom');
  const isCoffeeHandoff = shot.id === 'c11-coffee-handoff';
  const handedOver = isLipglossHandoff && shotProgress >= 0.48;
  const coffeeHanded = isCoffeeHandoff && shotProgress >= 0.45;

  // Precompute upcoming cue for authentic pre-line inhale breath & glance preparation
  const upcomingSub = clip
    ? clip.subtitles.find((c) => c.start > offsetSec && c.start - offsetSec <= 0.36) ?? null
    : null;
  const subElapsed = sub ? Math.max(0, offsetSec - sub.start) : 99;

  liveChars.forEach(({ ch, curX, curY, effectivePose, isMoving }, idx) => {
    // Only move mouths for IN-SCENE dialogue OR when Momo is ALONE speaking straight to us in her room!
    // Whenever Momo is in a scene with others (including flashbacks/memories) or narrating VO, her mouth stays CLOSED.
    const isSoloBedroomHost = isBedroomBg && shot.chars.length === 1 && ch.id === 'momo';
    const isActingTalk = Boolean(ch.talking);
    const isTalking = Boolean(
      (sub &&
        sub.speaker === ch.id &&
        (sub.isDialogue || isSoloBedroomHost)) ||
        isActingTalk
    );
    const isVoiceoverNarrating = Boolean(
      sub && sub.speaker === ch.id && !isTalking
    );
    const isDialogueListener = Boolean(
      sub && sub.isDialogue && sub.speaker !== ch.id && liveChars.length >= 2
    );
    // Strict Trigger -> 0.2s–0.4s Beat -> Physical Reaction -> Delivery timing!
    const inBeatPause = isDialogueListener && subElapsed < 0.22;
    const reactP = isDialogueListener
      ? Math.max(0, Math.min(1, (subElapsed - 0.18) / 0.32))
      : 1;
    const reactEase = easeOutCubic(reactP);

    // Pre-line breath lift right before speaking (0.36s -> 0.0s before cue start)
    const preLineBreath =
      upcomingSub &&
      upcomingSub.speaker === ch.id &&
      (upcomingSub.isDialogue || isSoloBedroomHost)
        ? Math.sin((1 - (upcomingSub.start - offsetSec) / 0.36) * Math.PI)
        : 0;
    const restingBreath = 0.25 + 0.25 * Math.sin(globalTimeSec * (ch.expr === 'tired' ? 1.35 : 1.95) + idx * 1.4);
    const breath = inBeatPause ? 0.15 : Math.min(1, restingBreath + preLineBreath * 0.72);

    // Grounded behavioral state mapping (zero dangling zombie hands!)
    let behavior: 'neutral' | 'nervous' | 'dismissive' | 'sincere' | 'tired' | 'engaged' = 'neutral';
    if (ch.sweatDrops || ch.expr === 'shock' || ch.expr === 'beet' || ch.expr === 'worried' || ch.expr === 'stung' || ch.expr === 'flustered') {
      behavior = 'nervous';
    } else if (ch.expr === 'sideeye' || ch.expr === 'smirk' || ch.expr === 'unimpressed' || ch.expr === 'glare' || ch.expr === 'firm') {
      behavior = 'dismissive';
    } else if (ch.expr === 'tired') {
      behavior = 'tired';
    } else if (isTalking && (ch.expr === 'sweet' || ch.expr === 'laugh' || ch.expr === 'confident' || ch.expr === 'shy-smile')) {
      behavior = 'sincere';
    } else if (isDialogueListener) {
      behavior = reactP > 0.25 ? 'engaged' : 'neutral';
    } else if (isVoiceoverNarrating) {
      behavior =
        ch.expr === 'sweet' || ch.expr === 'laugh' || ch.expr === 'confident' || ch.expr === 'shy-smile'
          ? 'sincere'
          : 'engaged';
    }

    const mouthOpen = computeLipSync(isTalking, voiceAmp, globalTimeSec, sub, isActingTalk && !(sub && sub.speaker === ch.id && sub.isDialogue));
    const dim = 0; // Keep both conversation partners bright, vivid, and equally present!

    // Compute world-space gaze toward the speaker (or nearest partner when interacting in a 2+ shot)
    let lookX = 0;
    let lookY = 0;
    const groomingSolo =
      ch.pose === 'spoon-eyes' ||
      ch.pose === 'rub-eyes' ||
      ch.pose === 'scrub-cheeks' ||
      ch.pose === 'rub-mask' ||
      ch.pose === 'splash-water' ||
      ch.pose === 'brush-brows' ||
      ch.pose === 'press-lashes' ||
      ch.pose === 'washcloth-lips' ||
      ch.pose === 'dab-lips';
    const talkingToViewer = Boolean(isSoloBedroomHost && isTalking && !sub?.isDialogue);
    let sweepHeadTilt = 0;
    if (ch.glanceSweep === 'crowd') {
      // Distinct, unmistakable eye-check cycle: sweeps LEFT (blonde friend) -> RIGHT (Tori/friends) -> smirk hold
      const cyc = (shotElapsed % 3.2) / 3.2;
      let worldSweep = 0;
      if (cyc < 0.36) {
        const s = cyc / 0.36;
        worldSweep = -0.96 * Math.sin(Math.min(1, s * 1.45) * Math.PI * 0.5);
      } else if (cyc < 0.72) {
        const s = (cyc - 0.36) / 0.36;
        worldSweep = -0.96 + 1.92 * (s < 0.5 ? 2 * s * s : 1 - Math.pow(-2 * s + 2, 2) / 2);
      } else {
        const s = (cyc - 0.72) / 0.28;
        worldSweep = 0.96 * (1 - s * 0.75);
      }
      lookX = ch.flipX ? -worldSweep : worldSweep;
      lookY = 0.04;
      sweepHeadTilt = worldSweep * 0.032;
    } else if (ch.lookX !== undefined || ch.lookY !== undefined) {
      const worldLookX = ch.lookX ?? 0;
      lookX = ch.flipX ? -worldLookX : worldLookX;
      lookY = ch.lookY ?? 0;
    } else if (liveChars.length >= 2 && !groomingSolo && !talkingToViewer && ch.pose !== 'run' && !hasDragPair) {
      const others = liveChars.filter((_, oIdx) => oIdx !== idx);
      const speakerTarget = sub ? others.find((o) => o.ch.id === sub.speaker) : undefined;
      const target =
        speakerTarget ??
        others.reduce((best, o) =>
          Math.abs(o.curX - curX) < Math.abs(best.curX - curX) ? o : best
        );
      const dxWorld = target.curX - curX;
      if (Math.abs(dxWorld) > 22) {
        // On the trigger beat (0..0.18s), listener's eyes snap gently across with natural lag
        const gazeGain = isDialogueListener ? 0.35 + 0.65 * reactEase : 1;
        const worldLookX = Math.sign(dxWorld) * Math.min(1, Math.abs(dxWorld) / 140) * gazeGain;
        lookX = ch.flipX ? -worldLookX : worldLookX;
      }
      const eyeYSelf = curY - 418 * ch.scale;
      const eyeYTarget = target.curY - 418 * target.ch.scale;
      const dyWorld = eyeYTarget - eyeYSelf;
      if (Math.abs(dyWorld) > 12) {
        lookY = Math.max(-0.55, Math.min(0.55, dyWorld / 120));
      }
    } else if (hasDragPair) {
      // During hallway drag: leader looks focused ahead while pulled friend looks ahead in panic!
      lookX = ch.pose === 'drag-lead' ? 0.35 : 0.72;
      lookY = ch.pose === 'drag-pull' ? -0.1 : 0;
    } else if (isVoiceoverNarrating && !groomingSolo) {
      lookX = Math.sin(globalTimeSec * 1.45 + idx) * 0.42;
      lookY = ch.expr === 'tired' ? 0.28 + Math.sin(globalTimeSec * 1.1) * 0.14 : Math.cos(globalTimeSec * 1.2) * 0.18;
    }

    // Staggered natural blinks + crisp reaction blink triggered right when partner starts speaking!
    const period = ch.expr === 'tired' ? 2.5 + idx * 0.7 : 3.2 + idx * 0.85;
    const phase = (globalTimeSec + idx * 1.13) % period;
    const baseBlink = phase > period - 0.14 ? 1 - Math.abs(phase - (period - 0.07)) / 0.07 : 0;
    const reactionBlink =
      isDialogueListener && subElapsed >= 0.05 && subElapsed <= 0.2
        ? 1 - Math.abs(subElapsed - 0.125) / 0.075
        : 0;
    const blink = Math.max(baseBlink, reactionBlink);

    // Subtle whole-body head/posture tilt aligned to the active emotional beat
    const reactionTilt =
      sweepHeadTilt +
      (isDialogueListener
        ? (ch.expr === 'shock'
            ? -0.032
            : ch.expr === 'stung' || ch.expr === 'flustered'
              ? -0.026
              : ch.expr === 'worried'
                ? -0.025
                : ch.expr === 'glare'
                  ? -0.02
                  : ch.expr === 'firm'
                    ? -0.015
                    : ch.expr === 'thoughtful'
                      ? 0.022
                      : ch.expr === 'unimpressed'
                        ? 0.032
                        : ch.expr === 'sideeye' || ch.expr === 'smirk'
                          ? 0.028
                          : ch.expr === 'shy-smile'
                            ? 0.02
                            : 0.014) * reactEase
        : ch.expr === 'unimpressed'
          ? 0.028 + Math.sin(globalTimeSec * 0.9) * 0.008
          : isTalking
            ? Math.sin(globalTimeSec * 3.1 + idx) * 0.014
            : isVoiceoverNarrating
              ? Math.sin(globalTimeSec * 1.9 + idx) * 0.012
              : 0);

    // Soft footstep dust puffs ONLY while actively walking or running (stops the instant feet plant!)
    if (isMoving && (effectivePose === 'walk' || effectivePose === 'run' || effectivePose === 'drag-lead' || effectivePose === 'drag-pull')) {
      ctx.save();
      const isFast = effectivePose !== 'walk';
      const puffP = (globalTimeSec * (isFast ? 5.2 : 3.2)) % 1;
      ctx.fillStyle = `rgba(255, 255, 255, ${0.42 * (1 - puffP)})`;
      ctx.beginPath();
      ctx.arc(curX - (ch.flipX ? -24 : 24) - puffP * 22, curY - 8 - puffP * 10, 8 + puffP * 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const bob =
      (ch.bob !== false && effectivePose !== 'walk' && effectivePose !== 'run' && !hasDragPair
        ? Math.sin(globalTimeSec * 2.1 + idx * 1.4) * (inBeatPause ? 0.6 : 2.1)
        : 0) +
      (isTalking ? -Math.abs(voiceAmp) * 2.6 : 0) +
      (isVoiceoverNarrating ? Math.sin(globalTimeSec * 2.8) * 1.4 : 0);

    // Real animated prop handoff during Mom's lip gloss snag OR Day 14 Tori -> Momo iced coffee!
    const effectiveProp = isLipglossHandoff
      ? ch.id === 'momo'
        ? handedOver
          ? 'none'
          : 'lipgloss'
        : ch.id === 'mom'
          ? handedOver
            ? 'lipgloss'
            : 'none'
          : ch.prop
      : isCoffeeHandoff
        ? ch.id === 'tori'
          ? coffeeHanded
            ? 'iced-coffee'
            : 'iced-coffee-duo'
          : ch.id === 'momo'
            ? coffeeHanded
              ? 'iced-coffee'
              : 'none'
            : ch.prop
        : ch.prop;

    // Strictly preserve directed acting expression (zero forced random smiling/laughing!)
    const liveExpr = ch.expr;

    // Sync drag-pair sprint phase so their clasped hands never bounce apart;
    // stagger eat-pizza rhythms widely so nobody bites or chews in robotic unison!
    const pizzaPhaseOffsets = [0.0, 1.9, 3.35, 2.55, 1.15];
    const charTime =
      hasDragPair && (ch.pose === 'drag-lead' || ch.pose === 'drag-pull')
        ? globalTimeSec
        : ch.pose === 'eat-pizza'
          ? globalTimeSec + pizzaPhaseOffsets[idx % pizzaPhaseOffsets.length]
          : globalTimeSec + idx * 0.7;

    const drawPose =
      isCoffeeHandoff && ch.id === 'tori' && !isMoving
        ? shotProgress <= 0.72
          ? 'reach-out'
          : 'idle'
        : isCoffeeHandoff && ch.id === 'momo' && shotProgress > 0.72
          ? 'idle'
          : effectivePose;

    // Keep every character razor-sharp on mobile/desktop (avoid costly per-frame canvas Gaussian blur on close-ups)
    ctx.save();

    drawCharacter(ctx, ch.id, curX, curY, ch.scale, {
      expr: liveExpr,
      glowState: ch.glowState,
      seated: ch.seated,
      seatStyle: ch.seatStyle,
      outfit: ch.outfit,
      toriOutfit: ch.toriOutfit,
      momOutfit: ch.momOutfit,
      beccaOutfit: ch.beccaOutfit,
      claireOutfit: ch.claireOutfit,
      kendraOutfit: ch.kendraOutfit,
      paigeOutfit: ch.paigeOutfit,
      janelleOutfit: ch.janelleOutfit,
      sisterOutfit: ch.sisterOutfit,
      marcusOutfit: ch.marcusOutfit,
      prop: effectiveProp,
      pose: drawPose,
      flipX: ch.flipX,
      mouthOpen,
      blink,
      gesture:
        (ch.gesture ?? 0) +
        (inBeatPause
          ? 0
          : isTalking
            ? Math.sin(globalTimeSec * 4.8 + idx) * 0.14
            : isVoiceoverNarrating
              ? Math.sin(globalTimeSec * 2.6) * 0.1
              : 0),
      dim,
      glow: shot.moodSparkles && ch.id === 'momo' ? 0.8 : 0,
      bobOffset: bob,
      time: charTime,
      sweatDrops: ch.sweatDrops,
      blushGlow: ch.blushGlow,
      floatingStars: ch.floatingStars,
      motionLines: ch.motionLines,
      lookX,
      lookY,
      behavior,
      breath,
      headTilt: (ch.headTilt ?? 0) + reactionTilt,
    });
    ctx.restore();
  });

  // Contact burst right at the touching hands when Mom actually grabs the lip gloss from Momo!
  if (isLipglossHandoff && shotProgress >= 0.34 && shotProgress <= 0.82) {
    const bp = (shotProgress - 0.34) / 0.48;
    const momoEntry = liveChars.find((c) => c.ch.id === 'momo');
    const momEntry = liveChars.find((c) => c.ch.id === 'mom');
    if (momoEntry && momEntry) {
      const contactX = (momoEntry.curX + 67 + (momEntry.curX - 108)) * 0.5;
      const contactY = momoEntry.curY - 356;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - bp);
      ctx.strokeStyle = '#FFF5B8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(contactX, contactY, 14 + bp * 44, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + 0.3;
        const r1 = 16 + bp * 22;
        const r2 = 28 + bp * 48;
        ctx.strokeStyle = i % 2 === 0 ? '#FF9FC2' : '#FFE37D';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(contactX + Math.cos(ang) * r1, contactY + Math.sin(ang) * r1);
        ctx.lineTo(contactX + Math.cos(ang) * r2, contactY + Math.sin(ang) * r2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Warm golden sparkle burst right when Tori hands Momo the Day 14 iced coffee!
  if (isCoffeeHandoff && shotProgress >= 0.4 && shotProgress <= 0.88) {
    const bp = (shotProgress - 0.4) / 0.48;
    const momoEntry = liveChars.find((c) => c.ch.id === 'momo');
    const toriEntry = liveChars.find((c) => c.ch.id === 'tori');
    if (momoEntry && toriEntry) {
      const cx = (momoEntry.curX + toriEntry.curX) * 0.5;
      const cy = momoEntry.curY - 306;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - bp);
      ctx.strokeStyle = '#FFE89A';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 14 + bp * 52, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + 0.25;
        ctx.strokeStyle = i % 2 === 0 ? '#FFD970' : '#FFAAC8';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * (18 + bp * 20), cy + Math.sin(ang) * (18 + bp * 20));
        ctx.lineTo(cx + Math.cos(ang) * (34 + bp * 46), cy + Math.sin(ang) * (34 + bp * 46));
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Real clasped-hands grip rendered RIGHT at the locked wrist joint while Tori drags Momo!
  if (hasDragPair) {
    const lead = liveChars.find((c) => c.ch.pose === 'drag-lead');
    const pull = liveChars.find((c) => c.ch.pose === 'drag-pull');
    if (lead && pull) {
      const syncWalkBob = -Math.abs(Math.sin(globalTimeSec * 10.6)) * 12;
      const gripX = (lead.curX + 90.3 * lead.ch.scale + (pull.curX - 126.7 * pull.ch.scale)) * 0.5;
      const gripY = lead.curY - 279.7 * lead.ch.scale + syncWalkBob;
      ctx.save();
      ctx.translate(gripX, gripY);
      // Warm grip clasp + curved wrapped fingers so the physical hold reads unmistakably
      ctx.fillStyle = '#F0C0A0';
      ctx.strokeStyle = '#33201d';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12.5, 9.5, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#C99070';
      ctx.lineWidth = 2.1;
      for (const fx of [-5, 0, 5]) {
        ctx.beginPath();
        ctx.arc(fx, 1, 3.6, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }
      // Subtle tug tension ticks right behind the grip
      const pulse = 0.55 + 0.45 * Math.sin(globalTimeSec * 16);
      ctx.strokeStyle = `rgba(255, 245, 190, ${pulse})`;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-18, -12);
      ctx.lineTo(-26, -18);
      ctx.moveTo(18, -12);
      ctx.lineTo(26, -18);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Crisp contact sparkle on shoulder-grab (c2-s3c) and elbow-tap (c4-s5a2)
  if ((shot.id === 'c2-s3c' || shot.id === 'c4-s5a2') && shotElapsed >= 0.12 && shotElapsed <= 1.25) {
    const bp = Math.min(1, (shotElapsed - 0.12) / 0.55);
    const momoEntry = liveChars.find((c) => c.ch.id === 'momo');
    if (momoEntry) {
      const tx = shot.id === 'c2-s3c' ? momoEntry.curX + 41 : momoEntry.curX + 43;
      const ty = shot.id === 'c2-s3c' ? momoEntry.curY - 331 : momoEntry.curY - 293;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - bp);
      ctx.strokeStyle = shot.id === 'c2-s3c' ? '#FFE899' : '#85C7FF';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.arc(tx, ty, 10 + bp * 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Foreground depth (desks, cafeteria table, doorframe) sits INSIDE the EXACT same camera transform!
  if (shot.foreground && shot.foreground !== 'none') {
    drawForeground(ctx, shot.foreground, globalTimeSec);
  }

  ctx.restore();

  // 3. Action prop showcases drawn cleanly in screen coordinates (never zoomed off-screen!)
  drawPropShowcase(ctx, shot.propShowcase, globalTimeSec, shotElapsed);

  // 4. Lightweight edge vignette
  drawVignette(ctx, shot.vignette ?? 'soft');

  // 5. Split screens & infographic cards
  drawOverlay(ctx, shot.overlay, shotElapsed, shotDuration, globalTimeSec);

  // 6. Vintage cinema letterbox wash for flashbacks
  if (shot.filmstrip) {
    drawFilmstripBorder(ctx);
  }

  // 7. Purposeful die-cut illustrated icons
  drawPopups(ctx, shot.popups, shotElapsed);

  // 7b. Live animated B-roll video-in-frame for bedroom explanations (Ava-style visual storytelling!)
  if (shot.broll) {
    drawBrollFrame(ctx, shot.broll, shotElapsed, globalTimeSec);
  }

  // 7c. Smartphone selfie photo preview (e.g., rink photo reveal so "delete that one" is instantly clear!)
  if (shot.selfieOverlay) {
    drawSelfiePreview(ctx, shot.selfieOverlay, shotElapsed, globalTimeSec);
  }

  // 7d. Side-anchored white-bordered Polaroid callout card (never blocks faces)
  if (shot.calloutCard) {
    drawCalloutCard(ctx, shot.calloutCard, shotElapsed, globalTimeSec);
  }

  // 8. Time Tag
  if (shot.timeTag) {
    drawTimeTag(ctx, shot.timeTag, shotElapsed);
  }

  // 9. Crisp comic speech bubble for in-scene character dialogue — GUARANTEED clear of ALL faces!
  let renderedBubble = false;
  if (showCaptions && sub?.isDialogue && !hasBlockingOverlay) {
    const allHeads = getAllHeadBoxes(
      shot,
      shotProgress,
      focusAnchorX,
      focusAnchorY,
      screenTargetY,
      camPanX,
      camPanY,
      zoom
    );
    const speakerBox = allHeads.find((h) => h.id === sub.speaker);
    if (speakerBox) {
      const outfitAccent = getOutfitBubbleColor(shot, sub.speaker);
      renderedBubble = drawSpeechBubble(ctx, sub, offsetSec, speakerBox, allHeads, outfitAccent);
    }
  }
  return renderedBubble;
}

function drawWavePath(ctx: CanvasRenderingContext2D, baseY: number, phase: number, amp: number) {
  ctx.moveTo(0, CANVAS_H + 10);
  ctx.lineTo(0, baseY);
  const steps = 32;
  for (let i = 0; i <= steps; i++) {
    const x = (CANVAS_W / steps) * i;
    const wy =
      baseY +
      Math.sin((x / CANVAS_W) * Math.PI * 3.2 + phase) * amp +
      Math.cos((x / CANVAS_W) * Math.PI * 6.0 - phase * 0.8) * (amp * 0.28);
    ctx.lineTo(x, wy);
  }
  ctx.lineTo(CANVAS_W, CANVAS_H + 10);
  ctx.closePath();
}

export function renderVideoFrame(ctx: CanvasRenderingContext2D, opts: RenderFrameOpts) {
  const clipIdx = Math.max(0, Math.min(CLIPS.length - 1, opts.clipIndex));
  const clip = CLIPS[clipIdx];
  let shotIdx = 0;
  for (let i = clip.shots.length - 1; i >= 0; i--) {
    if (opts.offsetSec >= clip.shots[i].start) {
      shotIdx = i;
      break;
    }
  }
  const shot = clip.shots[shotIdx];
  const sub = findActiveSubtitle(clip, opts.offsetSec);
  const shotElapsed = Math.max(0, opts.offsetSec - shot.start);
  const shotDuration = Math.max(0.1, shot.end - shot.start);
  const shotProgress = Math.min(1, shotElapsed / shotDuration);

  // Determine outgoing shot for real scene-to-scene transitions
  const tr = shot.transition ?? 'cut';
  const trDur = getTransitionDuration(tr);
  let prevShot: Shot | null = null;
  let prevSub: SubtitleCue | null = null;
  if (tr !== 'cut' && trDur > 0 && shotElapsed < trDur) {
    if (shotIdx > 0) {
      prevShot = clip.shots[shotIdx - 1];
      prevSub = findActiveSubtitle(clip, Math.max(0, prevShot.end - 0.05));
    } else if (clipIdx > 0) {
      const prevClip = CLIPS[clipIdx - 1];
      prevShot = prevClip.shots[prevClip.shots.length - 1];
      prevSub = findActiveSubtitle(prevClip, Math.max(0, prevShot.end - 0.05));
    }
  }

  ctx.save();
  ctx.fillStyle = '#1E1017';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  let usedSpeechBubble = false;
  const prevCanvas = prevShot ? getPrevCanvas() : null;
  if (prevShot && prevCanvas) {
    const cacheKey = `${clipIdx}:${prevShot.id}:${opts.showCaptions ? 1 : 0}`;
    if (prevTransitionCacheKey !== cacheKey) {
      const pCtx = prevCanvas.getContext('2d');
      if (pCtx) {
        const prevDur = Math.max(0.1, prevShot.end - prevShot.start);
        pCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        drawShotContent(pCtx, prevShot, prevSub, prevDur, prevDur, 1, opts.globalTimeSec, 0, prevShot.end, false);
        prevTransitionCacheKey = cacheKey;
      }
    }

    const t = Math.min(1, shotElapsed / trDur);
    const e = easeOutCubic(t);

    if (tr === 'wave-wipe') {
      ctx.drawImage(prevCanvas, 0, 0);
      const baseY = CANVAS_H + 40 - (CANVAS_H + 100) * e;
      const amp = Math.sin(t * Math.PI) * 26 + 8;
      ctx.save();
      ctx.beginPath();
      drawWavePath(ctx, baseY, t * 7.5, amp);
      ctx.clip();
      usedSpeechBubble = drawShotContent(ctx, shot, sub, shotElapsed, shotDuration, shotProgress, opts.globalTimeSec, opts.voiceAmp, opts.offsetSec, opts.showCaptions, clip);
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      const steps = 32;
      for (let i = 0; i <= steps; i++) {
        const x = (CANVAS_W / steps) * i;
        const wy =
          baseY +
          Math.sin((x / CANVAS_W) * Math.PI * 3.2 + t * 7.5) * amp +
          Math.cos((x / CANVAS_W) * Math.PI * 6.0 - t * 6.0) * (amp * 0.28);
        if (i === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.restore();
    } else if (tr === 'iris') {
      ctx.drawImage(prevCanvas, 0, 0);
      const maxR = Math.hypot(CANVAS_W, CANVAS_H) * 0.56;
      const r = maxR * e;
      ctx.save();
      ctx.beginPath();
      ctx.arc(CANVAS_W / 2, CANVAS_H / 2, Math.max(1, r), 0, Math.PI * 2);
      ctx.clip();
      usedSpeechBubble = drawShotContent(ctx, shot, sub, shotElapsed, shotDuration, shotProgress, opts.globalTimeSec, opts.voiceAmp, opts.offsetSec, opts.showCaptions, clip);
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 9 * (1 - t * 0.5);
      ctx.beginPath();
      ctx.arc(CANVAS_W / 2, CANVAS_H / 2, Math.max(1, r), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (tr === 'diag-wipe') {
      ctx.drawImage(prevCanvas, 0, 0);
      const slant = 210;
      const edgeX = -slant + (CANVAS_W + slant * 2) * e;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(edgeX + slant, 0);
      ctx.lineTo(edgeX, CANVAS_H);
      ctx.lineTo(0, CANVAS_H);
      ctx.closePath();
      ctx.clip();
      usedSpeechBubble = drawShotContent(ctx, shot, sub, shotElapsed, shotDuration, shotProgress, opts.globalTimeSec, opts.voiceAmp, opts.offsetSec, opts.showCaptions, clip);
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 248, 252, 0.92)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(edgeX + slant, 0);
      ctx.lineTo(edgeX, CANVAS_H);
      ctx.stroke();
      ctx.restore();
    } else if (tr === 'wipe') {
      ctx.drawImage(prevCanvas, 0, 0);
      const edgeX = CANVAS_W * e;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, edgeX, CANVAS_H);
      ctx.clip();
      usedSpeechBubble = drawShotContent(ctx, shot, sub, shotElapsed, shotDuration, shotProgress, opts.globalTimeSec, opts.voiceAmp, opts.offsetSec, opts.showCaptions, clip);
      ctx.restore();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fillRect(edgeX - 4, 0, 8, CANVAS_H);
    } else if (tr === 'push-left' || tr === 'slide') {
      ctx.save();
      ctx.translate(-CANVAS_W * e, 0);
      ctx.drawImage(prevCanvas, 0, 0);
      ctx.restore();
      ctx.save();
      ctx.translate(CANVAS_W * (1 - e), 0);
      usedSpeechBubble = drawShotContent(ctx, shot, sub, shotElapsed, shotDuration, shotProgress, opts.globalTimeSec, opts.voiceAmp, opts.offsetSec, opts.showCaptions, clip);
      ctx.restore();
    } else if (tr === 'push-right') {
      ctx.save();
      ctx.translate(CANVAS_W * e, 0);
      ctx.drawImage(prevCanvas, 0, 0);
      ctx.restore();
      ctx.save();
      ctx.translate(-CANVAS_W * (1 - e), 0);
      usedSpeechBubble = drawShotContent(ctx, shot, sub, shotElapsed, shotDuration, shotProgress, opts.globalTimeSec, opts.voiceAmp, opts.offsetSec, opts.showCaptions, clip);
      ctx.restore();
    } else if (tr === 'zoom') {
      ctx.save();
      const sPrev = 1 + e * 0.14;
      ctx.translate(CANVAS_W / 2, CANVAS_H / 2);
      ctx.scale(sPrev, sPrev);
      ctx.drawImage(prevCanvas, -CANVAS_W / 2, -CANVAS_H / 2);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = e;
      const sNext = 1.12 - e * 0.12;
      ctx.translate(CANVAS_W / 2, CANVAS_H / 2);
      ctx.scale(sNext, sNext);
      ctx.translate(-CANVAS_W / 2, -CANVAS_H / 2);
      usedSpeechBubble = drawShotContent(ctx, shot, sub, shotElapsed, shotDuration, shotProgress, opts.globalTimeSec, opts.voiceAmp, opts.offsetSec, opts.showCaptions, clip);
      ctx.restore();
    } else if (tr === 'flash') {
      if (t < 0.25) {
        ctx.drawImage(prevCanvas, 0, 0);
      } else {
        usedSpeechBubble = drawShotContent(ctx, shot, sub, shotElapsed, shotDuration, shotProgress, opts.globalTimeSec, opts.voiceAmp, opts.offsetSec, opts.showCaptions, clip);
      }
      const flashA = t < 0.25 ? t / 0.25 : 1 - (t - 0.25) / 0.75;
      ctx.fillStyle = `rgba(255, 250, 240, ${Math.max(0, flashA) * 0.9})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    } else {
      ctx.drawImage(prevCanvas, 0, 0);
      ctx.save();
      ctx.globalAlpha = e;
      usedSpeechBubble = drawShotContent(ctx, shot, sub, shotElapsed, shotDuration, shotProgress, opts.globalTimeSec, opts.voiceAmp, opts.offsetSec, opts.showCaptions, clip);
      ctx.restore();
    }
  } else {
    usedSpeechBubble = drawShotContent(ctx, shot, sub, shotElapsed, shotDuration, shotProgress, opts.globalTimeSec, opts.voiceAmp, opts.offsetSec, opts.showCaptions, clip);
    if (tr === 'flash' && trDur > 0 && shotElapsed < trDur) {
      const p = 1 - shotElapsed / trDur;
      ctx.fillStyle = `rgba(255, 250, 240, ${p * 0.85})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    } else if (tr !== 'cut' && trDur > 0 && shotElapsed < trDur && clipIdx === 0 && shotIdx === 0) {
      const p = 1 - shotElapsed / trDur;
      ctx.fillStyle = `rgba(255, 248, 242, ${p * 0.8})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }
  }

  // 10. Dark charcoal karaoke narration pill (skipped only when a live character speech bubble already shows the line!)
  if (opts.showCaptions && sub && !usedSpeechBubble) {
    drawCleanCaption(ctx, sub, opts.offsetSec);
  }

  ctx.restore();
}

