import { ActionPose, BeccaOutfit, CharProp, ClaireOutfit, Expression, GlowState, JanelleOutfit, KendraOutfit, MarcusOutfit, MomOutfit, MomoOutfit, PaigeOutfit, SisterOutfit, SpeakerId, ToriOutfit } from './types';

// Exact core constants preserving Momo, Tori, and Mom identities
export const INK = '#4B2435';
export const SKIN = '#f2c2a2';
export const SKIN_SHADE = '#e2aa86';
export const K = 500 / 591;

// Cached Path2D objects so we NEVER re-parse SVG path strings per frame
const pathCache = new Map<string, Path2D>();
function getPath(d: string): Path2D {
  let p = pathCache.get(d);
  if (!p) {
    p = new Path2D(d);
    pathCache.set(d, p);
  }
  return p;
}

let _plaid: CanvasPattern | null = null;
function plaid(ctx: CanvasRenderingContext2D): CanvasPattern | string {
  if (_plaid) return _plaid;
  const c = document.createElement('canvas');
  c.width = c.height = 22;
  const g = c.getContext('2d');
  if (!g) return '#eca9c4';
  g.fillStyle = '#eca9c4';
  g.fillRect(0, 0, 22, 22);
  g.fillStyle = 'rgba(185,103,140,.55)';
  g.fillRect(0, 3, 22, 4);
  g.fillRect(3, 0, 4, 22);
  g.fillStyle = 'rgba(255,255,255,.7)';
  g.fillRect(0, 14, 22, 1.5);
  g.fillRect(14, 0, 1.5, 22);
  const pat = ctx.createPattern(c, 'repeat');
  if (pat) {
    try {
      pat.setTransform(new DOMMatrix().rotate(12));
    } catch {
      // ignore if unavailable
    }
    _plaid = pat;
    return pat;
  }
  return '#eca9c4';
}

function P(ctx: CanvasRenderingContext2D, d: string, fill?: string | CanvasPattern | null, stroke = true) {
  const p = getPath(d);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(p);
  }
  if (stroke) ctx.stroke(p);
}

function E(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string | CanvasPattern,
  stroke = false
) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(rx, 0), Math.max(ry, 0), 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) ctx.stroke();
}

export interface CharDrawOpts {
  expr?: Expression;
  glowState?: GlowState;
  seated?: boolean;
  seatStyle?: 'chair' | 'bed';
  outfit?: MomoOutfit;
  toriOutfit?: ToriOutfit;
  momOutfit?: MomOutfit;
  beccaOutfit?: BeccaOutfit;
  claireOutfit?: ClaireOutfit;
  kendraOutfit?: KendraOutfit;
  paigeOutfit?: PaigeOutfit;
  janelleOutfit?: JanelleOutfit;
  sisterOutfit?: SisterOutfit;
  marcusOutfit?: MarcusOutfit;
  mouthOpen?: number;
  blink?: number;
  gesture?: number;
  prop?: CharProp;
  pose?: ActionPose;
  time?: number;
  flipX?: boolean;
  dim?: number;
  glow?: number;
  shadow?: boolean;
  bobOffset?: number;
  sweatDrops?: boolean;
  blushGlow?: boolean;
  floatingStars?: boolean;
  motionLines?: boolean;
  lookX?: number; // -1 = viewer left, 0 = straight ahead, +1 = viewer right (local space)
  lookY?: number;
  behavior?: 'neutral' | 'nervous' | 'dismissive' | 'sincere' | 'tired' | 'engaged';
  breath?: number; // 0..1 gentle chest/shoulder inhale lift (e.g., right before speaking)
  headTilt?: number; // subtle whole-body/head tilt in radians matching emotional beat
}

function begin(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  flipX = false,
  bobOffset = 0,
  tilt = 0
) {
  ctx.save();
  ctx.translate(x, y + bobOffset);
  if (flipX) ctx.scale(-1, 1);
  if (tilt) ctx.rotate(tilt);
  ctx.scale(scale * K, scale * K);
  ctx.translate(-200, -665);
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(2.3, 3.0 / (scale * K));
  ctx.lineJoin = ctx.lineCap = 'round';
}

function drawGroundShadow(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, walkSquash = 1) {
  ctx.save();
  ctx.fillStyle = 'rgba(48, 26, 38, 0.2)';
  ctx.beginPath();
  ctx.ellipse(x, y - 2, 62 * scale * walkSquash, 12 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGlowAura(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, amount: number) {
  if (amount <= 0.02) return;
  ctx.save();
  const rg = ctx.createRadialGradient(x, y - 290 * scale, 24 * scale, x, y - 290 * scale, 215 * scale);
  rg.addColorStop(0, `rgba(255, 244, 180, ${0.38 * amount})`);
  rg.addColorStop(0.55, `rgba(255, 212, 228, ${0.22 * amount})`);
  rg.addColorStop(1, 'rgba(255, 212, 228, 0)');
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(x, y - 290 * scale, 215 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Smooth curved arm helper replaces hard 2-bone IK kinks

// Draws a rounded limb segment with smooth outline (upper arm/forearm or thigh/shin)
function drawLimbSegment(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
  fill: string | CanvasPattern,
  outline = true
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (outline) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = thickness + 5.6;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.strokeStyle = fill;
  ctx.lineWidth = thickness;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

// ── Clean Wooden Chair Back (drawn behind seated characters) ────────────────
function drawChairBack(ctx: CanvasRenderingContext2D, tone: 'school' | 'cafeteria' = 'school') {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  const wood = tone === 'school' ? '#B98E68' : '#7C9CB5';
  const frame = '#5D6673';
  // slim metal posts
  ctx.fillStyle = frame;
  ctx.beginPath();
  ctx.roundRect(136, 304, 10, 148, 4);
  ctx.roundRect(254, 304, 10, 148, 4);
  ctx.fill();
  ctx.stroke();
  // curved backrest slat
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.roundRect(118, 286, 164, 96, 22);
  ctx.fill();
  ctx.stroke();
  // subtle highlight rim
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.roundRect(132, 296, 136, 16, 8);
  ctx.fill();
  ctx.restore();
}

function drawBedSeatShadow(ctx: CanvasRenderingContext2D) {
  ctx.save();
  // Soft mattress indentation & contact shadow directly beneath hips/thighs
  ctx.fillStyle = 'rgba(75, 36, 53, 0.24)';
  ctx.beginPath();
  ctx.ellipse(200, 442, 74, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(130, 86, 108, 0.16)';
  ctx.beginPath();
  ctx.ellipse(200, 456, 86, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ── Clean Smooth Rounded Hand (reference @lilysteentips style — zero jagged sticks!) ──
type HandStyle = 'open' | 'relaxed' | 'fist' | 'pinch' | 'point' | 'hold' | 'flat';

function drawSculptedHand(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  angle: number,
  side: -1 | 1,
  style: HandStyle = 'relaxed',
  skin = SKIN
) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(angle);
  ctx.scale(side, 1);
  ctx.fillStyle = skin;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (style === 'fist' || style === 'hold') {
    // Clean soft mitten-like curled hand with gentle thumb tuck
    ctx.beginPath();
    ctx.roundRect(-10.5, -10.5, 21, 21, 9.5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-6.5, 1.5, 6.2, 4.4, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -6.5);
    ctx.lineTo(0, 3);
    ctx.moveTo(5.2, -5.5);
    ctx.lineTo(5.2, 3);
    ctx.stroke();
  } else if (style === 'point') {
    // Soft palm + clean smooth index finger pointing straight forward
    ctx.beginPath();
    ctx.roundRect(-3.6, -24, 7.6, 18, 3.8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-10.5, -9, 21, 19.5, 9);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-9, -1.5, 4.5, 6.2, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (style === 'pinch') {
    // Soft dainty fingertip grip for balm/brow brushing
    ctx.beginPath();
    ctx.roundRect(-9.5, -18, 17, 26, 8);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-2, -16);
    ctx.quadraticCurveTo(-1, -7, -2, -2);
    ctx.stroke();
  } else if (style === 'flat' || style === 'open') {
    // Grouped sleek rounded palm + smooth fingers silhouette + neat thumb
    ctx.beginPath();
    ctx.moveTo(-10, 6);
    ctx.quadraticCurveTo(-12, -11, -7, -18);
    ctx.quadraticCurveTo(-3, -24, 3, -23);
    ctx.quadraticCurveTo(9, -22, 11, -13);
    ctx.quadraticCurveTo(12.5, -2, 10, 7);
    ctx.quadraticCurveTo(0, 12, -10, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Clean soft thumb tucked naturally to inner side
    ctx.save();
    ctx.translate(-10.5, -1);
    ctx.rotate(-0.48);
    ctx.beginPath();
    ctx.roundRect(-3.8, -11, 7.6, 14, 3.8);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    // Delicate inner finger hints (clean & minimal, no jagged gaps)
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(75,36,53,0.45)';
    ctx.beginPath();
    ctx.moveTo(-4, -17);
    ctx.lineTo(-4, -7);
    ctx.moveTo(1.5, -19.5);
    ctx.lineTo(1.5, -7);
    ctx.moveTo(6.5, -16.5);
    ctx.lineTo(6.5, -8);
    ctx.stroke();
  } else {
    // Relaxed natural silhouette hanging smoothly downward
    ctx.beginPath();
    ctx.moveTo(-9.5, -7);
    ctx.quadraticCurveTo(-11, 6, -7.5, 16);
    ctx.quadraticCurveTo(-1, 21, 6.5, 17);
    ctx.quadraticCurveTo(11, 9, 9.5, -6);
    ctx.quadraticCurveTo(0, -11, -9.5, -7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Gentle inner thumb curve
    ctx.beginPath();
    ctx.ellipse(-9, 1, 4.6, 7.2, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Soft knuckle crease
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(75,36,53,0.35)';
    ctx.beginPath();
    ctx.moveTo(-1, 7);
    ctx.lineTo(-1, 15);
    ctx.moveTo(4, 6);
    ctx.lineTo(4, 14);
    ctx.stroke();
  }

  ctx.restore();
}

// ── Props attached cleanly to right hand position (hx, hy) ─────────────────
function drawPropAtHand(ctx: CanvasRenderingContext2D, prop: CharProp, hx: number, hy: number, angle = 0, biteLevel = 0) {
  if (prop === 'none') return;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(angle);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = ctx.lineCap = 'round';

  switch (prop) {
    case 'phone':
      P(ctx, 'M-12 -22q0-5 5-5h14q5 0 5 5v32q0 5-5 5h-14q-5 0-5-5z', '#f58fb5');
      E(ctx, 0, -18, 2.2, 2.2, '#fff');
      break;
    case 'lipgloss':
      P(ctx, 'M-7 -24h14v26h-14z', '#f79ab8');
      P(ctx, 'M-6 -42h12v18h-12z', '#fff');
      P(ctx, 'M-4 -18h8v14h-8z', '#e35d89');
      break;
    case 'spoons':
      // Shiny rounded metal teaspoon angled cleanly so rounded back glides under eye!
      ctx.save();
      ctx.rotate(-0.18);
      P(ctx, 'M-3.2 -2h6.4v40h-6.4z', '#d5e4ee');
      E(ctx, 0, -16, 12.5, 18, '#eef7fc', true);
      E(ctx, -3.5, -20, 4, 7.5, '#fff');
      ctx.restore();
      break;
    case 'icecube':
      P(ctx, 'M-16 -24h30v28h-30z', '#cfefff');
      P(ctx, 'M-12 -20h10v6h-10z', 'rgba(255,255,255,.88)', false);
      P(ctx, 'M-6 5q3 10-2 16', '#8ad2f5');
      break;
    case 'oatbowl':
      P(ctx, 'M-30 -16q0 28 30 28t30-28z', '#fff4e6');
      E(ctx, 0, -16, 30, 8.5, '#f0d8b3', true);
      E(ctx, 0, -17, 17, 4.5, '#f5c249');
      E(ctx, -13, -18, 4, 2, '#d8b07b');
      E(ctx, 13, -16, 3.5, 2, '#d8b07b');
      break;
    case 'toothbrush':
      ctx.save();
      ctx.rotate(-0.5);
      P(ctx, 'M-4 -42h8v56h-8z', '#8fe3c4');
      P(ctx, 'M4 -42h11v16H4z', '#fff');
      P(ctx, 'M6 -38h8M6 -34h8M6 -30h8', null);
      ctx.restore();
      break;
    case 'vaseline':
      P(ctx, 'M-16 -26h32v28q0 5-5 5h-22q-5 0-5-5z', '#fff7d6');
      P(ctx, 'M-18 -36h36v12h-36z', '#2f65b8');
      P(ctx, 'M-11 -16h22v10h-22z', '#e6f1ff');
      break;
    case 'washcloth':
      P(ctx, 'M-24 -22q22-10 46 2l-6 30q-20 8-40-4z', '#f8d7df');
      P(ctx, 'M-14 -12q14-4 26 2', 'rgba(255,255,255,.65)', false);
      break;
    case 'beet':
      E(ctx, 0, -22, 19, 18, '#a81e56', true);
      E(ctx, 0, -22, 12, 11, '#d83876');
      E(ctx, 0, -22, 6, 5.5, '#f26a9c');
      P(ctx, 'M0 -39l-6-10M0 -39l6-9', '#6da162');
      break;
    case 'scarf':
      P(ctx, 'M-24 -20q22-12 46 0l8 30q-20 6-46-2z', '#e9c8f2');
      P(ctx, 'M-14 -12q14-4 26 2', 'rgba(255,255,255,.72)', false);
      break;
    case 'lotion':
      P(ctx, 'M-14 -34h28v40q0 4-4 4h-20q-4 0-4-4z', '#fff3e8');
      P(ctx, 'M-4 -46h8v12h-8z', '#f5b8c9');
      P(ctx, 'M-9 -49h18v5h-18z', '#f5b8c9');
      P(ctx, 'M-10 -20h20v12h-20z', '#fde49b');
      break;
    case 'hanger':
      P(ctx, 'M0 -38q0-9 8-9t5 10l-13 6', null);
      P(ctx, 'M0 -31l-24 14h48z', '#f4c76b');
      P(ctx, 'M-24 -17h48v38h-48z', '#f5b8c9');
      break;
    case 'pencil':
      ctx.save();
      ctx.rotate(-0.65);
      P(ctx, 'M-4 -44h8v42h-8z', '#ffd447');
      P(ctx, 'M-4 -2h8l-4 10z', '#f2d2b0');
      P(ctx, 'M-4 -50h8v6h-8z', '#f58fb5');
      ctx.restore();
      break;
    case 'notebook':
      P(ctx, 'M-20 -34h40v46h-40z', '#b9d8f2');
      P(ctx, 'M-20 -34h9v46h-9z', '#4a77b5');
      P(ctx, 'M-5 -20h18M-5 -12h18M-5 -4h12', null);
      break;
    case 'mug':
      P(ctx, 'M16 -20q22-3 18 14t-20 10', null);
      P(ctx, 'M-16 -28h32v34q-2 10-16 10t-16-10z', '#fff');
      E(ctx, 0, -28, 16, 4.5, '#7a4a35', true);
      break;
    case 'lunchbag':
      P(ctx, 'M-22 -24h44l4 36h-52z', '#e8b989');
      P(ctx, 'M-22 -24l8-10h28l8 10z', '#d6a472');
      E(ctx, 0, -8, 5.5, 5.5, '#e66c8e');
      break;
    case 'tissue':
      P(ctx, 'M-20 -26q12-12 22 0q10-8 16 6l-10 22q-18 6-30-6z', '#ffffff');
      break;
    case 'shoe':
      P(ctx, 'M-26 -8q10-18 24-12l18 14q8 4 6 12h-48z', '#f598b5');
      P(ctx, 'M-26 2h48v5h-48z', '#fff');
      break;
    case 'crumpled-sheet':
      ctx.save();
      ctx.rotate(-0.14);
      P(ctx, 'M-21 -30l12 3 10-4 14 5-2 22 4 18-13 5-12-4-12 3-4-20z', '#fffdf8');
      ctx.strokeStyle = '#9db4cc';
      ctx.lineWidth = 1.6;
      P(ctx, 'M-13 -16h24M-12 -8h22M-14 0h18M-12 8h20', null);
      ctx.strokeStyle = 'rgba(130,115,105,0.45)';
      ctx.lineWidth = 1.3;
      P(ctx, 'M-15 -22l11 15 14-8M-4 -7l-6 18M4 2l10 10', null);
      ctx.strokeStyle = '#e0536d';
      ctx.lineWidth = 2.0;
      P(ctx, 'M4 -21l8-3M6 -15h7', null);
      ctx.restore();
      break;
    case 'folder':
      ctx.save();
      ctx.rotate(-0.08);
      P(ctx, 'M-20 -30h15l5 5h22v40h-42z', '#f4a9c4');
      P(ctx, 'M-16 -22h32v14h-32z', '#fffdf8');
      ctx.strokeStyle = '#a6bbd0';
      ctx.lineWidth = 1.4;
      P(ctx, 'M-11 -16h22M-11 -10h16', null);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      P(ctx, 'M-20 -18h42v33h-42z', '#f7bfd4');
      ctx.restore();
      break;
    case 'sketchbook':
      ctx.save();
      ctx.rotate(-0.12);
      P(ctx, 'M-22 -30h44v46h-44z', '#f6efe4');
      P(ctx, 'M-22 -30h8v46h-8z', '#e8a87c');
      // Spiral rings
      [-22, -12, -2, 8].forEach((sy) => E(ctx, -20, sy, 3.5, 2.2, '#695750', false));
      // Cute pastel doodle star & paint swatch
      E(ctx, 5, -10, 9, 9, '#ffd97d', true);
      E(ctx, 8, 6, 7, 5, '#8ecae6', true);
      P(ctx, 'M-6 2q8-12 20-4', null);
      ctx.restore();
      break;
    case 'iced-coffee':
      ctx.save();
      // Straw sticking out of dome lid
      P(ctx, 'M3 -48l6-14 5 2-6 14z', '#f48fb1');
      // Clear plastic cup body
      P(ctx, 'M-15 -26h30l-5 44h-20z', '#f7e5cc');
      // Caramel iced coffee swirl
      P(ctx, 'M-13 -14q13 6 26-2l-3 28h-20z', '#9b6440');
      P(ctx, 'M-12 -14q6 10 12 4t12 6l-1 14q-12-4-21 2z', '#c48f65', false);
      // Floating ice cubes
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.fillRect(-10, -21, 9, 8);
      ctx.fillRect(1, -18, 8, 8);
      // Kraft sleeve + cute heart
      P(ctx, 'M-14 -4h28l-2 16h-24z', '#e8c4a0');
      E(ctx, -2, 3, 2.8, 2.8, '#e35d89', false);
      E(ctx, 2, 3, 2.8, 2.8, '#e35d89', false);
      P(ctx, 'M-4.6 4.2l4.6 5.2 4.6-5.2', '#e35d89', false);
      // Dome lid
      P(ctx, 'M-17 -26q17-16 34 0z', 'rgba(255,255,255,0.78)');
      P(ctx, 'M-18 -27h36v4h-36z', '#ffffff');
      ctx.restore();
      break;
    case 'iced-coffee-duo':
      ctx.save();
      for (const ox of [-18, 18]) {
        ctx.save();
        ctx.translate(ox, ox < 0 ? 4 : -2);
        ctx.rotate(ox < 0 ? -0.11 : 0.11);
        P(ctx, 'M3 -48l6-14 5 2-6 14z', ox < 0 ? '#f48fb1' : '#85c7e8');
        P(ctx, 'M-15 -26h30l-5 44h-20z', '#f7e5cc');
        P(ctx, 'M-13 -14q13 6 26-2l-3 28h-20z', '#9b6440');
        P(ctx, 'M-12 -14q6 10 12 4t12 6l-1 14q-12-4-21 2z', '#c48f65', false);
        ctx.fillStyle = 'rgba(255,255,255,0.72)';
        ctx.fillRect(-10, -21, 9, 8);
        ctx.fillRect(1, -18, 8, 8);
        P(ctx, 'M-14 -4h28l-2 16h-24z', '#e8c4a0');
        E(ctx, -2, 3, 2.8, 2.8, '#e35d89', false);
        E(ctx, 2, 3, 2.8, 2.8, '#e35d89', false);
        P(ctx, 'M-4.6 4.2l4.6 5.2 4.6-5.2', '#e35d89', false);
        P(ctx, 'M-17 -26q17-16 34 0z', 'rgba(255,255,255,0.78)');
        P(ctx, 'M-18 -27h36v4h-36z', '#ffffff');
        ctx.restore();
      }
      ctx.restore();
      break;
    case 'heavy-bag':
      ctx.save();
      P(ctx, 'M-10 -34q10-16 20 0', null);
      P(ctx, 'M-24 -24q24-6 48 0l5 42q-29 8-58 0z', '#7b87a6');
      P(ctx, 'M-18 -2h36v18h-36z', '#5d6887');
      P(ctx, 'M-10 4h20', '#d8dfee');
      ctx.restore();
      break;
    case 'umbrella':
      ctx.save();
      ctx.rotate(0.28);
      P(ctx, 'M-4 -48h8l10 58h-28z', '#76a5d4');
      P(ctx, 'M-2 -48h4v58h-4z', '#9ec5ea', false);
      P(ctx, 'M-2 10v16q0 8 8 8t8-8', null);
      E(ctx, 0, -52, 4, 4, '#f2c14e', true);
      ctx.restore();
      break;
    case 'boba-cup':
      ctx.save();
      // Thick pastel straw
      P(ctx, 'M2 -54l7-14 7 3-7 14z', '#ff7fb0');
      // Tapered clear cup
      P(ctx, 'M-16 -28h32l-6 46h-20z', '#fff4e6');
      // Brown sugar milk tea gradient fill
      P(ctx, 'M-14 -14q14 5 28-2l-4 30h-20z', '#c48f62');
      // Drippy brown sugar glaze streaks
      P(ctx, 'M-13 -12q5 12 10 4t10 6t7-8v-6z', '#7d4a2d', false);
      // Glossy tapioca boba pearls!
      [
        [-6, 11],
        [0, 13],
        [6, 11],
        [-3, 6],
        [4, 7],
      ].forEach(([bx, by]) => {
        E(ctx, bx, by, 3.2, 3.2, '#2d1c19', false);
        E(ctx, bx - 1, by - 1, 1, 1, 'rgba(255,255,255,0.65)', false);
      });
      // Sealed dome lid + cute heart sticker
      P(ctx, 'M-18 -29q18-13 36 0z', 'rgba(255,255,255,0.82)');
      P(ctx, 'M-19 -29h38v4h-38z', '#ff9ec2');
      E(ctx, -2, -2, 2.5, 2.5, '#e85d8e', false);
      E(ctx, 2, -2, 2.5, 2.5, '#e85d8e', false);
      ctx.restore();
      break;
    case 'crossbody-bag':
      ctx.save();
      // Gold chain & leather strap arching up
      P(ctx, 'M-16 -20q16-24 32 0', null);
      // Classic vintage saddle-tan crossbody bag (well-loved, chic!)
      P(ctx, 'M-24 -20h48q5 0 5 5v28q0 12-12 12h-34q-12 0-12-12v-28q0-5 5-5z', '#9b6442');
      P(ctx, 'M-26 -20q26 22 52 0v-6h-52z', '#b37953');
      // Brass buckle clasp
      E(ctx, 0, -4, 6.5, 6.5, '#f2c14e', true);
      E(ctx, 0, -4, 3, 3, '#c49228', false);
      ctx.restore();
      break;
    case 'pizza-slice': {
      ctx.save();
      ctx.rotate(-0.22);
      // Clip away progressive scalloped bite notches from the cheesy tip as the character eats!
      ctx.save();
      const b = Math.min(3, Math.max(0, Math.floor(biteLevel)));
      if (b > 0) {
        ctx.beginPath();
        ctx.rect(-46, -34, 96, 80);
        // Cut scalloped bite arcs out from the tip moving back toward the crust
        if (b >= 1) {
          ctx.moveTo(-8 + 11, 24);
          ctx.arc(-8, 24, 11, 0, Math.PI * 2, true);
        }
        if (b >= 2) {
          ctx.moveTo(-12 + 12, 13);
          ctx.arc(-12, 13, 12, 0, Math.PI * 2, true);
          ctx.moveTo(4 + 10, 14);
          ctx.arc(4, 14, 10, 0, Math.PI * 2, true);
        }
        if (b >= 3) {
          ctx.moveTo(-4 + 14, 4);
          ctx.arc(-4, 4, 14, 0, Math.PI * 2, true);
        }
        ctx.clip('evenodd');
      }
      // Melty triangle slice
      P(ctx, 'M-26 -18l52 10-34 32z', '#ffda6b');
      // Melted cheese stretch & highlights
      P(ctx, 'M-18 -8l12 2M2 -2l8 2', 'rgba(255,255,255,0.65)', false);
      // Cute pepperoni circles
      E(ctx, -6, -4, 5.5, 5.5, '#d64545', true);
      E(ctx, 6, 2, 4.5, 4.5, '#d64545', true);
      E(ctx, -10, 8, 4.2, 4.2, '#d64545', true);
      // Golden puffy crust
      P(ctx, 'M-28 -22l56 11-5 10-54-11z', '#d99852');
      ctx.restore();
      // Tiny golden crumb dot right after a bite
      if (b > 0) {
        E(ctx, -11, 22 - b * 4, 1.8, 1.8, '#f0b84e', false);
        E(ctx, -2, 19 - b * 3, 1.4, 1.4, '#d99852', false);
      }
      ctx.restore();
      break;
    }
    case 'napkin':
      ctx.save();
      ctx.rotate(-0.1);
      P(ctx, 'M-20 -18h40l-4 32h-32z', '#fffaf5');
      P(ctx, 'M-18 -14h36l-1 4h-34z', '#f28b9c', false);
      P(ctx, 'M-12 -4h24M-10 4h18', 'rgba(75,36,53,0.18)', false);
      ctx.restore();
      break;
    case 'lunch-tray':
      ctx.save();
      P(ctx, 'M-34 -12h68l-6 28h-56z', '#e8a8c0');
      P(ctx, 'M-28 -8h26v18h-26z', '#fff6e0');
      E(ctx, 14, 0, 9, 8, '#f0a65a', true);
      P(ctx, 'M18 -18h14v18h-14z', '#fff');
      P(ctx, 'M18 -12h14v6h-14z', '#f58ab0', false);
      ctx.restore();
      break;
    case 'journal-pen':
      ctx.save();
      ctx.rotate(-0.16);
      // Aesthetic blush hardcover journal
      P(ctx, 'M-22 -32h42v50h-42z', '#f4b5cb');
      P(ctx, 'M-22 -32h8v50h-8z', '#c46c8e');
      P(ctx, 'M-6 -14h18M-6 -6h14', 'rgba(255,255,255,0.8)', false);
      // Gold elastic band + tucked pen
      P(ctx, 'M10 -32v50', '#f2c14e');
      P(ctx, 'M22 -28h5v42h-5z', '#3b2435');
      E(ctx, 24.5, -28, 3, 3, '#f2c14e', false);
      ctx.restore();
      break;
    case 'tripod-phone':
      ctx.save();
      // Sleek matte tripod stick + phone recording light
      P(ctx, 'M-2.5 -10h5v46h-5z', '#3a3442');
      P(ctx, 'M-15 -34h30v26h-30z', '#231f2e');
      P(ctx, 'M-11 -30h22v18h-22z', '#68d8f0', false);
      E(ctx, 8, -26, 2.8, 2.8, '#ff4d6d', false);
      ctx.restore();
      break;
    default:
      break;
  }
  ctx.restore();
}

// ── Face & Live On-Face Product Trails (+ Visible Glow-Up States!) ──────────
function face(
  ctx: CanvasRenderingContext2D,
  o: Required<Pick<CharDrawOpts, 'expr' | 'mouthOpen' | 'blink'>> & {
    blushGlow?: boolean;
    glowState?: GlowState;
    pose?: ActionPose;
    time?: number;
    lookX?: number;
    lookY?: number;
  },
  iris: string,
  lashes: boolean
) {
  const e = o.expr;
  const gs = o.glowState;
  const blink = Math.min(1, Math.max(0, o.blink));
  const pose = o.pose ?? 'idle';
  const t = o.time ?? 0;
  const rawLookX = Math.max(-1, Math.min(1, o.lookX ?? 0));
  const lookY = Math.max(-1, Math.min(1, o.lookY ?? 0));
  // Subtle 2.5D head-turn cluster shift so characters clearly look at each other when speaking!
  const faceShiftX = rawLookX * 5.8;
  const hasGazeTarget = Math.abs(rawLookX) > 0.08;
  // Side-eye & smirk default right only in solo shots; in two-shots they track the partner!
  const eyeGazeDir = (e === 'sideeye' || e === 'smirk') && !hasGazeTarget ? 1 : rawLookX;

  ctx.save();
  ctx.translate(faceShiftX, lookY * 2.2);

  // Soft rosy cheeks (extra warm on Day 30, blush, laughing, shy-smile, flustered, or subtle tint on stung!)
  const extraRosy =
    o.blushGlow ||
    e === 'laugh' ||
    e === 'shy-smile' ||
    e === 'flustered' ||
    pose === 'dab-lips' ||
    pose === 'scrub-cheeks' ||
    pose === 'rub-mask';
  [151, 249].forEach((x) => {
    const cg = ctx.createRadialGradient(x, 210, 2, x, 210, e === 'flustered' ? 28 : extraRosy ? 20 : 15);
    if (gs === 'day1') {
      cg.addColorStop(0, 'rgba(205, 146, 140, 0.28)');
      cg.addColorStop(1, 'rgba(205, 146, 140, 0)');
    } else if (e === 'flustered') {
      // Soft realistic embarrassment flush haze across the cheeks (NEVER cartoonish neon dots!)
      cg.addColorStop(0, 'rgba(232, 92, 118, 0.56)');
      cg.addColorStop(0.55, 'rgba(238, 128, 142, 0.28)');
      cg.addColorStop(1, 'rgba(238, 128, 142, 0)');
    } else if (e === 'stung') {
      cg.addColorStop(0, 'rgba(222, 126, 134, 0.36)');
      cg.addColorStop(1, 'rgba(222, 126, 134, 0)');
    } else if (e === 'shy-smile') {
      cg.addColorStop(0, 'rgba(248, 132, 158, 0.56)');
      cg.addColorStop(1, 'rgba(248, 132, 158, 0)');
    } else if (extraRosy) {
      cg.addColorStop(0, 'rgba(255, 118, 152, 0.62)');
      cg.addColorStop(1, 'rgba(255, 118, 152, 0)');
    } else {
      cg.addColorStop(0, 'rgba(244, 142, 148, 0.48)');
      cg.addColorStop(1, 'rgba(244, 142, 148, 0)');
    }
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(x, 210, e === 'flustered' ? 28 : extraRosy ? 21 : 16, e === 'flustered' ? 14 : extraRosy ? 12.5 : 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Day 1 visible dull/puffy/blemished morning skin cues!
  if (gs === 'day1') {
    ctx.save();
    [170, 230].forEach((ex) => {
      E(ctx, ex, 206, 19, 8.5, 'rgba(156, 128, 134, 0.34)');
      ctx.strokeStyle = 'rgba(116, 86, 94, 0.55)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(ex, 200, 15, 0.32, Math.PI - 0.32);
      ctx.stroke();
    });
    [
      [158, 222, 4.4],
      [172, 232, 3.4],
      [212, 238, 4.0],
      [242, 224, 3.6],
    ].forEach(([bx, by, br]) => {
      E(ctx, bx, by, br + 2.2, br + 1.8, 'rgba(218, 118, 112, 0.32)');
      E(ctx, bx, by, br, br * 0.9, '#cf7674');
      E(ctx, bx - 1.2, by - 1.1, br * 0.34, br * 0.28, 'rgba(255, 224, 218, 0.78)');
    });
    ctx.restore();
  }

  // Day 3: Bright eyes + clear chin & cheek texture/blemishes
  if (gs === 'day3') {
    ctx.save();
    E(ctx, 155, 214, 22, 14, 'rgba(176, 134, 122, 0.28)');
    E(ctx, 245, 214, 22, 14, 'rgba(176, 134, 122, 0.28)');
    E(ctx, 200, 236, 20, 11, 'rgba(182, 130, 122, 0.24)');
    const bAlpha = pose === 'rub-mask' ? 0.42 : 1;
    ctx.globalAlpha = bAlpha;
    [
      [154, 217, 5.2],
      [169, 228, 4.0],
      [148, 204, 3.2],
      [244, 218, 5.0],
      [231, 229, 3.8],
      [194, 239, 4.8],
      [209, 236, 4.2],
      [202, 244, 3.4],
    ].forEach(([bx, by, br]) => {
      E(ctx, bx, by, br + 3.2, br + 2.6, 'rgba(218, 98, 98, 0.35)');
      E(ctx, bx, by, br, br * 0.9, '#c96566');
      E(ctx, bx - 1.3, by - 1.3, br * 0.36, br * 0.3, 'rgba(255, 222, 214, 0.85)');
    });
    ctx.restore();
  }

  // Day 5 disaster: unblended bright neon-pink beet blush circles high on cheeks!
  if (e === 'beet' || gs === 'day5') {
    const fade = pose === 'scrub-cheeks' ? 0.68 + 0.25 * Math.sin(t * 4) : 1;
    ctx.save();
    ctx.globalAlpha = fade;
    [151, 249].forEach((x) => {
      E(ctx, x, 206, 18.5, 18.5, '#ff3580');
      E(ctx, x - 5, 200, 5.2, 3.2, 'rgba(255,255,255,.58)');
    });
    ctx.restore();
  }

  // Visible creamy oat mask patches on cheeks during 'rub-mask'
  if (pose === 'rub-mask') {
    ctx.save();
    E(ctx, 156, 208, 21, 14, 'rgba(255, 246, 222, 0.78)');
    E(ctx, 244, 208, 21, 14, 'rgba(255, 246, 222, 0.78)');
    [
      [150, 206],
      [162, 212],
      [238, 204],
      [249, 211],
    ].forEach(([ox, oy]) => E(ctx, ox, oy, 2.6, 1.8, '#d4a96a'));
    ctx.restore();
  }

  // Dewy cheekbone glow sheen
  if (
    gs === 'day30' ||
    pose === 'apply-lotion' ||
    pose === 'press-lashes' ||
    pose === 'dab-lips' ||
    o.blushGlow
  ) {
    ctx.save();
    E(ctx, 147, 198, 7.5, 3.4, `rgba(255,255,255,${0.55 + 0.22 * Math.sin(t * 4)})`);
    E(ctx, 253, 198, 7.5, 3.4, `rgba(255,255,255,${0.55 + 0.22 * Math.sin(t * 4)})`);
    ctx.restore();
  }

  // ── Expressive Ava-Style Eyes (crisp sclera, big glossy catchlights, fanned lashes, partner gaze!) ──
  const m = Math.min(1, Math.max(0, o.mouthOpen));
  (
    [
      [170, -1],
      [230, 1],
    ] as const
  ).forEach(([x, s]) => {
    // Subtle perspective narrowing on the far eye when head turns toward partner
    const farCompress = Math.sign(rawLookX) === s ? 1 - Math.abs(rawLookX) * 0.055 : 1;

    ctx.save();
    ctx.translate(x, 186);
    ctx.scale(farCompress, 1);
    ctx.translate(-x, -186);

    if (e === 'laugh' || pose === 'spoon-eyes' || pose === 'splash-water') {
      // Joyful thick curved closed-arch eyes (^ ^) with cute corner flick
      ctx.save();
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(3.6, ctx.lineWidth * 1.45);
      ctx.lineCap = 'round';
      P(ctx, `M${x - 18} 191Q${x} 168 ${x + 18} 191`);
      if (lashes) {
        ctx.lineWidth = Math.max(2.6, ctx.lineWidth * 0.72);
        P(ctx, `M${x + s * 17} 187l${s * 6} -6`);
      }
      ctx.restore();
      ctx.restore();
      return;
    }

    if (blink > 0.85) {
      ctx.save();
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(3.2, ctx.lineWidth * 1.25);
      ctx.lineCap = 'round';
      P(ctx, `M${x - 18} 187Q${x} 200 ${x + 18} 187`);
      ctx.restore();
      ctx.restore();
      return;
    }

    const irisR = e === 'shock' ? 9.5 : e === 'stung' ? 11.4 : e === 'flustered' ? 10.6 : 12.2;
    const eyeRy = e === 'shock' ? 19.5 : e === 'stung' ? 16.5 : 18.2;
    ctx.save();
    ctx.translate(x, 187);
    ctx.scale(1, Math.max(0.08, 1 - blink));
    ctx.translate(-x, -187);

    // Clip eyelids cleanly for movie-grade half-lidded / narrow / deadpan / glare expressions!
    ctx.save();
    if (e === 'tired' || e === 'worried') {
      ctx.beginPath();
      ctx.rect(x - 22, 182, 44, 28);
      ctx.clip();
    } else if (e === 'unimpressed') {
      // Calm heavy half-lid deadpan poise (Trick #2 calm pause & "Are you done?")
      ctx.beginPath();
      ctx.rect(x - 22, 183, 44, 25);
      ctx.clip();
    } else if (e === 'glare') {
      // Sharp protective narrowed glare
      ctx.beginPath();
      ctx.moveTo(x - 22, s < 0 ? 180 : 185);
      ctx.lineTo(x + 22, s < 0 ? 185 : 180);
      ctx.lineTo(x + 22, 208);
      ctx.lineTo(x - 22, 208);
      ctx.closePath();
      ctx.clip();
    } else if (e === 'smirk') {
      // Cool confident slightly half-lidded mean-girl almond gaze
      ctx.beginPath();
      ctx.rect(x - 22, 180.5, 44, 28);
      ctx.clip();
    } else if (e === 'stung') {
      // Vulnerable quiet hurt — slightly tense soft lids, NOT bugged-out circles
      ctx.beginPath();
      ctx.rect(x - 22, 179.5, 44, 27);
      ctx.clip();
    } else if (e === 'flustered') {
      ctx.beginPath();
      ctx.rect(x - 22, 178, 44, 28);
      ctx.clip();
    } else if (e === 'eyeroll') {
      // Dramatic half-lidded eye-roll frame!
      ctx.beginPath();
      ctx.rect(x - 22, 176, 44, 28);
      ctx.clip();
    } else if (e === 'sideeye' || e === 'firm') {
      ctx.beginPath();
      ctx.rect(x - 22, 180, 44, 29);
      ctx.clip();
    } else if (e === 'thoughtful' || e === 'confident') {
      ctx.beginPath();
      ctx.rect(x - 22, 178.5, 44, 30);
      ctx.clip();
    }
    E(ctx, x, 186, 18.2, eyeRy, '#FFFFFF', true);
    ctx.clip();

    // Iris follows partner gaze direction crisply — or sweeps dramatically UP-AND-AROUND during eyeroll!
    const rollCycle = (t * 1.15) % 1;
    const rollAngle = Math.PI * (0.15 + rollCycle * 0.72);
    const glanceX =
      e === 'eyeroll'
        ? Math.cos(rollAngle) * 7.5
        : e === 'sideeye'
          ? eyeGazeDir * 6.5
          : e === 'smirk'
            ? (hasGazeTarget ? eyeGazeDir * 5.2 : 3.2)
            : hasGazeTarget
              ? eyeGazeDir * 5.2
              : -s * 0.6;
    const glanceY =
      e === 'eyeroll'
        ? 182 - Math.sin(rollAngle) * 10.5
        : (e === 'sideeye' ? 189 : e === 'unimpressed' ? 188 : e === 'stung' ? 188.5 : 187) + lookY * 3.0;
    E(ctx, x + glanceX, glanceY, irisR, irisR, iris);
    // Darker rich upper iris shadow ring for animated-film eye depth
    E(ctx, x + glanceX, glanceY - 1.5, irisR * 0.62, irisR * 0.62, '#22161E');
    // Glossy dual catchlights (big top-left + tiny crisp lower-right)
    E(ctx, x + glanceX + (rawLookX < 0 ? 3.2 : -3.4), glanceY - 4.4, e === 'stung' ? 4.8 : 4.4, e === 'stung' ? 4.6 : 4.2, '#FFFFFF');
    E(ctx, x + glanceX + (rawLookX < 0 ? -3.4 : 3.6), glanceY + 4.4, e === 'stung' ? 2.6 : 2.2, e === 'stung' ? 2.6 : 2.2, '#FFFFFF');
    if (gs === 'day30' || e === 'confident') E(ctx, x + glanceX + 5.2, glanceY - 1.2, 1.9, 1.9, '#FFF5C4');
    ctx.restore();

    // Eyelid outlines + expressive eyelashes matched to each acting state!
    if (e === 'unimpressed') {
      ctx.save();
      ctx.strokeStyle = '#331A27';
      ctx.lineWidth = Math.max(4.1, ctx.lineWidth * 1.7);
      ctx.lineCap = 'round';
      P(ctx, `M${x - 20} 183H${x + 20}`);
      if (lashes) {
        ctx.lineWidth = Math.max(2.5, ctx.lineWidth * 0.66);
        P(ctx, `M${x + s * 19} 183l${s * 7} -3`);
      }
      ctx.restore();
    } else if (e === 'glare') {
      ctx.save();
      ctx.strokeStyle = '#331A27';
      ctx.lineWidth = Math.max(4.2, ctx.lineWidth * 1.75);
      ctx.lineCap = 'round';
      P(ctx, `M${x - 20} ${s < 0 ? 180 : 185}L${x + 20} ${s < 0 ? 185 : 180}`);
      if (lashes) {
        ctx.lineWidth = Math.max(2.6, ctx.lineWidth * 0.66);
        P(ctx, `M${x + s * 19} ${180}l${s * 7.5} -4.5`);
      }
      ctx.restore();
    } else if (e === 'smirk') {
      ctx.save();
      ctx.strokeStyle = '#331A27';
      ctx.lineWidth = Math.max(4.0, ctx.lineWidth * 1.65);
      ctx.lineCap = 'round';
      P(ctx, `M${x - 20} 181Q${x} 177 ${x + 20} 181`);
      if (lashes) {
        ctx.lineWidth = Math.max(2.7, ctx.lineWidth * 0.7);
        P(ctx, `M${x + s * 19} 180l${s * 8} -5M${x + s * 16} 179l${s * 6} -7.5`);
      }
      ctx.restore();
    } else if (e === 'stung') {
      ctx.save();
      ctx.strokeStyle = '#331A27';
      ctx.lineWidth = Math.max(3.6, ctx.lineWidth * 1.48);
      ctx.lineCap = 'round';
      // Soft tense upper lid + subtle hurt lower lid crease
      P(ctx, `M${x - 19} ${180 + s * -1.4}Q${x} 173 ${x + 19} ${180 + s * 1.4}`);
      ctx.strokeStyle = 'rgba(130, 74, 86, 0.36)';
      ctx.lineWidth = 1.9;
      P(ctx, `M${x - 11} 204q11 2.2 22 0`);
      if (lashes) {
        ctx.strokeStyle = '#331A27';
        ctx.lineWidth = Math.max(2.4, ctx.lineWidth * 0.64);
        P(ctx, `M${x + s * 18} 179l${s * 6.5} -3.5`);
      }
      ctx.restore();
    } else if (e === 'flustered') {
      ctx.save();
      ctx.strokeStyle = '#331A27';
      ctx.lineWidth = Math.max(3.9, ctx.lineWidth * 1.58);
      ctx.lineCap = 'round';
      P(ctx, `M${x - 19} ${179 + s * 1.5}Q${x} 173 ${x + 19} ${179 - s * 1.5}`);
      if (lashes) {
        ctx.lineWidth = Math.max(2.5, ctx.lineWidth * 0.64);
        P(ctx, `M${x + s * 18} 178l${s * 7} -3.5`);
      }
      ctx.restore();
    } else if (e === 'eyeroll') {
      ctx.save();
      ctx.strokeStyle = '#331A27';
      ctx.lineWidth = Math.max(4.0, ctx.lineWidth * 1.65);
      ctx.lineCap = 'round';
      P(ctx, `M${x - 20} 178Q${x} 171 ${x + 20} 178`);
      if (lashes) {
        ctx.lineWidth = Math.max(2.6, ctx.lineWidth * 0.66);
        P(ctx, `M${x + s * 19} 177l${s * 7.5} -5`);
      }
      ctx.restore();
    } else if (e === 'sideeye' || e === 'firm') {
      ctx.save();
      ctx.strokeStyle = '#331A27';
      ctx.lineWidth = Math.max(4.0, ctx.lineWidth * 1.65);
      ctx.lineCap = 'round';
      if (e === 'firm') {
        P(ctx, `M${x - 20} ${180 - s * 2}Q${x} 178 ${x + 20} ${180 + s * 2}`);
      } else {
        P(ctx, `M${x - 20} 181H${x + 20}`);
      }
      if (lashes) {
        ctx.lineWidth = Math.max(2.6, ctx.lineWidth * 0.68);
        P(ctx, `M${x + s * 19} 181l${s * 7.5} -4M${x + s * 17} 181l${s * 5.5} -8`);
      }
      ctx.restore();
    } else if (e === 'tired' || e === 'worried') {
      ctx.save();
      ctx.strokeStyle = '#331A27';
      ctx.lineWidth = Math.max(3.6, ctx.lineWidth * 1.45);
      ctx.lineCap = 'round';
      P(ctx, `M${x - 19} ${183 + s * -1.8}Q${x} 179 ${x + 19} ${183 + s * 1.8}`);
      if (lashes) {
        ctx.lineWidth = Math.max(2.4, ctx.lineWidth * 0.68);
        P(ctx, `M${x + s * 18} 183l${s * 6.5} -2`);
      }
      ctx.restore();
    } else if (e === 'thoughtful' || e === 'confident') {
      ctx.save();
      ctx.strokeStyle = '#331A27';
      ctx.lineWidth = Math.max(3.8, ctx.lineWidth * 1.52);
      ctx.lineCap = 'round';
      P(ctx, `M${x - 19} 179Q${x} 167 ${x + 19} 179`);
      if (lashes) {
        ctx.lineWidth = Math.max(2.5, ctx.lineWidth * 0.64);
        P(ctx, `M${x + s * 18} 177l${s * 7.5} -3.8M${x + s * 16} 174l${s * 5.5} -6.5`);
      }
      ctx.restore();
    } else {
      ctx.save();
      ctx.strokeStyle = '#331A27';
      ctx.lineWidth = Math.max(3.8, ctx.lineWidth * (gs === 'day30' ? 1.85 : 1.6));
      ctx.lineCap = 'round';
      P(ctx, `M${x - 20} 177Q${x} 159 ${x + 20} 177`);
      if (lashes || gs === 'day30') {
        const len = gs === 'day30' ? 9 : 7.5;
        ctx.lineWidth = Math.max(2.5, ctx.lineWidth * 0.62);
        P(
          ctx,
          `M${x + s * 19} 175l${s * len} ${-len * 0.75}` +
            `M${x + s * 16} 171l${s * (len * 0.8)} ${-len * 0.95}` +
            `M${x + s * 20} 178l${s * (len * 0.72)} ${-len * 0.25}`
        );
      }
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
  });

  if (e === 'tired' && gs !== 'day1') {
    ctx.save();
    ctx.strokeStyle = 'rgba(130, 82, 92, 0.55)';
    ctx.lineWidth = 2.0;
    P(ctx, 'M156 208q14 6 28 0M216 208q14 6 28 0');
    ctx.restore();
  }

  // ── Bold Expressive Eyebrows (major emotion driver — subtly alive even when silent!) ──
  const silentBrowDrift = m <= 0.08 ? Math.sin(t * 2.1) * (e === 'unimpressed' ? 0.5 : 1.5) : 0;
  const browLift =
    (e === 'shock' ? -11 : e === 'laugh' ? -4.5 : e === 'beet' ? -3 : e === 'stung' ? -2.2 : e === 'flustered' ? -1.5 : e === 'glare' ? 4.5 : e === 'unimpressed' ? 2.5 : gs === 'day30' ? -2.5 : 0) -
    m * (e === 'unimpressed' ? 1.4 : 4.0) +
    silentBrowDrift;
  ctx.save();
  ctx.translate(0, browLift);
  ctx.strokeStyle = '#3B2129';
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  if (e === 'tired' || e === 'beet' || e === 'worried' || e === 'stung') {
    // Hurt/vulnerable inner-up pinched brows (/  \) — subtle for stung, deeper for worried
    if (e === 'stung') {
      P(ctx, 'M151 157q16-2 32-8.5M217 148.5q16 6.5 32 8.5');
    } else {
      P(ctx, 'M150 158q16-3 33-11M217 147q17 8 33 11');
    }
  } else if (e === 'glare') {
    // Fierce protective angled brows (\  /)
    P(ctx, 'M149 144q17 7 34 15M217 159q17-8 34-15');
  } else if (e === 'flustered') {
    // Embarrassed upset brows drawn tight together
    P(ctx, 'M150 148q17 3 33 9M217 157q16-6 33-9');
  } else if (e === 'eyeroll') {
    // Exaggerated lifted sarcastic eyebrows
    P(ctx, 'M149 143q17-12 34-2M217 141q17-10 34 2');
  } else if (e === 'unimpressed') {
    // Perfectly flat cool unbothered brows
    P(ctx, 'M151 154H183M217 154H249');
  } else if (e === 'smirk') {
    // One eyebrow arched slyly higher!
    const archRight = eyeGazeDir >= 0;
    if (archRight) {
      P(ctx, 'M150 156q17 2 33 1M217 150q16-14 33-1');
    } else {
      P(ctx, 'M150 149q17-14 33 1M217 157q16 1 33-2');
    }
  } else if (e === 'firm') {
    // Focused/serious gentle stern brows (\  /)
    P(ctx, 'M150 149q17 4 33 10M217 159q16-6 33-10');
  } else if (e === 'thoughtful') {
    // Soft reflective brows (slightly drawn together, calm)
    P(ctx, 'M151 157q16-6 32-4M217 153q16-2 32 4');
  } else if (e === 'confident' || e === 'shy-smile') {
    P(ctx, 'M151 155q16-10 32-2M217 153q16-8 32 2');
  } else if (e === 'neutral') {
    // Calm relaxed neutral brows
    P(ctx, 'M151 156q16-5 32-1M217 155q16-4 32 1');
  } else if (e === 'sideeye') {
    const cockRight = eyeGazeDir >= 0;
    if (cockRight) {
      P(ctx, 'M150 157q17 4 33 2M217 149q16-12 33-2');
    } else {
      P(ctx, 'M150 147q17-10 33 2M217 159q16 2 33-2');
    }
  } else if (e === 'shock') {
    P(ctx, 'M150 156q17-15 33-2M217 154q16-13 33 2');
  } else if (e === 'laugh') {
    P(ctx, 'M151 154q17-12 32-2M217 152q15-10 32 2');
  } else if (gs === 'day30') {
    P(ctx, 'M151 154q16-11 32-2M217 152q16-9 32 2');
  } else {
    P(ctx, 'M151 156q16-9 32-1M217 155q16-8 32 1');
  }
  ctx.restore();

  // Cute tiny centered soft nose curve
  ctx.save();
  ctx.strokeStyle = 'rgba(130, 74, 68, 0.72)';
  ctx.lineWidth = 2.4;
  P(ctx, 'M198 205q2.5 3.5 5 0.5');
  ctx.restore();

  // ── Emotion-Matched Expressive Talking Mouths (Ava-Style D-smile / O / tight sass!) ──
  if (m > 0.08) {
    ctx.save();
    if (e === 'shock' || e === 'beet') {
      // Tall surprised rounded talking O mouth
      const rx = 9.5 + 4 * m;
      const ry = 7 + 12.5 * m;
      const my = 227 + 2 * m;
      ctx.beginPath();
      ctx.ellipse(200, my, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#6B1D35';
      ctx.fill();
      ctx.save();
      ctx.clip();
      if (m > 0.28) {
        ctx.fillStyle = '#F2869C';
        ctx.beginPath();
        ctx.ellipse(200, my + ry * 0.72, rx * 0.74, ry * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.stroke();
    } else if (
      e === 'sideeye' ||
      e === 'smirk' ||
      e === 'tired' ||
      e === 'worried' ||
      e === 'stung' ||
      e === 'unimpressed' ||
      e === 'glare' ||
      e === 'firm' ||
      e === 'thoughtful' ||
      e === 'neutral' ||
      e === 'flustered'
    ) {
      // Natural emotion-matched talking mouth (smug tilt for smirk, tight flat for unimpressed/glare, tense for flustered!)
      const rx = e === 'unimpressed' ? 8.0 + 3.5 * m : e === 'flustered' ? 12.5 + 5.5 * m : 9.5 + 4.5 * m;
      const ry = e === 'unimpressed' ? 2.4 + 5.2 * m : e === 'flustered' ? 5.5 + 10.5 * m : 3.2 + 8.0 * m;
      const my = 228 + (e === 'worried' || e === 'tired' || e === 'stung' ? 1.5 : 0);
      ctx.translate(200, my);
      if (e === 'sideeye' || e === 'smirk') ctx.rotate(eyeGazeDir >= 0 ? -0.14 : 0.14);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#6B1D35';
      ctx.fill();
      ctx.save();
      ctx.clip();
      if (m > 0.25 && e !== 'worried' && e !== 'stung') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-rx, -ry - 1, rx * 2, ry * 0.4 + 2);
      }
      if (e === 'flustered' && m > 0.25) {
        ctx.fillStyle = '#F2869C';
        ctx.beginPath();
        ctx.ellipse(0, ry * 0.72, rx * 0.7, ry * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    } else {
      // Crisp happy D-shaped talking mouth with bright upper teeth & rosy tongue!
      const hw = 14 + 6.5 * m;
      const dh = 6 + 15 * m;
      const topY = 220 + (1 - m) * 2.5;
      ctx.beginPath();
      ctx.moveTo(200 - hw, topY);
      ctx.quadraticCurveTo(200, topY + 2.5, 200 + hw, topY);
      ctx.quadraticCurveTo(200 + hw * 0.9, topY + dh * 1.18, 200, topY + dh * 1.18);
      ctx.quadraticCurveTo(200 - hw * 0.9, topY + dh * 1.18, 200 - hw, topY);
      ctx.closePath();
      ctx.fillStyle = '#6B1D35';
      ctx.fill();
      ctx.save();
      ctx.clip();
      // Crisp white upper teeth band
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(200 - hw - 1, topY - 1, hw * 2 + 2, 5.2 + m * 2.8);
      // Soft rosy tongue curve
      if (m > 0.22) {
        ctx.fillStyle = '#F2869C';
        ctx.beginPath();
        ctx.ellipse(200, topY + dh * 1.05, hw * 0.65, dh * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
    ctx.restore();
  } else if (pose === 'eat-pizza') {
    // Realistic natural pizza eating cycle: open slightly to take a bite, then rhythmically chew with puffed cheek!
    const cycle = (t * 0.42) % 1;
    const isBiting = cycle > 0.14 && cycle < 0.34;
    if (isBiting) {
      const bOpen = Math.sin(((cycle - 0.14) / 0.2) * Math.PI);
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(200, 227, 10.5 + bOpen * 2.5, 5 + bOpen * 9.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#6B1D35';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();
    } else {
      // Rhythmic chewing motion + tiny adorable cheek puff while munching!
      const chew = Math.abs(Math.sin(t * 7.8));
      const sideShift = Math.sin(t * 3.9) * 2.4;
      ctx.save();
      // Subtle warm puffed chewing cheek
      E(ctx, 219, 214, 7 + chew * 4.5, 5.5 + chew * 2.5, 'rgba(242,148,158,0.34)', false);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(191 + sideShift * 0.4, 227 + chew * 1.4);
      ctx.quadraticCurveTo(200 + sideShift, 229.5 + chew * 3.6, 209 + sideShift * 0.4, 227 + chew * 1.2);
      ctx.stroke();
      ctx.restore();
    }
  } else if (e === 'laugh') {
    // Big bright joyful D-smile
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(180, 219);
    ctx.quadraticCurveTo(200, 223, 220, 219);
    ctx.quadraticCurveTo(216, 240, 200, 240);
    ctx.quadraticCurveTo(184, 240, 180, 219);
    ctx.closePath();
    ctx.fillStyle = '#6B1D35';
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(178, 218, 44, 7.5);
    ctx.fillStyle = '#F2869C';
    ctx.beginPath();
    ctx.ellipse(200, 239, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  } else if (e === 'shock') {
    E(ctx, 200, 228, 9, 11.5, '#6B1D35', true);
  } else if (e === 'stung') {
    // Subtle hurt tight pressed lips with tiny downturned edge (NO giant gaping O mouth!)
    P(ctx, 'M190 229q10-2.5 20 1.2');
  } else if (e === 'flustered') {
    // Tense embarrassed open-shout/grimace mouth (realistic flashback acting!)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(200, 229, 12.5, 7.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#6B1D35';
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(186, 221, 28, 4.2);
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();
  } else if (e === 'unimpressed') {
    // Flat cool deadpan closed line
    P(ctx, 'M190 227H210');
  } else if (e === 'glare') {
    // Sharp straight protective line
    P(ctx, 'M189 229q11-3.2 22 0');
  } else if (e === 'smirk') {
    // Cool smug asymmetric half-smirk!
    if (eyeGazeDir >= 0) P(ctx, 'M189 228q13 3.2 25-7.2');
    else P(ctx, 'M186 220.8q12 10.4 25 7.2');
  } else if (e === 'confident') {
    // Effortless poised closed smile
    P(ctx, 'M187 225q13 9.2 26-1');
  } else if (e === 'shy-smile') {
    // Delicate sweet grateful smile
    P(ctx, 'M190 225q10 7.2 20 0');
  } else if (e === 'tired' || e === 'worried') {
    // Expressive small worried/uneasy downturn mouth (zero accidental smile!)
    P(ctx, 'M189 231q11-7 22 0');
  } else if (e === 'firm') {
    // Composed straight firm mouth
    P(ctx, 'M188 228q12-2 24 0');
  } else if (e === 'thoughtful') {
    // Small reflective slightly-off-center closed mouth
    P(ctx, 'M191 228q9 1 18-1.5');
  } else if (e === 'neutral') {
    // Calm natural relaxed closed lips
    P(ctx, 'M189 227q11 2.2 22 0');
  } else if (e === 'eyeroll') {
    // Flat annoyed scoffing smirk
    P(ctx, 'M189 229q10-4 22 2');
  } else if (e === 'sideeye') {
    if (eyeGazeDir >= 0) P(ctx, 'M189 229q12 2 23-5');
    else P(ctx, 'M188 224q11 7 23 5');
  } else if (e === 'beet') {
    P(ctx, 'M186 228q5-7 9 0t9 0t9 0');
  } else {
    // Gentle warm smile (reserved for genuinely positive 'sweet' beats)
    P(ctx, 'M188 224q12 8.5 24 0', null);
  }
  if (gs === 'day30' && m <= 0.1 && (e === 'sweet' || e === 'laugh')) {
    E(ctx, 203, 227, 4, 1.8, 'rgba(255,255,255,0.78)');
  }

  ctx.restore();
}

const HEAD = 'M133 165q0 82 67 85q67-3 67-85q0-75-67-75t-67 75';
const TORSO = 'M183 268Q162 280 164 310q12 40-5 98h86q-18-55-2-95q-8-35-27-45z';

function shine(ctx: CanvasRenderingContext2D, d: string) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,.32)';
  ctx.lineWidth *= 2;
  P(ctx, d);
  ctx.restore();
}

// ── Live On-Face Particle FX during Physical Grooming Actions! ──────────────
function drawActionFX(ctx: CanvasRenderingContext2D, pose: ActionPose, t: number) {
  if (pose === 'scrub-cheeks') {
    // Foamy white soap bubbles popping on both cheeks!
    ctx.save();
    for (let i = 0; i < 8; i++) {
      const side = i < 4 ? -1 : 1;
      const idx = i % 4;
      const bx = 200 + side * (46 + Math.sin(t * 7 + idx * 1.9) * 14);
      const by = 208 + Math.cos(t * 6.5 + idx * 2.1) * 12;
      const r = 4.5 + (idx % 3) * 2.5;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.strokeStyle = '#9ACCE6';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  } else if (pose === 'spoon-eyes') {
    // Cool frosty cyan shimmer arcs sweeping under both eyes!
    ctx.save();
    const glowA = 0.55 + 0.35 * Math.sin(t * 6);
    ctx.strokeStyle = `rgba(148, 224, 255, ${glowA})`;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(170, 200, 20, 0.25, Math.PI - 0.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(230, 200, 20, 0.25, Math.PI - 0.25);
    ctx.stroke();
    ctx.restore();
  } else if (pose === 'splash-water') {
    // Sparkling water droplets radiating off face!
    ctx.save();
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 + t * 2;
      const dist = 42 + ((t * 58 + i * 17) % 44);
      const wx = 200 + Math.cos(ang) * dist;
      const wy = 202 + Math.sin(ang) * dist * 0.72;
      ctx.fillStyle = 'rgba(130, 212, 255, 0.86)';
      ctx.beginPath();
      ctx.arc(wx, wy, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (pose === 'washcloth-lips') {
    // Gentle rising warm steam wisps!
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const sx = 186 + i * 14;
      const sy = 216 - ((t * 24 + i * 12) % 34);
      ctx.globalAlpha = 1 - ((t * 24 + i * 12) % 34) / 34;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx - 6, sy - 8, sx + 4, sy - 16);
      ctx.stroke();
    }
    ctx.restore();
  } else if (pose === 'rub-mask' || pose === 'apply-lotion' || pose === 'dab-lips') {
    // Soft sparkling glow shimmer right around cheeks/lips!
    ctx.save();
    const pts: [number, number][] =
      pose === 'dab-lips'
        ? [
            [184, 224],
            [218, 222],
            [200, 240],
          ]
        : [
            [144, 200],
            [256, 200],
            [200, 246],
          ];
    pts.forEach(([sx, sy], i) => {
      const s = 0.6 + 0.55 * Math.abs(Math.sin(t * 5 + i * 1.7));
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(s, s);
      ctx.fillStyle = '#FFF5B8';
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(0, 0, 10, 0);
      ctx.quadraticCurveTo(0, 0, 0, 10);
      ctx.quadraticCurveTo(0, 0, -10, 0);
      ctx.quadraticCurveTo(0, 0, 0, -10);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  }
}

// ── Articulated 2-Segment IK Arm Targets per Action Pose ────────────────────
interface ArmTarget {
  lx: number;
  ly: number;
  rx: number;
  ry: number;
  lHand: HandStyle;
  rHand: HandStyle;
  lAngle?: number;
  rAngle?: number;
  drawInFrontOfFace?: boolean;
  propAngle?: number;
}

function getArmTargets(
  pose: ActionPose,
  gesture: number,
  t: number,
  behavior: CharDrawOpts['behavior'] = 'neutral'
): ArmTarget {
  const g = Math.sin(t * 3.8) * 6 * gesture;
  switch (pose) {
    case 'walk': {
      // Exact Ava-style relaxed front-facing arm swing: compact, crisp, alternating bounce!
      const sw = Math.sin(t * 6.4);
      const liftL = Math.max(0, -sw) * 12;
      const liftR = Math.max(0, sw) * 12;
      return {
        lx: 146 - sw * 19,
        ly: 400 - liftL,
        rx: 254 + sw * 19,
        ry: 400 - liftR,
        lHand: 'relaxed',
        rHand: 'relaxed',
        lAngle: -sw * 0.22,
        rAngle: sw * 0.22,
      };
    }
    case 'run': {
      const sw = Math.sin(t * 10.6);
      return {
        lx: 136 - sw * 30,
        ly: 362 - sw * 18,
        rx: 264 + sw * 30,
        ry: 362 + sw * 18,
        lHand: 'fist',
        rHand: 'fist',
        lAngle: -0.45,
        rAngle: 0.45,
      };
    }
    case 'drag-lead': {
      // Leading runner reaches trailing arm (local left when flipX=true) straight back to grip friend's wrist!
      const sw = Math.sin(t * 10.6);
      return {
        lx: 72,
        ly: 342,
        rx: 272 + sw * 22,
        ry: 332 + sw * 14,
        lHand: 'fist',
        rHand: 'fist',
        lAngle: 0.65,
        rAngle: 0.5,
      };
    }
    case 'drag-pull': {
      // Dragged runner reaches leading arm (local right when flipX=true) forward into leader's hand!
      const sw = Math.sin(t * 10.6);
      return {
        lx: 122 - sw * 18,
        ly: 256 - Math.abs(sw) * 20,
        rx: 328,
        ry: 325,
        lHand: 'open',
        rHand: 'hold',
        lAngle: -0.7,
        rAngle: -0.55,
      };
    }
    case 'wave':
      return {
        lx: 142,
        ly: 404,
        rx: 286 + Math.sin(t * 9.5) * 18,
        ry: 218 + Math.cos(t * 9.5) * 6,
        lHand: 'relaxed',
        rHand: 'open',
        rAngle: 0.15 + Math.sin(t * 9.5) * 0.28,
      };
    case 'celebrate':
      return {
        lx: 118 + Math.sin(t * 6) * 8,
        ly: 186 + Math.cos(t * 6) * 8,
        rx: 282 - Math.sin(t * 6) * 8,
        ry: 186 + Math.cos(t * 6) * 8,
        lHand: 'open',
        rHand: 'open',
        lAngle: -0.25,
        rAngle: 0.25,
      };
    case 'rub-eyes': {
      // Actual circular rubbing right over her left eye & temple!
      return {
        lx: 170 + Math.cos(t * 8) * 9,
        ly: 194 + Math.sin(t * 8) * 7,
        rx: 256,
        ry: 392,
        lHand: 'fist',
        rHand: 'hold',
        lAngle: 0.15,
        drawInFrontOfFace: true,
      };
    }
    case 'spoon-eyes': {
      // BOTH chilled metal spoons press & glide smoothly outward under each eye!
      const gOut = (Math.sin(t * 3.2) * 0.5 + 0.5) * 16;
      return {
        lx: 168 - gOut,
        ly: 212,
        rx: 232 + gOut,
        ry: 212,
        lHand: 'hold',
        rHand: 'hold',
        drawInFrontOfFace: true,
        propAngle: 0.1,
      };
    }
    case 'scrub-cheeks': {
      // BOTH hands vigorously rubbing circles RIGHT ON HER CHEEKS!
      return {
        lx: 155 + Math.cos(t * 14) * 12,
        ly: 208 + Math.sin(t * 14) * 10,
        rx: 245 - Math.cos(t * 14) * 12,
        ry: 208 + Math.sin(t * 14) * 10,
        lHand: 'flat',
        rHand: 'flat',
        lAngle: 0.25,
        rAngle: -0.25,
        drawInFrontOfFace: true,
      };
    }
    case 'rub-mask': {
      // Gentle slow circular oat-mask smoothing directly on BOTH cheeks!
      return {
        lx: 158 + Math.cos(t * 5.2) * 11,
        ly: 210 + Math.sin(t * 5.2) * 8,
        rx: 242 - Math.cos(t * 5.2) * 11,
        ry: 210 + Math.sin(t * 5.2) * 8,
        lHand: 'flat',
        rHand: 'flat',
        lAngle: 0.2,
        rAngle: -0.2,
        drawInFrontOfFace: true,
      };
    }
    case 'dab-lips': {
      // Fingertip gently dabbing rosy tint onto lips & cheek!
      const phase = (t * 0.7) % 2;
      const toCheek = phase > 1;
      return {
        lx: 146,
        ly: 396,
        rx: toCheek ? 240 + Math.sin(t * 10) * 6 : 203,
        ry: toCheek ? 210 + Math.cos(t * 10) * 5 : 228 + Math.sin(t * 8) * 3,
        lHand: 'relaxed',
        rHand: 'pinch',
        rAngle: -0.2,
        drawInFrontOfFace: true,
      };
    }
    case 'brush-brows': {
      // Sweeping brush upward & outward right along the eyebrow!
      const sweep = Math.sin(t * 6.5) * 12;
      return {
        lx: 144,
        ly: 398,
        rx: 228 + sweep,
        ry: 162 - Math.abs(sweep) * 0.25,
        lHand: 'relaxed',
        rHand: 'pinch',
        rAngle: -0.35,
        drawInFrontOfFace: true,
      };
    }
    case 'press-lashes': {
      // Fingertip gently lifting & pressing right along the upper lashline!
      return {
        lx: 144,
        ly: 396,
        rx: 228 + Math.sin(t * 3.5) * 4,
        ry: 184,
        lHand: 'relaxed',
        rHand: 'pinch',
        rAngle: -0.2,
        drawInFrontOfFace: true,
      };
    }
    case 'washcloth-lips': {
      // Pressing warm damp washcloth right over her mouth!
      return {
        lx: 146,
        ly: 394,
        rx: 204 + Math.sin(t * 4.5) * 5,
        ry: 230 + Math.cos(t * 4.5) * 3,
        lHand: 'relaxed',
        rHand: 'flat',
        drawInFrontOfFace: true,
      };
    }
    case 'smooth-hair': {
      // Stroking hand gracefully down hair crown & side strands!
      const down = (Math.sin(t * 3.8) * 0.5 + 0.5) * 76;
      return {
        lx: 146,
        ly: 398,
        rx: 262 + Math.sin(t * 3.8) * 6,
        ry: 132 + down,
        lHand: 'relaxed',
        rHand: 'flat',
        rAngle: -0.35,
        drawInFrontOfFace: true,
      };
    }
    case 'splash-water': {
      // Cupped hands splashing water up onto cheeks!
      const lift = Math.sin(t * 8) * 14;
      return {
        lx: 162,
        ly: 214 + lift,
        rx: 238,
        ry: 214 + lift,
        lHand: 'open',
        rHand: 'open',
        drawInFrontOfFace: true,
      };
    }
    case 'apply-lotion': {
      // Rubbing creamy lotion smoothly over forearm/wrist & neck!
      const rub = Math.sin(t * 6.5) * 14;
      return {
        lx: 178,
        ly: 318,
        rx: 218 + rub,
        ry: 266 + Math.cos(t * 6.5) * 12,
        lHand: 'flat',
        rHand: 'flat',
        drawInFrontOfFace: true,
      };
    }
    case 'wrap-hair': {
      // Both hands lifting scarf around crown!
      return {
        lx: 152 + Math.sin(t * 3.6) * 8,
        ly: 122 + Math.cos(t * 3.6) * 6,
        rx: 248 - Math.sin(t * 3.6) * 8,
        ry: 122 + Math.cos(t * 3.6) * 6,
        lHand: 'hold',
        rHand: 'hold',
        drawInFrontOfFace: true,
      };
    }
    case 'mix-oat':
      return {
        lx: 186,
        ly: 372,
        rx: 224 + Math.cos(t * 10) * 14,
        ry: 356 + Math.sin(t * 10) * 9,
        lHand: 'hold',
        rHand: 'hold',
      };
    case 'reach-out':
      return {
        lx: 146,
        ly: 400,
        rx: 320,
        ry: 266,
        lHand: 'relaxed',
        rHand: 'open',
        rAngle: 0.72,
      };
    case 'tap-elbow':
      return {
        lx: 146,
        ly: 398,
        rx: 312 + Math.sin(t * 9) * 10,
        ry: 314,
        lHand: 'relaxed',
        rHand: 'point',
        rAngle: 1.15,
      };
    case 'point-right':
      return {
        lx: 148,
        ly: 402,
        rx: 306,
        ry: 274,
        lHand: 'relaxed',
        rHand: 'point',
        rAngle: 0.9,
      };
    case 'hold-up':
      return {
        lx: 148,
        ly: 402,
        rx: 276,
        ry: 260,
        lHand: 'relaxed',
        rHand: 'hold',
      };
    case 'panic':
      return {
        lx: 132 + Math.sin(t * 15) * 10,
        ly: 184 + Math.cos(t * 15) * 10,
        rx: 268 - Math.sin(t * 15) * 10,
        ry: 184 + Math.cos(t * 15) * 10,
        lHand: 'open',
        rHand: 'open',
        drawInFrontOfFace: true,
      };
    case 'chin-rest':
      return {
        lx: 184,
        ly: 256,
        rx: 252,
        ry: 398,
        lHand: 'flat',
        rHand: 'relaxed',
        drawInFrontOfFace: true,
      };
    case 'drop-pencil':
      return {
        lx: 148,
        ly: 394,
        rx: 286,
        ry: 332 + Math.sin(t * 8) * 10,
        lHand: 'relaxed',
        rHand: 'open',
      };
    case 'shrug':
      return {
        lx: 112,
        ly: 326,
        rx: 288,
        ry: 326,
        lHand: 'open',
        rHand: 'open',
        lAngle: -0.75,
        rAngle: 0.75,
      };
    case 'eat-pizza': {
      // Natural slow eating rhythm: lift slice for a real bite (0.12–0.34), lower slightly while chewing (0.34–1.0)!
      const cycle = (t * 0.42) % 1;
      let biteLift = 0;
      if (cycle < 0.14) {
        biteLift = (cycle / 0.14) * 1.0;
      } else if (cycle < 0.34) {
        biteLift = 1.0;
      } else if (cycle < 0.5) {
        biteLift = 1 - (cycle - 0.34) / 0.16;
      } else {
        biteLift = 0.08 * Math.sin((cycle - 0.5) * Math.PI * 2);
      }
      const biteCount = Math.min(3, Math.floor((t * 0.42) % 4));
      return {
        lx: 152,
        ly: 386,
        rx: 224 - biteLift * 18,
        ry: 298 - biteLift * 56,
        lHand: 'relaxed',
        rHand: 'hold',
        rAngle: -0.35,
        propAngle: -0.22 + biteLift * 0.34,
        drawInFrontOfFace: biteLift > 0.38,
        biteLevel: biteCount,
      } as ReturnType<typeof getArmTargets> & { biteLevel: number };
    }
    case 'eyeroll':
    case 'cross-arms':
      return {
        lx: 228,
        ly: 344,
        rx: 172,
        ry: 336,
        lHand: 'hold',
        rHand: 'hold',
        lAngle: 1.15,
        rAngle: -1.15,
      };
    case 'idle':
    default: {
      // Zero dangling zombie hands: ground every idle moment in specific physical behavior!
      if (behavior === 'nervous') {
        const fid = Math.sin(t * 4.8) * 3.5;
        return {
          lx: 176 + fid * 0.6,
          ly: 342 + fid * 0.4,
          rx: 236 - fid * 0.5,
          ry: 356,
          lHand: 'hold',
          rHand: 'hold',
          lAngle: 0.25,
          rAngle: -0.2,
        };
      }
      if (behavior === 'dismissive') {
        return {
          lx: 204,
          ly: 358 + g * 0.25,
          rx: 196,
          ry: 364 + g * 0.2,
          lHand: 'flat',
          rHand: 'relaxed',
          lAngle: 0.42,
          rAngle: -0.45,
        };
      }
      if (behavior === 'sincere') {
        return {
          lx: 146,
          ly: 386 + g * 0.3,
          rx: 274 + g * 0.7,
          ry: 344 - Math.abs(g) * 0.6,
          lHand: 'relaxed',
          rHand: 'open',
          rAngle: 0.38,
        };
      }
      if (behavior === 'tired') {
        return {
          lx: 148,
          ly: 410 + Math.sin(t * 1.4) * 2.5,
          rx: 252,
          ry: 406 + Math.sin(t * 1.4) * 2.5,
          lHand: 'relaxed',
          rHand: 'relaxed',
        };
      }
      if (behavior === 'engaged') {
        return {
          lx: 152,
          ly: 384 + g * 0.35,
          rx: 254 + g * 0.45,
          ry: 368 - Math.abs(g) * 0.45,
          lHand: 'relaxed',
          rHand: 'open',
          rAngle: 0.16,
        };
      }
      return {
        lx: 146,
        ly: 396 + g * 0.4,
        rx: 258 + g * 0.4,
        ry: 384 - Math.abs(g) * 0.7,
        lHand: 'relaxed',
        rHand: 'relaxed',
      };
    }
  }
}

// ── Smooth Curved Arm Tube (natural relaxed curve — ZERO harsh bent elbows!) ─
function drawCurvedArmTube(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  x2: number,
  y2: number,
  thickness: number,
  fill: string | CanvasPattern,
  outline = true
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (outline) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = thickness + 5.6;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.stroke();
  }
  ctx.strokeStyle = fill;
  ctx.lineWidth = thickness;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.stroke();
  ctx.restore();
}

function drawArticulatedArm(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  tx: number,
  ty: number,
  side: -1 | 1,
  sleeveColor: string | CanvasPattern,
  longSleeve: boolean,
  handStyle: HandStyle,
  handAngle = 0,
  prop: CharProp = 'none',
  propAngle = 0,
  biteLevel = 0
) {
  // Clamp target within a calm, natural arm reach so arms never stretch or kink!
  const dx = tx - sx;
  const dy = ty - sy;
  const dist = Math.hypot(dx, dy) || 1;
  const maxR = 128;
  const scaleD = dist > maxR ? maxR / dist : 1;
  const hx = sx + dx * scaleD;
  const hy = sy + dy * scaleD;

  // Gentle outward/downward quadratic control point — smooth relaxed curve!
  const mx = (sx + hx) * 0.5;
  const my = (sy + hy) * 0.5;
  const raisedFactor = hy < sy + 40 ? 1 : 0.48;
  const cx = mx + side * (22 + raisedFactor * 16);
  const cy = my + 16 + raisedFactor * 14;

  if (longSleeve) {
    drawCurvedArmTube(ctx, sx, sy, cx, cy, hx, hy, 20.5, sleeveColor);
    // Clean soft cuff accent aligned right at wrist
    ctx.save();
    const cuffAng = Math.atan2(hy - cy, hx - cx);
    ctx.translate(hx, hy);
    ctx.rotate(cuffAng);
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    ctx.beginPath();
    ctx.roundRect(-8, -10, 9, 20, 4);
    ctx.fill();
    ctx.restore();
  } else {
    drawCurvedArmTube(ctx, sx, sy, cx, cy, hx, hy, 16.5, SKIN);
    // Crisp short-sleeve cap hugging shoulder cleanly
    const tCap = 0.42;
    const bx = (1 - tCap) * (1 - tCap) * sx + 2 * (1 - tCap) * tCap * cx + tCap * tCap * hx;
    const by = (1 - tCap) * (1 - tCap) * sy + 2 * (1 - tCap) * tCap * cy + tCap * tCap * hy;
    drawCurvedArmTube(ctx, sx, sy, (sx + bx) * 0.5 + side * 6, (sy + by) * 0.5 + 4, bx, by, 23, sleeveColor);
  }

  // Align hand straight with the natural wrist tangent (zero awkward twist!)
  const tangentAng = Math.atan2(hy - cy, hx - cx);
  const wristUp = Math.sin(tangentAng) < 0;
  const autoHandAng = wristUp ? tangentAng + Math.PI / 2 : tangentAng - Math.PI / 2;
  drawSculptedHand(
    ctx,
    hx,
    hy,
    handAngle !== 0 ? handAngle * 0.65 : autoHandAng * 0.45,
    side,
    handStyle,
    SKIN
  );
  if (prop !== 'none') drawPropAtHand(ctx, prop, hx, hy, propAngle, biteLevel);
}

// ── Articulated 2-Segment Walking Legs (Thigh + Knee + Shin + Heel-Toe Roll!) ─
function drawShoe(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  angle: number,
  shoeCol: string,
  bows: boolean,
  walkFront = false
) {
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(angle);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.lineJoin = 'round';
  // Cute rounded sneakers (centered cleanly for front-facing walk, slight toe otherwise)
  const sx = walkFront ? -24 : -24;
  const sw = walkFront ? 48 : 52;
  ctx.fillStyle = shoeCol;
  ctx.beginPath();
  ctx.roundRect(sx, -4, sw, 25, 12);
  ctx.fill();
  ctx.stroke();
  // crisp white sole stripe
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(sx + 1, 14, sw - 2, 7.5, 4);
  ctx.fill();
  ctx.stroke();
  if (bows) {
    ctx.fillStyle = shoeCol;
    P(ctx, 'M2 0l-12-6v12zm0 0l12-6v12z', shoeCol);
  }
  ctx.restore();
}

function legs(
  ctx: CanvasRenderingContext2D,
  pants: string | CanvasPattern,
  shoe: string,
  bows = true,
  walkPhase = 0,
  walkAmp = 0
) {
  if (walkAmp > 0.02) {
    // Exact Ava-style clean front-facing scissor walk: straight tapered stride + crisp foot lift, ZERO spaghetti knees!
    const drawStrideLeg = (hipX: number, side: -1 | 1, phaseOffset: number, backShade: boolean) => {
      const ph = walkPhase + phaseOffset;
      const amp = Math.min(1.2, walkAmp);
      const swing = Math.sin(ph); // -1..+1 horizontal/angle scissor
      const lift = Math.max(0, Math.cos(ph)); // 0..1 lifting swinging foot off ground
      const legAngle = swing * 0.21 * amp + side * 0.04 * amp;
      const footLiftY = lift * 28 * amp;
      const thighLen = 112 - footLiftY * 0.42;
      const shinLen = 110 - footLiftY * 0.58;
      const kneeX = hipX + Math.sin(legAngle) * thighLen;
      const kneeY = 414 + Math.cos(legAngle) * thighLen;
      const shinAngle = legAngle - side * lift * 0.07 * amp;
      const ankleX = kneeX + Math.sin(shinAngle) * shinLen;
      const ankleY = Math.min(638, kneeY + Math.cos(shinAngle) * shinLen);
      const footTilt = swing * 0.09 * amp;

      ctx.save();
      drawLimbSegment(ctx, hipX, 412, kneeX, kneeY, 34, pants);
      drawLimbSegment(ctx, kneeX, kneeY, ankleX, ankleY, 30, pants);
      drawShoe(ctx, ankleX, ankleY, footTilt, shoe, bows, true);
      if (backShade) {
        drawLimbSegment(ctx, hipX, 412, kneeX, kneeY, 32, 'rgba(42, 24, 38, 0.14)', false);
        drawLimbSegment(ctx, kneeX, kneeY, ankleX, ankleY, 28, 'rgba(42, 24, 38, 0.14)', false);
      }
      ctx.restore();
    };

    // Keep grounded leg clearly in front of lifting leg for crisp depth
    if (Math.cos(walkPhase) >= 0) {
      drawStrideLeg(224, 1, 0, true);
      drawStrideLeg(176, -1, Math.PI, false);
    } else {
      drawStrideLeg(176, -1, Math.PI, true);
      drawStrideLeg(224, 1, 0, false);
    }
    // Crisp waist/hip bridge so pants never gap between upper thighs!
    ctx.save();
    ctx.fillStyle = pants;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(157, 404, 86, 36, 12);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Grounded natural standing pose
  P(ctx, 'M157 405H245L264 635H219L201 470L184 635H138Z', pants);
  drawShoe(ctx, 160, 638, 0, shoe, bows);
  drawShoe(ctx, 242, 638, 0, shoe, bows);
}

// Cute seated legs & grounded shoes clearly visible underneath open cafeteria tables & classroom desks!
function drawSeatedLegs(
  ctx: CanvasRenderingContext2D,
  pants: string | CanvasPattern,
  shoe: string,
  bows = false
) {
  ctx.save();
  // Slight seated lap widening at hips/knees
  ctx.fillStyle = pants;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(148, 404, 104, 52, 18);
  ctx.fill();
  ctx.stroke();
  // Shins angled cleanly down toward floor beneath table
  drawLimbSegment(ctx, 168, 444, 160, 588, 34, pants);
  drawLimbSegment(ctx, 232, 444, 240, 588, 34, pants);
  // Subtle knee highlights selling bent seated posture
  E(ctx, 168, 446, 14, 9, 'rgba(255,255,255,0.22)');
  E(ctx, 232, 446, 14, 9, 'rgba(255,255,255,0.22)');
  // Grounded sneakers resting neatly under the table
  drawShoe(ctx, 160, 594, 0, shoe, bows, true);
  drawShoe(ctx, 240, 594, 0, shoe, bows, true);
  ctx.restore();
}

// Unmistakable bed-sitting pose: bent thighs resting on mattress, short calves dangling over the edge,
// tilted floating sneakers with a gentle cozy swing!
function drawBedSeatedLegs(
  ctx: CanvasRenderingContext2D,
  pants: string | CanvasPattern,
  shoe: string,
  bows = false,
  t = 0
) {
  const swayL = Math.sin(t * 2.1) * 4;
  const swayR = Math.sin(t * 2.1 + 2.4) * 4;
  ctx.save();
  // Wide bent thighs / lap resting firmly across mattress
  ctx.fillStyle = pants;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(136, 404, 128, 52, 22);
  ctx.fill();
  ctx.stroke();
  // Soft fold shadow tucked beneath bent knees where bed edge drops off
  ctx.fillStyle = 'rgba(42, 22, 34, 0.2)';
  ctx.beginPath();
  ctx.ellipse(164, 454, 24, 9, 0, 0, Math.PI * 2);
  ctx.ellipse(236, 454, 24, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Shortened calves angled slightly inward dangling off mattress front edge
  drawLimbSegment(ctx, 162, 448, 168 + swayL, 520, 32, pants);
  drawLimbSegment(ctx, 238, 448, 232 + swayR, 520, 32, pants);
  // Crisp rounded bent-knee highlights (immediately reads as bent forward sitting posture!)
  E(ctx, 162, 444, 17, 11, 'rgba(255,255,255,0.28)');
  E(ctx, 238, 444, 17, 11, 'rgba(255,255,255,0.28)');
  // Dangling sneakers tilted gently forward off the bedskirt (clearly NOT standing on floor)
  drawShoe(ctx, 168 + swayL, 528, -0.14, shoe, bows, true);
  drawShoe(ctx, 232 + swayR, 528, 0.14, shoe, bows, true);
  ctx.restore();
}

function drawCharExtras(ctx: CanvasRenderingContext2D, opts: CharDrawOpts, t: number) {
  if (opts.sweatDrops) {
    ctx.save();
    ctx.fillStyle = '#7BD0FF';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    const dropY = 128 + ((t * 28) % 18);
    ctx.beginPath();
    ctx.moveTo(272, dropY - 14);
    ctx.quadraticCurveTo(286, dropY + 4, 272, dropY + 13);
    ctx.quadraticCurveTo(258, dropY + 4, 272, dropY - 14);
    ctx.fill();
    ctx.stroke();
    // Crisp glossy highlight glint inside sweatdrop (exact Ava style!)
    E(ctx, 268, dropY + 1, 2.8, 5, 'rgba(255,255,255,0.82)');
    ctx.restore();
  }
  if (opts.floatingStars) {
    ctx.save();
    [
      [118, 128, '#FFE169'],
      [285, 112, '#FFB5D0'],
      [298, 224, '#A7F0D6'],
    ].forEach(([sx, sy, col], i) => {
      const s = 0.7 + 0.45 * Math.sin(t * 5 + i * 2);
      ctx.save();
      ctx.translate(Number(sx), Number(sy) + Math.sin(t * 3 + i) * 6);
      ctx.scale(s, s);
      ctx.fillStyle = String(col);
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.quadraticCurveTo(0, 0, 14, 0);
      ctx.quadraticCurveTo(0, 0, 0, 14);
      ctx.quadraticCurveTo(0, 0, -14, 0);
      ctx.quadraticCurveTo(0, 0, 0, -14);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  }
  if (opts.motionLines) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const ly = 210 + i * 85;
      const lx = 72 - ((t * 140 + i * 40) % 60);
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + 42, ly);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// ── MOMO (Full Multi-Day Casual Wardrobe — ZERO School Uniform!) ────────────
export function drawMomo(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, opts: CharDrawOpts = {}) {
  const o = {
    expr: opts.expr ?? 'sweet',
    glowState: opts.glowState,
    outfit: opts.outfit ?? 'cardigan',
    mouthOpen: opts.mouthOpen ?? 0,
    blink: opts.blink ?? 0,
    gesture: opts.gesture ?? 0,
    prop: opts.prop ?? 'none',
    pose: opts.pose ?? 'idle',
    blushGlow: opts.blushGlow,
    time: opts.time ?? 0,
    lookX: opts.lookX ?? 0,
    lookY: opts.lookY ?? 0,
  };
  const t = o.time;
  const gs = o.glowState;
  const momoSkin = gs === 'day1' ? '#e6b898' : gs === 'day3' ? '#e8bd9e' : gs === 'day30' ? '#f6cdb4' : SKIN;
  const isWalk = !opts.seated && o.pose === 'walk';
  const isRun = !opts.seated && (o.pose === 'run' || o.pose === 'drag-lead' || o.pose === 'drag-pull');
  const walkPhase = t * (isRun ? 10.6 : 6.4);
  const walkAmp = isRun ? 1.15 : isWalk ? 1.0 : 0;
  const walkBob = walkAmp ? -Math.abs(Math.sin(walkPhase)) * (isRun ? 12 : 7.5) : 0;
  const talkLean = o.mouthOpen > 0.1 ? o.lookX * 0.018 + Math.sin(t * 4.2) * 0.016 : 0;
  const breathLift = -(opts.breath ?? 0) * 4.2;
  const behTilt = opts.behavior === 'tired' ? 0.022 : opts.behavior === 'dismissive' ? -0.024 : 0;
  const tilt = isRun ? 0.065 : isWalk ? Math.sin(walkPhase) * 0.024 : talkLean + behTilt + (opts.headTilt ?? 0);
  const shadowSquash = walkAmp ? 0.9 + 0.12 * Math.abs(Math.cos(walkPhase)) : 1;

  if (!opts.seated && opts.shadow !== false) drawGroundShadow(ctx, x, y, scale, shadowSquash);
  if (opts.glow || gs === 'day30') drawGlowAura(ctx, x, y, scale, Math.max(opts.glow ?? 0, gs === 'day30' ? 0.55 : 0));

  ctx.save();
  if (opts.dim) ctx.globalAlpha = Math.max(0.88, 1 - opts.dim * 0.12);

  begin(ctx, x, y, scale, opts.flipX, (opts.bobOffset ?? 0) + walkBob + breathLift, tilt);
  const pl = plaid(ctx);

  // Casual wardrobe lookup — NO uniform or tie anywhere!
  const fit = o.outfit === 'prep' ? 'butter-knit' : o.outfit;
  const wardrobe: Record<
    string,
    { top: string | CanvasPattern; pants: string | CanvasPattern; shoe: string; long: boolean; bows: boolean }
  > = {
    pajamas: { top: '#bfe0ee', pants: '#bfe0ee', shoe: '#ffffff', long: true, bows: false },
    hoodie: { top: '#c9b6e4', pants: '#4f5a75', shoe: '#f4a2be', long: true, bows: false },
    plaid: { top: '#fff6ee', pants: '#6f91a8', shoe: '#ee9fbd', long: false, bows: true },
    'butter-knit': { top: '#fde18f', pants: '#5e7da6', shoe: '#ffffff', long: true, bows: false },
    'coral-tee': { top: '#f59aa3', pants: '#698fb8', shoe: '#ffffff', long: false, bows: false },
    'sage-sweat': { top: '#a8cfb0', pants: '#efe6d8', shoe: '#f7c2d2', long: true, bows: false },
    'lavender-knit': { top: '#d4bdf2', pants: '#566482', shoe: '#ffffff', long: true, bows: false },
    cardigan: { top: '#f5b8c9', pants: '#688cb3', shoe: '#ee9fbd', long: true, bows: true },
    // Video 2 reference-inspired unique daily outfits (zero repeats!)
    'strawberry-hoodie': { top: '#f9c2d4', pants: '#6884a6', shoe: '#f59cb8', long: true, bows: false },
    'cream-bow': { top: '#fff7f0', pants: '#f0b8c9', shoe: '#f5c2d2', long: true, bows: true },
    'yellow-sundress': { top: '#ffe48f', pants: '#ffe48f', shoe: '#f7d572', long: false, bows: false },
    'berry-tee': { top: '#fff5f7', pants: '#f2adc0', shoe: '#f29eb6', long: false, bows: false },
    'cat-sweater': { top: '#faf3e8', pants: '#4d505c', shoe: '#3d3f4a', long: true, bows: false },
    'pink-cardigan': { top: '#f2b1c4', pants: '#6483a8', shoe: '#ffffff', long: true, bows: true },
    'cream-cardigan': { top: '#f5eadb', pants: '#8f6957', shoe: '#f7ece0', long: true, bows: false },
    // Episode 3: "6 Calm Tricks That Make Mean Girls Respect You" — cool stylish fit per location!
    'boba-street': { top: '#fff7f2', pants: '#5e3c3c', shoe: '#fff4ee', long: true, bows: true },
    'rink-neon': { top: '#c39ef2', pants: '#2b3252', shoe: '#ff96c5', long: true, bows: true },
    'stage-dance': { top: '#f7bfd4', pants: '#3b3c4d', shoe: '#ffffff', long: true, bows: true },
    'diner-chic': { top: '#fff0d6', pants: '#587da6', shoe: '#f56e85', long: true, bows: true },
    'courtyard-preppy': { top: '#94c9b2', pants: '#b58d6b', shoe: '#593c30', long: true, bows: true },
    'cafeteria-cool': { top: '#8cc4f0', pants: '#f5efe6', shoe: '#5b92cc', long: true, bows: true },
    'sunset-cozy': { top: '#2d2638', pants: '#b92d4a', shoe: '#2d2638', long: true, bows: true },
  };
  const w = wardrobe[fit] ?? wardrobe.cardigan;

  if (opts.seated) {
    if (opts.seatStyle === 'bed') drawBedSeatShadow(ctx);
    else drawChairBack(ctx, 'school');
  }

  // Back hair swaying naturally when walking/running!
  ctx.save();
  if (walkAmp) {
    ctx.translate(200, 170);
    ctx.rotate(Math.sin(walkPhase - 0.8) * 0.045 * walkAmp);
    ctx.translate(-200, -170);
  }
  P(
    ctx,
    gs === 'day1'
      ? 'M122 162C90 250 118 282 94 336c28 8 20 34 4 54c40 16 44-10 62-4h82c24 18 52 24 62-4c-28-20 4-44-6-66c-18-38 14-72-18-148z'
      : 'M128 170C100 260 125 285 103 330c25 5 18 30 2 50c35 12 40-12 55-5h85c20 15 45 20 55-2c-30-18 0-40-10-60c-20-35 8-65-18-140z',
    '#3a231f'
  );
  ctx.restore();

  if (opts.seated) {
    if (opts.seatStyle === 'bed') drawBedSeatedLegs(ctx, w.pants, w.shoe, w.bows, t);
    else drawSeatedLegs(ctx, w.pants, w.shoe, w.bows);
  }
  else legs(ctx, w.pants, w.shoe, w.bows, walkPhase, walkAmp);

  // Neck + torso
  P(ctx, 'M188 240h24v35h-24z', momoSkin);
  P(ctx, TORSO, w.top);

  // Stylish casual details per outfit (NO school tie!)
  if (fit === 'plaid') {
    // Cute casual pink-plaid skater mini skirt over cream top
    P(ctx, 'M157 402h88l18 76H140z', pl);
    P(ctx, 'M184 268l16 14 16-14', '#fff');
  } else if (fit === 'butter-knit') {
    // Cozy yellow sweater over crisp white tee hem + subtle knit neckline
    P(ctx, 'M162 396h80v16h-80z', '#ffffff');
    P(ctx, 'M178 270q22 18 44 0', '#ffffff');
    P(ctx, 'M174 300v96M226 300v96', null);
  } else if (fit === 'coral-tee') {
    // Casual graphic star + crisp white collar
    P(ctx, 'M200 322l6 12h13l-10 8 4 13-13-8-13 8 4-13-10-8h13z', '#ffe88a');
    P(ctx, 'M182 269q18 16 36 0', null);
  } else if (fit === 'sage-sweat') {
    // Oversized cozy crewneck with ribbed hem & cute heart chest patch
    P(ctx, 'M158 394h86v14h-86z', '#8bb696');
    E(ctx, 224, 314, 7, 7, '#f59ab8');
    E(ctx, 232, 314, 7, 7, '#f59ab8');
    P(ctx, 'M218 318l10 11 10-11', '#f59ab8', false);
  } else if (fit === 'lavender-knit') {
    P(ctx, 'M174 270q26 24 52 0', '#fff8f2');
    P(ctx, 'M164 388h74v18h-74z', '#b99ce0');
  } else if (fit === 'hoodie') {
    P(ctx, 'M170 275q30 34 60 0M172 360h58l8 35h-74zM192 296v34M208 296v34', null);
  } else if (fit === 'cardigan') {
    P(ctx, 'M186 268L200 330l14-62z', '#fff8f2');
    [345, 368, 391].forEach((v) => E(ctx, 200, v, 4, 4, '#fff', true));
    // Cute dainty gold necklace
    ctx.save();
    ctx.strokeStyle = '#d9a52f';
    P(ctx, 'M189 268q11 22 22 0', null);
    E(ctx, 200, 279, 3, 3, '#f2c14e');
    ctx.restore();
  } else if (fit === 'strawberry-hoodie') {
    // Pastel pink cropped zip hoodie w/ strawberry patch + ruffled cuffs + heart jeans!
    P(ctx, 'M172 272q28 24 56 0M200 282v118', null);
    P(ctx, 'M172 396h56v10h-56z', '#fff5f8');
    // Cute strawberry patch on left chest
    E(ctx, 218, 326, 7.5, 9, '#e64d6d', true);
    P(ctx, 'M213 317l5 4 5-4', '#5fa658', false);
    E(ctx, 216, 325, 1.3, 1.3, '#ffe082', false);
    E(ctx, 220, 329, 1.3, 1.3, '#ffe082', false);
    // Cute denim pocket strawberry decals
    E(ctx, 168, 492, 6, 7, '#e64d6d', true);
    E(ctx, 232, 468, 5, 5, '#f598b5', false);
  } else if (fit === 'cream-bow') {
    // Soft cream top with 3 dainty pink front bows + pink pleated mini skirt!
    P(ctx, 'M156 402h90l18 76H138z', '#f2a4be');
    [164, 184, 204, 224, 240].forEach((px) => P(ctx, `M${px} 404l${(px - 200) * 0.16} 74`, null));
    P(ctx, 'M172 270q28 16 56 0', '#f7ccd8');
    [308, 336, 364].forEach((by) => {
      P(ctx, `M200 ${by}l-10-6v12zm0 0l10-6v12z`, '#e87da0');
      E(ctx, 200, by, 3, 3, '#e87da0', true);
    });
  } else if (fit === 'yellow-sundress') {
    // Butter-yellow sundress with delicate tie bow & scalloped cream lace hem!
    P(ctx, 'M156 402h90l22 108q-34 12-68 0t-66 0z', '#ffe48f');
    P(ctx, 'M154 504q12 10 24 0t24 0t24 0t24 0t18 0', '#fffaf0');
    P(ctx, 'M178 270q22 16 44 0', '#fff8e0');
    P(ctx, 'M200 296l-11-6v12zm0 0l11-6v12z', '#e8c44d');
    E(ctx, 200, 296, 3.2, 3.2, '#e8c44d', true);
  } else if (fit === 'berry-tee') {
    // White & pink ringer tee with strawberry graphic + pink wide track pants!
    P(ctx, 'M176 270q24 18 48 0', '#f29eb6');
    E(ctx, 200, 338, 13, 15, '#e64d6d', true);
    P(ctx, 'M192 323l8 6 8-6', '#5fa658', false);
    E(ctx, 196, 336, 1.5, 1.5, '#ffe082', false);
    E(ctx, 204, 340, 1.5, 1.5, '#ffe082', false);
    // White sporty side stripe down track pants
    P(ctx, 'M146 420v145M254 420v145', '#ffffff');
  } else if (fit === 'cat-sweater') {
    // Cream knit sweater with cute black cat chest graphic + pleated charcoal skirt!
    P(ctx, 'M157 402h88l18 76H139z', '#3d414e');
    [168, 188, 208, 228].forEach((px) => P(ctx, `M${px} 404l${(px - 200) * 0.14} 74`, null));
    P(ctx, 'M174 270q26 16 52 0', '#eadfce');
    // Black cat head + ears + bow on sweater front
    E(ctx, 200, 342, 20, 17, '#2d282c', true);
    P(ctx, 'M184 330l3-15 11 9zM216 330l-3-15-11 9z', '#2d282c');
    E(ctx, 193, 340, 3, 3, '#fff', false);
    E(ctx, 207, 340, 3, 3, '#fff', false);
    E(ctx, 200, 346, 2.5, 2, '#f598b5', false);
    P(ctx, 'M200 356l-9-5v10zm0 0l9-5v10z', '#f598b5');
  } else if (fit === 'pink-cardigan') {
    // Cozy dusty-pink cardigan over crisp white tee (Day 10 rainy twist!)
    P(ctx, 'M184 268L200 336l16-68z', '#ffffff');
    [348, 370, 392].forEach((v) => E(ctx, 200, v, 4, 4, '#fff8f2', true));
    P(ctx, 'M172 346h16M212 346h16', null);
  } else if (fit === 'cream-cardigan') {
    // Oatmeal cream cardigan w/ cute pink heart buttons + cocoa ruffled mini skirt (Day 14 finale!)
    P(ctx, 'M156 402h90l20 74H136z', '#8f6957');
    P(ctx, 'M136 474q16 10 32 0t32 0t32 0t34 0', '#735141');
    P(ctx, 'M184 268L200 330l16-62z', '#fff9f2');
    [344, 368, 390].forEach((v) => {
      E(ctx, 197.5, v, 3, 3, '#e36b92', false);
      E(ctx, 202.5, v, 3, 3, '#e36b92', false);
    });
  } else if (fit === 'pajamas') {
    P(ctx, 'M183 268l17 30 17-30M200 298v108', null);
    (
      [
        [180, 330],
        [222, 355],
        [180, 385],
        [165, 480],
        [238, 540],
        [155, 590],
      ] as const
    ).forEach(([a, b]) => E(ctx, a, b, 5, 5, '#fff'));
  } else if (fit === 'boba-street') {
    // Chic cropped ivory tweed jacket over blush tank + espresso pleated mini skirt + crossbody strap!
    P(ctx, 'M156 402h90l20 78H136z', '#5e3c3c');
    [164, 184, 204, 224, 240].forEach((px) => P(ctx, `M${px} 404l${(px - 200) * 0.16} 74`, null));
    P(ctx, 'M182 270h36v130h-36z', '#f5a3be');
    P(ctx, 'M158 270h26v126h-26zM216 270h26v126h-26z', '#fffaf5');
    [310, 342, 374].forEach((by) => {
      E(ctx, 174, by, 3.6, 3.6, '#f2c14e', true);
      E(ctx, 226, by, 3.6, 3.6, '#f2c14e', true);
    });
    // Crossbody strap from shoulder to iconic saddle bag!
    ctx.save();
    ctx.strokeStyle = '#9b6442';
    ctx.lineWidth = 7;
    P(ctx, 'M228 276L158 430', null);
    ctx.restore();
    P(ctx, 'M132 414h42q6 0 6 6v26q0 12-12 12h-24q-12 0-12-12v-26q0-6 6-6z', '#9b6442');
    E(ctx, 153, 434, 5, 5, '#f2c14e', true);
    // Dainty gold necklace
    ctx.save();
    ctx.strokeStyle = '#e5b84b';
    ctx.lineWidth = 2.4;
    P(ctx, 'M186 270q14 20 28 0', null);
    ctx.restore();
  } else if (fit === 'rink-neon') {
    // Lilac cropped moto jacket with silver star patches & berry inner tee + dark wide jeans
    P(ctx, 'M182 268h36v130h-36z', '#3d243b');
    P(ctx, 'M172 274l16 32-12 8-14-26zM228 274l-16 32 12 8 14-26z', '#d8bdf9');
    P(ctx, 'M200 320l4 9h10l-8 5 3 9-9-5-9 5 3-9-8-5h10z', '#ffffff');
    // Silver chain belt + neon accent piping
    P(ctx, 'M158 402h84v9h-84z', '#ff80bf');
    P(ctx, 'M158 416q22 18 44 4t40-4', null);
  } else if (fit === 'stage-dance') {
    // Soft pink satin wrap top with white piping + sleek pleated charcoal dance skirt
    P(ctx, 'M156 402h90l22 76H134z', '#3b3c4d');
    [164, 184, 204, 224, 240].forEach((px) => P(ctx, `M${px} 404l${(px - 200) * 0.16} 74`, null));
    P(ctx, 'M140 464h120v6H140z', '#ffffff');
    P(ctx, 'M174 270l26 60 26-60', '#fff5f8');
    P(ctx, 'M162 392h78v10h-78z', '#e882a8');
  } else if (fit === 'diner-chic') {
    // Cream off-shoulder knit with cute cherry embroidery + classic medium-wash denim
    P(ctx, 'M168 270q32 22 64 0', '#f2c2a2');
    P(ctx, 'M164 282q36 16 72 0', '#fff8ed');
    // Little red cherries
    E(ctx, 194, 338, 5, 5, '#e0485e', true);
    E(ctx, 207, 342, 5, 5, '#e0485e', true);
    P(ctx, 'M194 333l7-14 6 18', '#5fa658', false);
    P(ctx, 'M158 396h84v10h-84z', '#d65c78');
  } else if (fit === 'courtyard-preppy') {
    // Sage cropped cardigan over crisp white collar + camel plaid pleated skirt
    P(ctx, 'M156 402h90l18 76H138z', '#b58d6b');
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2.4;
    P(ctx, 'M146 432h110M142 456h118M174 404l-6 74M200 404v74M226 404l6 74', null);
    ctx.restore();
    P(ctx, 'M180 268l20 26 20-26z', '#ffffff');
    [320, 350, 380].forEach((by) => E(ctx, 200, by, 4, 4, '#fff8ed', true));
    P(ctx, 'M200 296l-10-6v12zm0 0l10-6v12z', '#547e6d');
  } else if (fit === 'cafeteria-cool') {
    // Sky-blue cropped varsity jacket over cream tee + white pleated tennis skirt!
    P(ctx, 'M156 402h90l18 74H138z', '#f5efe6');
    [166, 186, 206, 226].forEach((px) => P(ctx, `M${px} 404l${(px - 200) * 0.14} 72`, null));
    P(ctx, 'M180 268h40v130h-40z', '#fffcf5');
    P(ctx, 'M160 392h80v11h-80z', '#5b92cc');
    P(ctx, 'M162 284h14M224 284h14', '#ffffff');
    E(ctx, 222, 326, 9, 9, '#ffd972', true);
    ctx.fillStyle = '#4B2435';
    ctx.font = '800 11px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('M', 222, 330);
  } else if (fit === 'sunset-cozy') {
    // Stylish charcoal off-shoulder star sweater + crisp white collar trim + cherry-red tartan plaid pleated skirt (from outfit sheet!)
    P(ctx, 'M156 400h90l22 92H134z', '#b92d4a');
    // Crisp tartan plaid cross-stripes
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 240, 244, 0.72)';
    ctx.lineWidth = 2.4;
    for (const px of [158, 180, 202, 224, 246]) {
      ctx.beginPath();
      ctx.moveTo(px, 404);
      ctx.lineTo(px + (px - 200) * 0.28, 490);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(42, 18, 30, 0.52)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(148, 434);
    ctx.lineTo(254, 434);
    ctx.moveTo(140, 466);
    ctx.lineTo(262, 466);
    ctx.stroke();
    ctx.restore();
    // Pleated belt waistband with tiny heart buckle
    P(ctx, 'M160 390h82v14h-82z', '#1f1928');
    E(ctx, 201, 397, 5, 5, '#ffd4e3', true);
    // Cute white collar lace trim & off-shoulder neckline
    P(ctx, 'M164 268q36 22 72 0q-4 14-36 18q-32-4-36-18z', '#fff6f9');
    // Sparkling white star emblem on sweater chest (wrapped in save/restore so #ff9ec2 stroke never leaks onto Momo's hair or lips!)
    ctx.save();
    P(ctx, 'M200 318l5 13 14 1-11 9 4 13-12-8-12 8 4-13-11-9 14-1z', '#fff7fc', false);
    ctx.strokeStyle = '#ff9ec2';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
    // Subtle silver chain accent along waist
    ctx.save();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    P(ctx, 'M162 404q22 18 42 4', null);
    ctx.restore();
  }

  const aa = getArmTargets(o.pose, o.gesture, t, opts.behavior);
  const propOnLeft = o.pose === 'spoon-eyes';

  // Arms behind head (idle, walk, celebrate, etc.)
  if (!aa.drawInFrontOfFace) {
    drawArticulatedArm(
      ctx,
      166,
      286,
      aa.lx,
      aa.ly,
      -1,
      w.top,
      w.long,
      aa.lHand,
      aa.lAngle ?? 0,
      propOnLeft ? o.prop : 'none',
      aa.propAngle ?? 0
    );
    drawArticulatedArm(
      ctx,
      234,
      286,
      aa.rx,
      aa.ry,
      1,
      w.top,
      w.long,
      aa.rHand,
      aa.rAngle ?? 0,
      o.prop,
      aa.propAngle ?? 0,
      (aa as { biteLevel?: number }).biteLevel ?? 0
    );
  }

  // Head + face (with real visible Day 1 / Day 5 / Day 30 hair & skin transformation!)
  P(ctx, HEAD, momoSkin);
  face(ctx, o, '#6f8580', true);

  if (gs === 'day1') {
    // DAY 1: Messy frizzy bedhead crown halo, flat awkward middle part & flyaway strands!
    P(
      ctx,
      'M121 182C108 92 156 66 200 72s94 22 79 116q-16-24-22-56q-22 24-56 26q-2 10-4-1q-34-4-54-22q-6 18-22 47',
      '#402824'
    );
    // Flat awkward middle part seam
    ctx.save();
    ctx.strokeStyle = '#6c483d';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(200, 74);
    ctx.lineTo(199, 134);
    ctx.stroke();
    ctx.restore();
    // Puffy frizzy flyaway side clumps & messy crown curls
    P(
      ctx,
      'M124 156q-20 42 4 72t-14 68q34-14 24-50t-14-90M276 156q20 42-4 72t14 68q-34-14-24-50t14-90',
      '#402824'
    );
    ctx.save();
    ctx.strokeStyle = '#3a231f';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(156, 80);
    ctx.quadraticCurveTo(132, 54, 148, 46);
    ctx.moveTo(234, 78);
    ctx.quadraticCurveTo(266, 48, 250, 42);
    ctx.moveTo(118, 126);
    ctx.quadraticCurveTo(96, 118, 102, 144);
    ctx.moveTo(282, 130);
    ctx.quadraticCurveTo(306, 122, 298, 148);
    ctx.stroke();
    ctx.restore();
    // Slightly lopsided dusty ribbons
    ctx.save();
    ctx.translate(128, 142);
    ctx.rotate(-0.24);
    P(ctx, 'M0 0l-22-12v25zm0 0l18-14 3 22z', '#d7a9b8');
    ctx.restore();
    ctx.save();
    ctx.translate(271, 132);
    ctx.rotate(0.28);
    P(ctx, 'M0 0l22-12v25zm0 0l-18-14-3 22z', '#d7a9b8');
    ctx.restore();
  } else if (gs === 'day5') {
    // DAY 5: Rushed half-brushed hair + loose stray strand + slightly askew clip!
    P(
      ctx,
      'M125 180C114 96 158 70 200 72s90 24 76 112q-18-24-22-54q-18 22-40 22q6-18 4-36q-28 46-75 52q4-12 2-22q-10 12-20 34',
      '#3a231f'
    );
    P(
      ctx,
      'M130 160q-16 48 6 76t-10 62q30-16 20-52t-16-86M270 160q16 48-6 76t10 62q-30-16-20-52t16-86',
      '#3a231f'
    );
    ctx.save();
    ctx.strokeStyle = '#3a231f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(212, 74);
    ctx.quadraticCurveTo(234, 52, 246, 70);
    ctx.stroke();
    ctx.restore();
    P(
      ctx,
      'M131 137l-24-13v27zm0 0l20-16 3 24zM269 137l24-13v27zm0 0l-20-16-3 24z',
      '#ffe082'
    );
  } else if (gs === 'day30') {
    // DAY 30: Sleek glossy off-center part, soft face-framing strands, ZERO flyaways!
    P(
      ctx,
      'M128 182C116 98 160 71 200 73s86 24 73 112q-16-28-20-56q-22 24-48 26q10-20 8-38q-26 42-68 50q2-12 0-22q-8 14-17 37',
      '#2d1a17'
    );
    // Clean off-center parting line
    ctx.save();
    ctx.strokeStyle = '#623f35';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(182, 76);
    ctx.quadraticCurveTo(180, 102, 186, 128);
    ctx.stroke();
    ctx.restore();
    P(
      ctx,
      'M132 162q-10 48 6 70t-4 58q26-16 18-50t-12-78M268 162q10 48-6 70t4 58q-26-16-18-50t12-78',
      '#2d1a17'
    );
    // Extra glossy salon-style twin shine halo!
    ctx.save();
    ctx.strokeStyle = 'rgba(255,244,248,0.52)';
    ctx.lineWidth = 5.5;
    P(ctx, 'M152 104q22-19 52-20M222 88q22 8 32 22');
    ctx.restore();
    // Crisp neat blush hair bows
    P(
      ctx,
      'M131 137l-24-13v27zm0 0l20-16 3 24zM128 140l-20 100 12-6 6 12 8-103M269 137l24-13v27zm0 0l-20-16-3 24zM272 140l20 100-12-6-6 12-8-103',
      '#f7bfd4'
    );
  } else {
    // Standard Momo hair — 100% uniform iconic dark chestnut silhouette & signature pink ribbons everywhere!
    P(
      ctx,
      'M127 180C115 100 160 72 200 74s88 25 74 112q-18-25-20-55q-20 22-40 22q8-18 6-35q-30 45-77 52q4-12 2-22q-10 12-18 32',
      '#3a231f'
    );
    P(
      ctx,
      'M130 160q-12 50 8 75t-8 60q28-18 18-52t-10-83M270 160q12 50-8 75t8 60q-28-18-18-52t10-83',
      '#3a231f'
    );
    shine(ctx, 'M155 105q20-18 48-20M222 90q18 6 28 18');
    P(
      ctx,
      'M131 137l-24-13v27zm0 0l20-16 3 24zM128 140l-20 100 12-6 6 12 8-103M269 137l24-13v27zm0 0l-20-16-3 24zM272 140l20 100-12-6-6 12-8-103',
      '#f7c3d5'
    );
  }

  // Arms in front of face when physically rubbing/grooming cheeks, eyes, brows, lips, or hair!
  if (aa.drawInFrontOfFace) {
    drawActionFX(ctx, o.pose, t);
    drawArticulatedArm(
      ctx,
      166,
      286,
      aa.lx,
      aa.ly,
      -1,
      w.top,
      w.long,
      aa.lHand,
      aa.lAngle ?? 0,
      propOnLeft ? o.prop : 'none',
      aa.propAngle ?? 0
    );
    drawArticulatedArm(
      ctx,
      234,
      286,
      aa.rx,
      aa.ry,
      1,
      w.top,
      w.long,
      aa.rHand,
      aa.rAngle ?? 0,
      o.prop,
      aa.propAngle ?? 0,
      (aa as { biteLevel?: number }).biteLevel ?? 0
    );
  }

  drawCharExtras(ctx, opts, t);
  ctx.restore();
  ctx.restore();
}

// ── TORI (Full Multi-Day Casual Wardrobe!) ──────────────────────────────────
export function drawTori(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, opts: CharDrawOpts = {}) {
  const o = {
    expr: opts.expr ?? 'sweet',
    toriOutfit: opts.toriOutfit ?? 'day1-vest',
    mouthOpen: opts.mouthOpen ?? 0,
    blink: opts.blink ?? 0,
    gesture: opts.gesture ?? 0,
    prop: opts.prop ?? 'none',
    pose: opts.pose ?? 'idle',
    time: opts.time ?? 0,
    lookX: opts.lookX ?? 0,
    lookY: opts.lookY ?? 0,
  };
  const t = o.time;
  const isWalk = !opts.seated && o.pose === 'walk';
  const isRun = !opts.seated && (o.pose === 'run' || o.pose === 'drag-lead' || o.pose === 'drag-pull');
  const walkPhase = t * (isRun ? 10.6 : 6.4);
  const walkAmp = isRun ? 1.15 : isWalk ? 1.0 : 0;
  const walkBob = walkAmp ? -Math.abs(Math.sin(walkPhase)) * (isRun ? 12 : 7.5) : 0;
  const talkLean = o.mouthOpen > 0.1 ? o.lookX * 0.018 + Math.sin(t * 4.2) * 0.016 : 0;
  const breathLift = -(opts.breath ?? 0) * 4.2;
  const behTilt = opts.behavior === 'tired' ? 0.022 : opts.behavior === 'dismissive' ? -0.024 : 0;
  const tilt = isRun ? 0.065 : isWalk ? Math.sin(walkPhase) * 0.024 : talkLean + behTilt + (opts.headTilt ?? 0);
  const shadowSquash = walkAmp ? 0.9 + 0.12 * Math.abs(Math.cos(walkPhase)) : 1;

  if (!opts.seated && opts.shadow !== false) drawGroundShadow(ctx, x, y, scale, shadowSquash);
  if (opts.glow) drawGlowAura(ctx, x, y, scale, opts.glow);

  ctx.save();
  if (opts.dim) ctx.globalAlpha = Math.max(0.88, 1 - opts.dim * 0.12);

  begin(ctx, x, y, scale, opts.flipX, (opts.bobOffset ?? 0) + walkBob + breathLift, tilt);

  const wardrobe: Record<
    ToriOutfit,
    { base: string; outer?: string; vest?: string; pants: string; shoe: string; long: boolean; stripe?: string; accent?: string }
  > = {
    'day1-vest': { base: '#ffffff', vest: '#3157c8', pants: '#4f6d8f', shoe: '#ffffff', long: false, accent: '#ffd447' },
    'day4-yellow': { base: '#ffd84d', pants: '#587ea6', shoe: '#ffffff', long: false, accent: '#ffffff' },
    'day5-coral': { base: '#e45c7d', pants: '#455f85', shoe: '#fff2f4', long: true, stripe: '#ffffff', accent: '#ffd9e3' },
    'week2-mint': { base: '#45ab96', pants: '#434b5e', shoe: '#ffffff', long: true, accent: '#fff6e8' },
    'week3-lavender': { base: '#8c69c7', pants: '#56759c', shoe: '#ffffff', long: true, accent: '#ffffff' },
    'day30-peach': { base: '#fff7ee', outer: '#2c9c92', pants: '#3f5b82', shoe: '#ffffff', long: true, accent: '#f2c14e' },
    // Video 2 reference-inspired unique daily outfits (zero repeats!)
    'denim-tee': { base: '#f7bfd1', vest: '#6386b0', pants: '#f2a4be', shoe: '#f5b8cb', long: false, accent: '#ffd447' },
    'mint-track': { base: '#ffffff', outer: '#85c7b2', pants: '#4f5a6e', shoe: '#ffffff', long: true, accent: '#ffffff' },
    'tennis-blue': { base: '#8abce8', pants: '#8abce8', shoe: '#ffffff', long: false, accent: '#ffffff' },
    'olive-pinafore': { base: '#fff9f2', vest: '#758c58', pants: '#5c6e46', shoe: '#5e493b', long: true, accent: '#f2c14e' },
    'pink-zip': { base: '#f4a9bf', pants: '#3d404c', shoe: '#ffffff', long: true, accent: '#ffffff' },
    'peach-cardi': { base: '#fff8f0', outer: '#f0a684', pants: '#506f96', shoe: '#f5e4d3', long: true, accent: '#f2c14e' },
    // Episode 3: stylish outfits matching every scene!
    'boba-tori': { base: '#ffffff', outer: '#c98a5b', pants: '#3f6e5b', shoe: '#fff4e6', long: true, accent: '#f2c14e' },
    'rink-tori': { base: '#2b2438', outer: '#3a7ce8', pants: '#2f3245', shoe: '#ff8cc6', long: true, accent: '#ff8cc6' },
    'stage-tori': { base: '#fff8fc', vest: '#6e4c7a', pants: '#322b3d', shoe: '#ffffff', long: true, accent: '#f2c14e' },
    'diner-tori': { base: '#fff4e6', outer: '#d6495c', pants: '#4f6e94', shoe: '#ffffff', long: true, stripe: '#ffffff', accent: '#ffd972' },
    'courtyard-tori': { base: '#ffffff', vest: '#9a7ee0', pants: '#4a5a75', shoe: '#fff5fa', long: true, accent: '#ffd972' },
    'cafeteria-tori': { base: '#fffbf2', outer: '#4ab5a8', pants: '#f7f2ea', shoe: '#4ab5a8', long: true, accent: '#f2c14e' },
  };
  const w = wardrobe[o.toriOutfit] ?? wardrobe['day1-vest'];

  if (opts.seated) {
    if (opts.seatStyle === 'bed') drawBedSeatShadow(ctx);
    else drawChairBack(ctx, 'cafeteria');
  }

  E(ctx, 200, 98, 30, 26, '#8a4b2d', true);
  if (opts.seated) {
    if (opts.seatStyle === 'bed') drawBedSeatedLegs(ctx, w.pants, w.shoe, false, t);
    else drawSeatedLegs(ctx, w.pants, w.shoe, false);
  }
  else legs(ctx, w.pants, w.shoe, false, walkPhase, walkAmp);
  P(ctx, 'M188 240h24v35h-24z', SKIN);
  P(ctx, TORSO, w.base);
  if (w.outer) {
    // Rich buttoned cardigan jacket over crisp cream inner tee (zero skin-tone confusion!)
    P(
      ctx,
      'M183 268Q162 280 164 310q12 40-5 98h31l-4-120zM217 268q19 10 26 45q-16 40 2 95h-35l4-120z',
      w.outer
    );
    // Crisp neckline tee trim & dainty gold buttons
    P(ctx, 'M184 268q16 18 32 0', '#f0dec8');
    [340, 364, 388].forEach((by) => E(ctx, 200, by, 4, 4, w.accent ?? '#f2c14e', true));
    // Neat gold pocket flap on cardigan
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(216, 336, 18, 5);
  }
  if (w.vest) {
    P(
      ctx,
      'M183 268Q162 280 164 310q12 40-5 98h30l-5-85zM217 268q19 10 26 45q-16 40 2 95h-34l5-85z',
      w.vest
    );
    P(ctx, 'M227 310l4 9h10l-8 6 3 10-9-6-9 6 3-10-8-6h10z', '#ffd447');
  }
  if (w.stripe) {
    ctx.fillStyle = w.stripe;
    [306, 336, 366].forEach((sy) => ctx.fillRect(166, sy, 68, 8));
    P(ctx, 'M178 270q22 18 44 0', '#fff8f2');
  }
  const onBed = Boolean(opts.seated && opts.seatStyle === 'bed');
  if (o.toriOutfit === 'tennis-blue') {
    // Sporty blue sleeveless tennis dress with crisp white collar & pleated hem stripe!
    if (onBed) {
      P(ctx, 'M152 402h96l28 42H124z', '#8abce8');
      P(ctx, 'M128 436h144v7H128z', '#ffffff');
    } else {
      P(ctx, 'M156 402h90l18 76H138z', '#8abce8');
      P(ctx, 'M142 466h118v8H142z', '#ffffff');
    }
    P(ctx, 'M178 270q22 16 44 0', '#ffffff');
    P(ctx, 'M162 292h78', null);
  } else if (o.toriOutfit === 'olive-pinafore') {
    // Cute layered olive pinafore skirt over blouse
    if (onBed) {
      P(ctx, 'M152 402h96l28 44H124z', '#758c58');
    } else {
      P(ctx, 'M156 402h90l20 82H136z', '#758c58');
    }
    P(ctx, 'M172 326h56v16h-56z', '#627846');
    E(ctx, 180, 326, 4.2, 4.2, '#f2c14e', true);
    E(ctx, 220, 326, 4.2, 4.2, '#f2c14e', true);
  } else if (o.toriOutfit === 'denim-tee') {
    // Cute pink pleated skirt below denim vest
    if (onBed) {
      P(ctx, 'M152 402h96l28 42H124z', '#f2a4be');
      [164, 188, 212, 236].forEach((px) => P(ctx, `M${px} 404l${(px - 200) * 0.24} 40`, null));
    } else {
      P(ctx, 'M156 402h90l18 76H138z', '#f2a4be');
      [168, 188, 208, 228].forEach((px) => P(ctx, `M${px} 404l${(px - 200) * 0.14} 74`, null));
    }
  } else if (!w.vest && !w.outer && !w.stripe) {
    // Crisp collar trim & ribbed hem on every casual sweater/tee!
    P(ctx, 'M178 270q22 18 44 0', w.accent ?? '#ffffff');
    P(ctx, 'M161 394h80v14h-80z', 'rgba(255,255,255,0.26)');
  }

  const sleeveCol = w.outer ?? w.base;
  const aa = getArmTargets(o.pose, o.gesture, t, opts.behavior);
  if (!aa.drawInFrontOfFace) {
    drawArticulatedArm(ctx, 166, 286, aa.lx, aa.ly, -1, sleeveCol, w.long, aa.lHand, aa.lAngle ?? 0);
    drawArticulatedArm(ctx, 234, 286, aa.rx, aa.ry, 1, sleeveCol, w.long, aa.rHand, aa.rAngle ?? 0, o.prop, aa.propAngle ?? 0, (aa as { biteLevel?: number }).biteLevel ?? 0);
  }

  P(ctx, HEAD, SKIN);
  face(ctx, o, '#1fa9a6', true);
  P(
    ctx,
    'M130 185C118 115 155 92 200 92s82 23 70 93q-12-22-16-50q-18 8-30-8q-4 16-18 20q2-12-2-20q-14 24-34 26q2-10-1-15q-18 16-27 17q-10 8-12 30',
    '#8a4b2d'
  );
  shine(ctx, 'M158 112q18-12 40-14M188 84q10-8 22-4');
  P(ctx, 'M180 112q20 10 40 0', null);
  P(ctx, 'M140 140l24-14 4 8-24 14z', '#8fe3c4');
  P(ctx, 'M146 154l24-12 3 8-23 12z', '#ffd447');
  ctx.save();
  ctx.strokeStyle = '#e8b23a';
  ctx.lineWidth *= 1.8;
  P(ctx, 'M135 212a11 11 0 1 0 1 0M265 212a11 11 0 1 0 1 0');
  ctx.restore();

  if (aa.drawInFrontOfFace) {
    drawArticulatedArm(ctx, 166, 286, aa.lx, aa.ly, -1, sleeveCol, w.long, aa.lHand, aa.lAngle ?? 0);
    drawArticulatedArm(ctx, 234, 286, aa.rx, aa.ry, 1, sleeveCol, w.long, aa.rHand, aa.rAngle ?? 0, o.prop, aa.propAngle ?? 0, (aa as { biteLevel?: number }).biteLevel ?? 0);
  }

  drawCharExtras(ctx, opts, t);
  ctx.restore();
  ctx.restore();
}

// ── MOM (Full Home Wardrobe — Never Appears in School Scenes!) ──────────────
export function drawMom(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, opts: CharDrawOpts = {}) {
  const o = {
    expr: opts.expr ?? 'sweet',
    momOutfit: opts.momOutfit ?? 'sage-cardi',
    mouthOpen: opts.mouthOpen ?? 0,
    blink: opts.blink ?? 0,
    gesture: opts.gesture ?? 0,
    prop: opts.prop ?? 'mug',
    pose: opts.pose ?? 'idle',
    time: opts.time ?? 0,
    lookX: opts.lookX ?? 0,
    lookY: opts.lookY ?? 0,
  };
  const t = o.time;
  const isWalk = o.pose === 'walk';
  const walkPhase = t * 6.0;
  const walkAmp = isWalk ? 0.95 : 0;
  const walkBob = walkAmp ? -Math.abs(Math.sin(walkPhase)) * 6.8 : 0;
  const talkLean = o.mouthOpen > 0.1 ? o.lookX * 0.016 + Math.sin(t * 3.8) * 0.014 : 0;
  const breathLift = -(opts.breath ?? 0) * 3.8;
  const behTilt = opts.behavior === 'dismissive' ? -0.022 : opts.behavior === 'tired' ? 0.02 : 0;
  const tilt = isWalk ? Math.sin(walkPhase) * 0.022 : talkLean + behTilt + (opts.headTilt ?? 0);
  const shadowSquash = walkAmp ? 0.91 + 0.1 * Math.abs(Math.cos(walkPhase)) : 1;

  if (opts.shadow !== false) drawGroundShadow(ctx, x, y, scale, shadowSquash);
  if (opts.glow) drawGlowAura(ctx, x, y, scale, opts.glow);

  ctx.save();
  if (opts.dim) ctx.globalAlpha = Math.max(0.88, 1 - opts.dim * 0.12);

  begin(ctx, x, y, scale, opts.flipX, (opts.bobOffset ?? 0) + walkBob + breathLift, tilt);

  const wardrobe: Record<MomOutfit, { inner: string; outer: string; pants: string; shoe: string }> = {
    'sage-cardi': { inner: '#fff3e2', outer: '#9dbb98', pants: '#6c6a80', shoe: '#b9788a' },
    'cream-knit': { inner: '#fff8ef', outer: '#ebd8c0', pants: '#5e5a6b', shoe: '#8f695b' },
    terracotta: { inner: '#fff2e8', outer: '#d6896d', pants: '#4d5d73', shoe: '#7c584e' },
    'navy-blouse': { inner: '#edf3fa', outer: '#6f8eb0', pants: '#cfc4b4', shoe: '#6e5c56' },
  };
  const w = wardrobe[o.momOutfit] ?? wardrobe['sage-cardi'];

  const head = (draw: () => void) => {
    ctx.save();
    ctx.translate(200, 250);
    ctx.scale(0.92, 0.92);
    ctx.translate(-200, -250);
    draw();
    ctx.restore();
  };
  head(() =>
    P(
      ctx,
      'M200 80C125 80 120 150 122 215q0 55-15 80q45 18 75-10h36q30 28 75 10q-15-25-15-80c2-65-3-135-78-135',
      '#33201d'
    )
  );
  legs(ctx, w.pants, w.shoe, false, walkPhase, walkAmp);
  P(ctx, 'M188 235h24v40h-24z', SKIN);
  P(ctx, TORSO, w.inner);
  P(
    ctx,
    'M183 268Q162 280 164 310q12 40-9 135h38q-5-95-9-175zM217 268q19 10 26 45q-16 40 6 132h-40q5-95 8-177z',
    w.outer
  );
  ctx.save();
  ctx.strokeStyle = '#d9a52f';
  P(ctx, 'M189 268q11 32 22 0', null);
  E(ctx, 200, 286, 3.5, 3.5, '#f2c14e');
  ctx.restore();

  const aa = getArmTargets(o.pose, o.gesture, t, opts.behavior);
  drawArticulatedArm(ctx, 166, 286, aa.lx, aa.ly, -1, w.outer, true, aa.lHand, aa.lAngle ?? 0);
  drawArticulatedArm(ctx, 234, 286, aa.rx, aa.ry, 1, w.outer, true, aa.rHand, aa.rAngle ?? 0, o.prop);

  head(() => {
    P(ctx, HEAD, SKIN);
    face(ctx, o, '#6b4430', false);
    P(
      ctx,
      'M128 190C112 105 155 80 200 80s90 25 72 110q-10-35-28-58q-6-18-22-32q-20 40-65 52q-20 12-29 38',
      '#33201d'
    );
    shine(ctx, 'M150 112q16-18 40-23M238 98q14 8 22 22');
    E(ctx, 133, 214, 6, 8, '#f2c14e', true);
    E(ctx, 267, 214, 6, 8, '#f2c14e', true);
  });
  drawCharExtras(ctx, opts, t);
  ctx.restore();
  ctx.restore();
}

// ── BECCA (Blonde high ponytail, sharp expressive brows, gold hoops, 3 chic fits!) ──
export function drawBecca(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, opts: CharDrawOpts = {}) {
  const o = {
    expr: opts.expr ?? 'neutral',
    beccaOutfit: opts.beccaOutfit ?? 'becca-lavender',
    mouthOpen: opts.mouthOpen ?? 0,
    blink: opts.blink ?? 0,
    gesture: opts.gesture ?? 0,
    prop: opts.prop ?? 'none',
    pose: opts.pose ?? 'idle',
    time: opts.time ?? 0,
    lookX: opts.lookX ?? 0,
    lookY: opts.lookY ?? 0,
  };
  const t = o.time;
  const isWalk = !opts.seated && o.pose === 'walk';
  const isRun = !opts.seated && o.pose === 'run';
  const walkPhase = t * (isRun ? 10.2 : 6.2);
  const walkAmp = isRun ? 1.1 : isWalk ? 1.0 : 0;
  const walkBob = walkAmp ? -Math.abs(Math.sin(walkPhase)) * (isRun ? 11 : 7) : 0;
  const talkLean = o.mouthOpen > 0.1 ? o.lookX * 0.018 + Math.sin(t * 4.4) * 0.015 : 0;
  const behTilt = opts.behavior === 'dismissive' ? -0.042 : opts.behavior === 'nervous' ? 0.025 : 0;
  const tilt = isRun ? 0.06 : isWalk ? Math.sin(walkPhase) * 0.022 : talkLean + behTilt + (opts.headTilt ?? 0);

  if (!opts.seated && opts.shadow !== false) drawGroundShadow(ctx, x, y, scale, 0.96);
  ctx.save();
  if (opts.dim) ctx.globalAlpha = Math.max(0.88, 1 - opts.dim * 0.12);
  begin(ctx, x, y, scale, opts.flipX, (opts.bobOffset ?? 0) + walkBob, tilt);

  const fit = o.beccaOutfit;
  const palette: Record<BeccaOutfit, { top: string; skirt: string; shoe: string; scrunchie: string; long: boolean }> = {
    'becca-lavender': { top: '#b89de0', skirt: '#6d508f', shoe: '#3b2b3d', scrunchie: '#9b72cf', long: true },
    'becca-coquette': { top: '#c4cad6', skirt: '#8d93a3', shoe: '#f7f5f2', scrunchie: '#f5a3bf', long: true },
    'becca-burgundy': { top: '#8f2d49', skirt: '#8f2d49', shoe: '#5e3a28', scrunchie: '#b84264', long: false },
  };
  const w = palette[fit] ?? palette['becca-lavender'];

  if (opts.seated) {
    if (opts.seatStyle === 'bed') drawBedSeatShadow(ctx);
    else drawChairBack(ctx, 'cafeteria');
  }

  // Sweeping golden-blonde high ponytail swaying smoothly behind head!
  ctx.save();
  if (walkAmp || Math.abs(talkLean) > 0.005) {
    ctx.translate(238, 112);
    ctx.rotate(Math.sin(walkPhase - 0.6) * 0.08 * Math.max(0.3, walkAmp));
    ctx.translate(-238, -112);
  }
  P(ctx, 'M228 96q58-22 86 24q26 48 2 142q-20 34-44 26q12-40 4-90q-12-48-48-68z', '#e3b85f');
  shine(ctx, 'M256 106q30 6 42 42');
  // Scrunchie puff
  E(ctx, 232, 98, 15, 11, w.scrunchie, true);
  E(ctx, 224, 93, 9, 8, w.scrunchie, true);
  ctx.restore();

  if (opts.seated) drawSeatedLegs(ctx, '#f2d0b4', w.shoe, false);
  else legs(ctx, '#f2d0b4', w.shoe, false, walkPhase, walkAmp);

  // Neck + torso
  P(ctx, 'M188 240h24v35h-24z', '#f2c5a6');
  P(ctx, TORSO, w.top);

  if (fit === 'becca-lavender') {
    // Lavender cropped sweater + purple plaid mini skirt
    P(ctx, 'M156 402h90l18 76H138z', w.skirt);
    // Subtle crisp plaid stripes on skirt
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.42)';
    ctx.lineWidth = 2.4;
    P(ctx, 'M146 432h110M142 456h118M174 404l-6 74M200 404v74M226 404l6 74', null);
    ctx.strokeStyle = '#3b2457';
    ctx.lineWidth = 2;
    P(ctx, 'M152 444h98M187 404l-3 74M213 404l3 74', null);
    ctx.restore();
    P(ctx, 'M176 270q24 18 48 0', '#f5ecff');
    P(ctx, 'M162 392h78v12h-78z', '#9b7ec9');
  } else if (fit === 'becca-coquette') {
    // Grey cropped zip hoodie with pink bow trim + pleated grey skirt
    P(ctx, 'M156 402h90l18 76H138z', w.skirt);
    [166, 186, 206, 226].forEach((px) => P(ctx, `M${px} 404l${(px - 200) * 0.14} 74`, null));
    P(ctx, 'M200 280v118', null);
    P(ctx, 'M174 270q26 24 52 0', '#fff5f8');
    // Tiny pink coquette bow at neckline
    P(ctx, 'M200 294l-9-5v10zm0 0l9-5v10z', '#f58fb5');
  } else {
    // Chic burgundy sleeveless mini dress + dainty pearl necklace
    P(ctx, 'M156 402h90l22 86H134z', w.skirt);
    P(ctx, 'M176 270q24 18 48 0', '#f2c5a6');
    P(ctx, 'M166 292v18M234 292v18', null);
    [186, 193, 200, 207, 214].forEach((px, i) => E(ctx, px, 272 + Math.sin((i / 4) * Math.PI) * 9, 3.2, 3.2, '#fffaf5', true));
  }

  const aa = getArmTargets(o.pose, o.gesture, t, opts.behavior);
  if (!aa.drawInFrontOfFace) {
    drawArticulatedArm(ctx, 166, 286, aa.lx, aa.ly, -1, w.top, w.long, aa.lHand, aa.lAngle ?? 0);
    drawArticulatedArm(ctx, 234, 286, aa.rx, aa.ry, 1, w.top, w.long, aa.rHand, aa.rAngle ?? 0, o.prop, aa.propAngle ?? 0);
  }

  P(ctx, HEAD, '#f2c5a6');
  face(ctx, o, '#9c6f3e', true);
  // Crisp chic side-swept blonde bangs & face-framing waves
  P(
    ctx,
    'M126 184C116 102 158 72 200 74s84 26 74 110q-16-24-28-46q-22 22-48 22q-28-6-52-24q-10 18-20 48',
    '#e8c068'
  );
  // Side framing lock
  P(ctx, 'M126 176q-10 42 4 76q12-20 12-62z', '#e8c068');
  shine(ctx, 'M154 102q22-16 50-16M222 92q16 8 24 22');
  // Gold hoop earrings
  ctx.save();
  ctx.strokeStyle = '#d9a52f';
  ctx.lineWidth *= 1.9;
  P(ctx, 'M133 213a10 10 0 1 0 1 0M267 213a10 10 0 1 0 1 0');
  ctx.restore();

  if (aa.drawInFrontOfFace) {
    drawArticulatedArm(ctx, 166, 286, aa.lx, aa.ly, -1, w.top, w.long, aa.lHand, aa.lAngle ?? 0);
    drawArticulatedArm(ctx, 234, 286, aa.rx, aa.ry, 1, w.top, w.long, aa.rHand, aa.rAngle ?? 0, o.prop, aa.propAngle ?? 0);
  }

  drawCharExtras(ctx, opts, t);
  ctx.restore();
  ctx.restore();
}

// ── CLAIRE (Sweet art-class friend, wavy chestnut hair, glasses, butter-yellow!) ──
export function drawClaire(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, opts: CharDrawOpts = {}) {
  const o = {
    expr: opts.expr ?? 'sweet',
    claireOutfit: opts.claireOutfit ?? 'claire-yellow',
    mouthOpen: opts.mouthOpen ?? 0,
    blink: opts.blink ?? 0,
    gesture: opts.gesture ?? 0,
    prop: opts.prop ?? 'none',
    pose: opts.pose ?? 'idle',
    time: opts.time ?? 0,
    lookX: opts.lookX ?? 0,
    lookY: opts.lookY ?? 0,
  };
  const t = o.time;
  const isWalk = !opts.seated && o.pose === 'walk';
  const walkPhase = t * 6.0;
  const walkAmp = isWalk ? 1.0 : 0;
  const walkBob = walkAmp ? -Math.abs(Math.sin(walkPhase)) * 7 : 0;
  const talkLean = o.mouthOpen > 0.1 ? o.lookX * 0.015 + Math.sin(t * 4.0) * 0.013 : 0;
  const tilt = isWalk ? Math.sin(walkPhase) * 0.02 : talkLean + (opts.headTilt ?? 0);

  if (!opts.seated && opts.shadow !== false) drawGroundShadow(ctx, x, y, scale, 0.94);
  ctx.save();
  if (opts.dim) ctx.globalAlpha = Math.max(0.88, 1 - opts.dim * 0.12);
  begin(ctx, x, y, scale, opts.flipX, (opts.bobOffset ?? 0) + walkBob, tilt);

  const isBlonde = o.claireOutfit === 'claire-blonde';
  const hairMain = isBlonde ? '#e6be6a' : '#7a4d38';
  const hairShade = isBlonde ? '#c99b44' : '#633c2a';
  const cardiColor = isBlonde ? '#c9b6ee' : '#f9df8a';
  const innerTop = isBlonde ? '#ffffff' : '#fff7e8';
  const skirtColor = isBlonde ? '#3a425e' : '#8fa883';
  const shoeColor = isBlonde ? '#f7f1e8' : '#9c785c';
  const irisColor = isBlonde ? '#4c82a8' : '#5d8a68';

  // Soft wavy hair flowing past shoulders
  ctx.save();
  if (walkAmp) {
    ctx.translate(200, 160);
    ctx.rotate(Math.sin(walkPhase - 0.7) * 0.04);
    ctx.translate(-200, -160);
  }
  P(
    ctx,
    'M122 162C96 242 114 294 106 342q26 22 46 6h96q20 16 46-6c-8-48 10-100-16-180z',
    hairMain
  );
  if (isBlonde) {
    // Soft honey-blonde dimensional wave lowlights
    P(ctx, 'M126 210q-8 66 8 118q12-6 10-34q-4-44 2-84zM274 210q8 66-8 118q-12-6-10-34q4-44-2-84z', hairShade, false);
  }
  ctx.restore();

  if (opts.seated) {
    if (opts.seatStyle === 'bed') drawBedSeatShadow(ctx);
    else drawChairBack(ctx, 'school');
  }
  if (opts.seated) drawSeatedLegs(ctx, '#f2d0b4', shoeColor, false);
  else legs(ctx, '#f2d0b4', shoeColor, false, walkPhase, walkAmp);

  // Neck + cardigan over inner top + pleated skirt!
  P(ctx, 'M188 240h24v35h-24z', '#f5ccb0');
  P(ctx, TORSO, innerTop);
  P(ctx, 'M184 268Q162 282 164 312q10 38-5 96h31l-4-120zM216 268q20 12 26 44q-14 38 2 96h-34l4-120z', cardiColor);
  // Pleated skirt
  P(ctx, 'M156 402h90l22 112H134z', skirtColor);
  [164, 182, 200, 218, 236].forEach((px) => P(ctx, `M${px} 404l${(px - 200) * 0.22} 108`, null));
  if (isBlonde) {
    // Gold pearl-button trim & sleek dainty gold necklace
    [322, 352, 382].forEach((by) => E(ctx, 200, by, 3.2, 3.2, '#fff8e8', true));
    ctx.save();
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 2.2;
    P(ctx, 'M186 270q14 18 28 0', null);
    E(ctx, 200, 285, 3.2, 3.2, '#ffe082', false);
    ctx.restore();
  } else {
    // Tiny floral dots on cream inner top
    E(ctx, 196, 316, 2.5, 2.5, '#f2a29b', false);
    E(ctx, 204, 336, 2.5, 2.5, '#8ecae6', false);
    [352, 376].forEach((by) => E(ctx, 200, by, 3.6, 3.6, '#fff8e2', true));
  }

  const aa = getArmTargets(o.pose, o.gesture, t, opts.behavior);
  if (!aa.drawInFrontOfFace) {
    drawArticulatedArm(ctx, 166, 286, aa.lx, aa.ly, -1, cardiColor, true, aa.lHand, aa.lAngle ?? 0);
    drawArticulatedArm(ctx, 234, 286, aa.rx, aa.ry, 1, cardiColor, true, aa.rHand, aa.rAngle ?? 0, o.prop, aa.propAngle ?? 0, (aa as { biteLevel?: number }).biteLevel ?? 0);
  }

  P(ctx, HEAD, '#f5ccb0');
  face(ctx, o, irisColor, true);

  if (!isBlonde) {
    // Cute delicate round wire-frame glasses (original Claire only)
    ctx.save();
    ctx.strokeStyle = '#6e4e3d';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(170, 186, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(230, 186, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(192, 185);
    ctx.quadraticCurveTo(200, 180, 208, 185);
    ctx.stroke();
    ctx.restore();
  }

  // Gentle soft curtain bangs + signature hair clip!
  P(
    ctx,
    'M126 184C116 102 158 72 200 74s84 26 74 110q-16-24-28-46q-24 22-46 18q-22 4-46-18q-12 22-28 46',
    hairMain
  );
  if (isBlonde) {
    ctx.save();
    ctx.strokeStyle = '#fff3be';
    ctx.lineWidth = 3.8;
    P(ctx, 'M152 104q22-16 48-16', null);
    ctx.restore();
    // Pearl hair barrette + tiny gold hoops
    E(ctx, 141, 136, 5, 5, '#fffdf7', true);
    E(ctx, 151, 133, 5, 5, '#fffdf7', true);
    E(ctx, 161, 131, 4.5, 4.5, '#fffdf7', true);
    ctx.save();
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth *= 1.65;
    P(ctx, 'M133 213a9 9 0 1 0 1 0M267 213a9 9 0 1 0 1 0');
    ctx.restore();
  } else {
    shine(ctx, 'M158 104q20-16 46-16M222 92q16 8 24 22');
    // Cute yellow daisy hair clip
    E(ctx, 146, 138, 9, 6, '#ffe074', true);
    E(ctx, 146, 138, 3.5, 3.5, '#f2a44e', false);
  }

  if (aa.drawInFrontOfFace) {
    drawArticulatedArm(ctx, 166, 286, aa.lx, aa.ly, -1, cardiColor, true, aa.lHand, aa.lAngle ?? 0);
    drawArticulatedArm(ctx, 234, 286, aa.rx, aa.ry, 1, cardiColor, true, aa.rHand, aa.rAngle ?? 0, o.prop, aa.propAngle ?? 0, (aa as { biteLevel?: number }).biteLevel ?? 0);
  }

  drawCharExtras(ctx, opts, t);
  ctx.restore();
  ctx.restore();
}

// ── KENDRA (Tori's smug, trendy cousin — sleek espresso waves w/ caramel highlights & gold jewelry!) ──
export function drawKendra(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, opts: CharDrawOpts = {}) {
  const o = {
    expr: opts.expr ?? 'sideeye',
    kendraOutfit: opts.kendraOutfit ?? 'kendra-boba',
    mouthOpen: opts.mouthOpen ?? 0,
    blink: opts.blink ?? 0,
    gesture: opts.gesture ?? 0,
    prop: opts.prop ?? 'none',
    pose: opts.pose ?? 'idle',
    time: opts.time ?? 0,
    lookX: opts.lookX ?? 0,
    lookY: opts.lookY ?? 0,
  };
  const t = o.time;
  const isWalk = !opts.seated && o.pose === 'walk';
  const walkPhase = t * 6.4;
  const walkAmp = isWalk ? 1.0 : 0;
  const walkBob = walkAmp ? -Math.abs(Math.sin(walkPhase)) * 7 : 0;
  const talkLean = o.mouthOpen > 0.1 ? o.lookX * 0.016 + Math.sin(t * 4.2) * 0.014 : 0;
  const tilt = isWalk ? Math.sin(walkPhase) * 0.02 : talkLean + (opts.headTilt ?? 0);

  if (!opts.seated && opts.shadow !== false) drawGroundShadow(ctx, x, y, scale, 0.96);
  ctx.save();
  if (opts.dim) ctx.globalAlpha = Math.max(0.88, 1 - opts.dim * 0.12);
  begin(ctx, x, y, scale, opts.flipX, (opts.bobOffset ?? 0) + walkBob, tilt);

  const fit = o.kendraOutfit;
  const palette: Record<KendraOutfit, { top: string; outer?: string; skirt: string; shoe: string; clip: string; long: boolean }> = {
    'kendra-boba': { top: '#2b1b26', outer: '#e04f7c', skirt: '#2b1b26', shoe: '#fff4f8', clip: '#f2c14e', long: true },
    'kendra-rink': { top: '#f73b98', outer: '#221c33', skirt: '#221c33', shoe: '#ff8cc6', clip: '#6cf0ff', long: true },
    'kendra-stage': { top: '#e33b5b', outer: '#fff5f8', skirt: '#241d2e', shoe: '#e33b5b', clip: '#f2c14e', long: true },
    'kendra-diner': { top: '#f59e56', outer: '#3b242c', skirt: '#3b242c', shoe: '#fff4e6', clip: '#f2c14e', long: true },
    'kendra-courtyard': { top: '#a8476a', outer: '#f7ece6', skirt: '#3e2d3b', shoe: '#2b1f29', clip: '#f2c14e', long: true },
    'kendra-cafeteria': { top: '#59337a', outer: '#d6a4f0', skirt: '#2c2238', shoe: '#fff5ff', clip: '#ffd972', long: true },
  };
  const w = palette[fit] ?? palette['kendra-boba'];

  if (opts.seated) {
    if (opts.seatStyle === 'bed') drawBedSeatShadow(ctx);
    else drawChairBack(ctx, 'cafeteria');
  }

  // Glossy layered dark espresso blowout waves flowing smoothly past shoulders!
  ctx.save();
  if (walkAmp) {
    ctx.translate(200, 160);
    ctx.rotate(Math.sin(walkPhase - 0.7) * 0.045);
    ctx.translate(-200, -160);
  }
  P(ctx, 'M118 158C92 246 112 318 98 378q34 24 58 2h88q24 22 58-2c-14-60 6-132-20-220z', '#2a181c');
  // Subtle caramel salon balayage ribbons
  P(ctx, 'M122 210q-10 72 8 138q14-6 12-40q-6-50 2-98zM278 210q10 72-8 138q-14-6-12-40q6-50-2-98z', '#6d4131', false);
  ctx.restore();

  if (opts.seated) drawSeatedLegs(ctx, '#e8b496', w.shoe, false);
  else legs(ctx, '#e8b496', w.shoe, false, walkPhase, walkAmp);

  // Neck + torso
  P(ctx, 'M188 240h24v35h-24z', '#e8b496');
  P(ctx, TORSO, w.top);
  // Chic trendy fitted jacket + high-waisted pleated mini skirt + gold belt
  P(ctx, 'M156 402h90l20 76H136z', w.skirt);
  [164, 184, 204, 224, 240].forEach((px) => P(ctx, `M${px} 404l${(px - 200) * 0.16} 74`, null));
  if (w.outer) {
    P(ctx, 'M158 270h26v126h-26zM216 270h26v126h-26z', w.outer);
    P(ctx, 'M172 274l12 22-8 8-12-20zM228 274l-12 22 8 8 12-20z', w.outer);
  }
  P(ctx, 'M156 396h90v10h-90z', '#2b1c26');
  E(ctx, 200, 401, 7, 5, '#f2c14e', true);
  // Gold layered necklace + pendant
  ctx.save();
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 2.4;
  P(ctx, 'M184 270q16 22 32 0M188 270q12 34 24 0', null);
  E(ctx, 200, 290, 3.2, 3.2, '#ffd972', false);
  ctx.restore();

  const aa = getArmTargets(o.pose, o.gesture, t, opts.behavior);
  if (!aa.drawInFrontOfFace) {
    drawArticulatedArm(ctx, 166, 286, aa.lx, aa.ly, -1, w.outer ?? w.top, w.long, aa.lHand, aa.lAngle ?? 0);
    drawArticulatedArm(ctx, 234, 286, aa.rx, aa.ry, 1, w.outer ?? w.top, w.long, aa.rHand, aa.rAngle ?? 0, o.prop, aa.propAngle ?? 0);
  }

  P(ctx, HEAD, '#e8b496');
  face(ctx, o, '#594238', true);
  // Sleek face-framing curtain bangs with glossy salon shine
  P(ctx, 'M124 184C114 98 158 70 200 72s86 26 76 112q-18-28-30-52q-20 28-46 28q-26 0-46-28q-12 24-30 52', '#2a181c');
  ctx.save();
  ctx.strokeStyle = '#8b5a42';
  ctx.lineWidth = 3.2;
  P(ctx, 'M152 104q18-16 44-16', null);
  ctx.restore();
  shine(ctx, 'M158 98q22-14 48-14M224 90q16 8 24 22');
  // Statement gold claw/barrette clip & big gold hoops
  P(ctx, 'M132 134l22-8 3 9-22 8z', w.clip);
  ctx.save();
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth *= 2.1;
  P(ctx, 'M132 214a12 12 0 1 0 1 0M268 214a12 12 0 1 0 1 0');
  ctx.restore();

  if (aa.drawInFrontOfFace) {
    drawArticulatedArm(ctx, 166, 286, aa.lx, aa.ly, -1, w.outer ?? w.top, w.long, aa.lHand, aa.lAngle ?? 0);
    drawArticulatedArm(ctx, 234, 286, aa.rx, aa.ry, 1, w.outer ?? w.top, w.long, aa.rHand, aa.rAngle ?? 0, o.prop, aa.propAngle ?? 0);
  }

  drawCharExtras(ctx, opts, t);
  ctx.restore();
  ctx.restore();
}

// ── PAIGE (Unmistakably DISTINCT preppy honey-blonde mean girl w/ high ponytail, teal headband & varsity vest!) ──
export function drawPaige(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, opts: CharDrawOpts = {}) {
  const o = {
    expr: opts.expr ?? 'sideeye',
    paigeOutfit: opts.paigeOutfit ?? 'paige-cafeteria',
    mouthOpen: opts.mouthOpen ?? 0,
    blink: opts.blink ?? 0,
    gesture: opts.gesture ?? 0,
    prop: opts.prop ?? 'none',
    pose: opts.pose ?? 'idle',
    time: opts.time ?? 0,
    lookX: opts.lookX ?? 0,
    lookY: opts.lookY ?? 0,
  };
  const t = o.time;
  const isWalk = !opts.seated && o.pose === 'walk';
  const walkPhase = t * 6.2;
  const walkAmp = isWalk ? 1.0 : 0;
  const walkBob = walkAmp ? -Math.abs(Math.sin(walkPhase)) * 7 : 0;
  const tilt = isWalk ? Math.sin(walkPhase) * 0.02 : (opts.headTilt ?? 0);

  if (!opts.seated && opts.shadow !== false) drawGroundShadow(ctx, x, y, scale, 0.95);
  ctx.save();
  if (opts.dim) ctx.globalAlpha = Math.max(0.88, 1 - opts.dim * 0.12);
  begin(ctx, x, y, scale, opts.flipX, (opts.bobOffset ?? 0) + walkBob, tilt);

  const fit = o.paigeOutfit;
  const vestColor = fit === 'paige-cafe' ? '#3d708a' : '#268b86';
  const trimColor = fit === 'paige-cafe' ? '#f5b8c9' : '#ffd166';
  const skirt = fit === 'paige-cafe' ? '#32424d' : '#2b3a47';

  if (opts.seated) {
    if (opts.seatStyle === 'bed') drawBedSeatShadow(ctx);
    else drawChairBack(ctx, 'cafeteria');
  }

  // Dramatic sleek high platinum-blonde ponytail swaying behind — ZERO resemblance to Kendra's dark waves!
  ctx.save();
  ctx.translate(200, 90);
  ctx.rotate(walkAmp ? Math.sin(walkPhase - 0.5) * 0.08 : Math.sin(t * 1.9) * 0.02);
  ctx.translate(-200, -90);
  P(ctx, 'M200 76q62-28 96 18q28 42 10 132q-14 48-44 48q12-44 6-94q-10-48-68-66z', '#f4dc8d');
  P(ctx, 'M232 94q32 6 48 42q8 24 6 58q-12-30-20-52q-12-28-34-48z', '#fff3c4', false);
  ctx.restore();

  if (opts.seated) drawSeatedLegs(ctx, '#f7d6be', '#2c3d47', false);
  else legs(ctx, '#f7d6be', '#2c3d47', false, walkPhase, walkAmp);

  // Crisp white collared blouse + bright teal preppy argyle/varsity vest + plaid skirt!
  P(ctx, 'M188 240h24v35h-24z', '#f7d6be');
  P(ctx, TORSO, '#ffffff');
  P(ctx, 'M162 282h76v118h-76z', vestColor);
  // Crisp white collar V-neck reveal
  P(ctx, 'M182 270l18 28 18-28z', '#ffffff');
  P(ctx, 'M182 270l18 28 18-28', null);
  // Gold/cream preppy trim stripes along V-neck & hem
  ctx.save();
  ctx.strokeStyle = trimColor;
  ctx.lineWidth = 4;
  P(ctx, 'M179 272l21 32 21-32M164 388h72', null);
  ctx.restore();
  // Cute crisp plaid mini skirt
  P(ctx, 'M156 402h90l20 76H136z', skirt);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.42)';
  ctx.lineWidth = 2.2;
  P(ctx, 'M146 432h110M142 456h118M174 404l-6 74M200 404v74M226 404l6 74', null);
  ctx.restore();

  const aa = getArmTargets(o.pose, o.gesture, t, opts.behavior);
  if (!aa.drawInFrontOfFace) {
    drawArticulatedArm(ctx, 166, 286, aa.lx, aa.ly, -1, '#ffffff', true, aa.lHand, aa.lAngle ?? 0);
    drawArticulatedArm(ctx, 234, 286, aa.rx, aa.ry, 1, '#ffffff', true, aa.rHand, aa.rAngle ?? 0, o.prop, aa.propAngle ?? 0);
  }

  P(ctx, HEAD, '#f7d6be');
  face(ctx, o, '#3f7ec2', true);
  // Sleek bright platinum-blonde center/side-parted pulled-back hair + chunky padded coral/teal velvet headband!
  P(ctx, 'M128 176C122 94 160 72 200 72s78 22 72 104q-16-32-34-46q-20 14-38 14t-38-14q-18 14-34 46z', '#f4dc8d');
  shine(ctx, 'M154 96q22-14 46-14M224 88q14 8 22 20');
  // Unmistakable thick puffy preppy headband!
  P(ctx, 'M130 142Q200 84 270 142L265 122Q200 66 135 122z', fit === 'paige-cafe' ? '#ff7c98' : '#268b86');
  E(ctx, 200, 96, 12, 8, trimColor, true);
  // Classic tiny white pearl studs
  E(ctx, 134, 214, 5, 5, '#fffdf7', true);
  E(ctx, 266, 214, 5, 5, '#fffdf7', true);

  if (aa.drawInFrontOfFace) {
    drawArticulatedArm(ctx, 166, 286, aa.lx, aa.ly, -1, '#ffffff', true, aa.lHand, aa.lAngle ?? 0);
    drawArticulatedArm(ctx, 234, 286, aa.rx, aa.ry, 1, '#ffffff', true, aa.rHand, aa.rAngle ?? 0, o.prop, aa.propAngle ?? 0);
  }

  drawCharExtras(ctx, opts, t);
  ctx.restore();
  ctx.restore();
}

// ── JANELLE (Gorgeous Black teen girl w/ rich deep brown skin, twin curly puffs & 4 unique outfits!) ──
export function drawJanelle(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, opts: CharDrawOpts = {}) {
  const o = {
    expr: opts.expr ?? 'worried',
    janelleOutfit: opts.janelleOutfit ?? 'janelle-thrift',
    mouthOpen: opts.mouthOpen ?? 0,
    blink: opts.blink ?? 0,
    gesture: opts.gesture ?? 0,
    prop: opts.prop ?? 'none',
    pose: opts.pose ?? 'idle',
    time: opts.time ?? 0,
    lookX: opts.lookX ?? 0,
    lookY: opts.lookY ?? 0,
  };
  const t = o.time;
  const isWalk = !opts.seated && o.pose === 'walk';
  const walkPhase = t * 6.0;
  const walkAmp = isWalk ? 1.0 : 0;
  const walkBob = walkAmp ? -Math.abs(Math.sin(walkPhase)) * 7 : 0;
  const tilt = isWalk ? Math.sin(walkPhase) * 0.02 : (opts.headTilt ?? 0);
  const SKIN_J = '#7f4c32'; // Rich warm deep-brown skin tone!

  if (!opts.seated && opts.shadow !== false) drawGroundShadow(ctx, x, y, scale, 0.94);
  ctx.save();
  if (opts.dim) ctx.globalAlpha = Math.max(0.88, 1 - opts.dim * 0.12);
  begin(ctx, x, y, scale, opts.flipX, (opts.bobOffset ?? 0) + walkBob, tilt);

  if (opts.seated) {
    if (opts.seatStyle === 'bed') drawBedSeatShadow(ctx);
    else drawChairBack(ctx, 'cafeteria');
  }

  // Lush sculpted natural curly twin puffs & coils with gold cuffs!
  [
    [122, 108, 36],
    [278, 108, 36],
    [116, 134, 24],
    [284, 134, 24],
    [136, 178, 26],
    [264, 178, 26],
    [200, 98, 42],
    [164, 108, 34],
    [236, 108, 34],
  ].forEach(([cx, cy, r]) => E(ctx, cx, cy, r, r, '#1a1114', true));
  // Subtle warm espresso coil texture highlights
  ctx.save();
  ctx.strokeStyle = 'rgba(130, 88, 70, 0.42)';
  ctx.lineWidth = 2.6;
  P(ctx, 'M110 100q12-14 26-4M264 96q14-10 26 4M186 78q16-12 32 0', null);
  ctx.restore();
  // Gold hair cuffs near twin puffs
  E(ctx, 144, 126, 8, 5.5, '#f2c14e', true);
  E(ctx, 256, 126, 8, 5.5, '#f2c14e', true);

  const fit = o.janelleOutfit;
  const pantsColor = fit === 'janelle-boba' ? '#f7d6c4' : fit === 'janelle-rink' ? '#363b52' : fit === 'janelle-stage' ? '#2c4242' : '#40536e';
  const shoeColor = fit === 'janelle-rink' ? '#e8c4f8' : fit === 'janelle-stage' ? '#95e0d4' : '#f7ede2';

  if (opts.seated) drawSeatedLegs(ctx, pantsColor, shoeColor, false);
  else legs(ctx, pantsColor, shoeColor, false, walkPhase, walkAmp);

  P(ctx, 'M188 240h24v35h-24z', SKIN_J);

  let sleeveL = '#d49a2a';
  let sleeveR = '#7f2f46';
  if (fit === 'janelle-boba') {
    // Cute pastel cream ribbed cardigan over peach crop tee + warm denim skirt!
    P(ctx, TORSO, '#ffd4c0');
    P(ctx, 'M156 268h28v128h-28zM216 268h28v128h-28z', '#fff4e6');
    P(ctx, 'M156 402h90l18 76H138z', '#5d7b9e');
    [332, 362].forEach((by) => {
      E(ctx, 174, by, 3.4, 3.4, '#e6b898', true);
      E(ctx, 226, by, 3.4, 3.4, '#e6b898', true);
    });
    sleeveL = '#fff4e6';
    sleeveR = '#fff4e6';
  } else if (fit === 'janelle-rink') {
    // Sporty lilac & white cropped windbreaker!
    P(ctx, TORSO, '#ffffff');
    P(ctx, 'M156 268h88v110h-88z', '#b99ce8');
    P(ctx, 'M156 324h88v24h-88z', '#ffffff');
    P(ctx, 'M200 270v108', null);
    sleeveL = '#b99ce8';
    sleeveR = '#b99ce8';
  } else if (fit === 'janelle-stage') {
    // Fresh mint-teal & cream athletic dance jacket!
    P(ctx, TORSO, '#fff7ed');
    P(ctx, 'M156 268h28v128h-28zM216 268h28v128h-28z', '#55a69b');
    P(ctx, 'M158 320h24v8h-24zM218 320h24v8h-24z', '#ffe299');
    sleeveL = '#55a69b';
    sleeveR = '#55a69b';
  } else {
    // 'janelle-thrift' — BRAND-NEW iconic mustard-gold & burgundy vintage corduroy thrift jacket!
    // Debuted ONLY in the cafeteria scene where Paige & Kendra mock it!
    P(ctx, TORSO, '#fff0b3');
    P(ctx, 'M154 268h30v134h-30z', '#d49a2a');
    P(ctx, 'M216 268h30v134h-30z', '#7f2f46');
    // Oversized vintage tan corduroy collar
    P(ctx, 'M160 268l24 24-12 10-18-24zM240 268l-24 24 12 10 18-24z', '#b87644');
    // Retro stitched patchwork pockets + cute yellow sun, heart & star enamel pins!
    P(ctx, 'M160 340h20v20h-20z', '#7f2f46');
    P(ctx, 'M220 338h20v22h-20z', '#d49a2a');
    E(ctx, 170, 312, 6.2, 6.2, '#ffe57f', true);
    E(ctx, 229, 312, 5.6, 5.6, '#ff8cb4', true);
    P(ctx, 'M230 370l3 6h7l-5 4 2 6-7-4-7 4 2-6-5-4h7z', '#fff3a8');
    // Cool vintage stripes on cuffs
    P(ctx, 'M156 392h88v10h-88z', '#3b242c');
  }

  const aa = getArmTargets(o.pose, o.gesture, t, opts.behavior);
  if (!aa.drawInFrontOfFace) {
    drawArticulatedArm(ctx, 166, 286, aa.lx, aa.ly, -1, sleeveL, true, aa.lHand, aa.lAngle ?? 0, 'none', 0);
    drawArticulatedArm(ctx, 234, 286, aa.rx, aa.ry, 1, sleeveR, true, aa.rHand, aa.rAngle ?? 0, o.prop, aa.propAngle ?? 0, (aa as { biteLevel?: number }).biteLevel ?? 0);
  }

  P(ctx, HEAD, SKIN_J);
  face(ctx, o, '#3d251b', true);
  P(ctx, 'M128 176C122 106 162 84 200 86s78 20 72 90q-18-30-32-38q-16 14-40 12q-24 2-42-12q-14 10-30 38z', '#1a1114');
  shine(ctx, 'M162 102q18-10 38-10');
  // Delicate gold star hoops
  ctx.save();
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth *= 1.85;
  P(ctx, 'M134 212a10 10 0 1 0 1 0M266 212a10 10 0 1 0 1 0');
  ctx.restore();

  if (aa.drawInFrontOfFace) {
    drawArticulatedArm(ctx, 166, 286, aa.lx, aa.ly, -1, sleeveL, true, aa.lHand, aa.lAngle ?? 0, 'none', 0);
    drawArticulatedArm(ctx, 234, 286, aa.rx, aa.ry, 1, sleeveR, true, aa.rHand, aa.rAngle ?? 0, o.prop, aa.propAngle ?? 0, (aa as { biteLevel?: number }).biteLevel ?? 0);
  }

  drawCharExtras(ctx, opts, t);
  ctx.restore();
  ctx.restore();
}

// ── MARCUS (Redesigned straight from reference: jet-black messy wavy curtain hair w/ silver-blue sheen,
//    sharp sculpted jawline, straight dark brows, cool almond eyes, glossy lips, silver hoop & wired earbud, matte black hoodie!) ──
export function drawMarcus(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, opts: CharDrawOpts = {}) {
  const o = {
    expr: opts.expr ?? 'confident',
    marcusOutfit: opts.marcusOutfit ?? 'marcus-courtyard',
    mouthOpen: opts.mouthOpen ?? 0,
    blink: opts.blink ?? 0,
    gesture: opts.gesture ?? 0,
    prop: opts.prop ?? 'none',
    pose: opts.pose ?? 'idle',
    time: opts.time ?? 0,
    lookX: opts.lookX ?? 0,
    lookY: opts.lookY ?? 0,
  };
  const t = o.time;
  const isWalk = !opts.seated && o.pose === 'walk';
  const walkPhase = t * 5.8;
  const walkAmp = isWalk ? 1.0 : 0;
  const walkBob = walkAmp ? -Math.abs(Math.sin(walkPhase)) * 6 : 0;
  const tilt = isWalk ? Math.sin(walkPhase) * 0.018 : (opts.headTilt ?? 0);
  const SKIN_M = '#f2cbb6'; // Luminous warm peach manhwa skin from reference
  const HAIR_BLK = '#0f1219';
  const HAIR_MID = '#202636';
  const HOODIE_BLK = '#161922';
  const HOODIE_HI = '#363d4f';
  const PANTS_BLK = '#1e222e';

  if (!opts.seated && opts.shadow !== false) drawGroundShadow(ctx, x, y, scale * 1.05, 1.0);
  ctx.save();
  if (opts.dim) ctx.globalAlpha = Math.max(0.88, 1 - opts.dim * 0.12);
  begin(ctx, x, y, scale * 1.04, opts.flipX, (opts.bobOffset ?? 0) + walkBob, tilt);

  if (opts.seated) {
    if (opts.seatStyle === 'bed') drawBedSeatShadow(ctx);
    else drawChairBack(ctx, 'cafeteria');
  }

  if (opts.seated) drawSeatedLegs(ctx, PANTS_BLK, '#f4f6fa', false);
  else legs(ctx, PANTS_BLK, '#f4f6fa', false, walkPhase, walkAmp);

  // Clean black sneaker accent stripe
  if (!opts.seated) {
    ctx.fillStyle = HOODIE_BLK;
    ctx.fillRect(156, 650, 30, 6);
    ctx.fillRect(216, 650, 30, 6);
  }

  // Sculpted tall athletic neck + soft collarbone shadow under chin
  P(ctx, 'M180 236h40v42h-40z', SKIN_M);
  P(ctx, 'M183 236q17 18 34 0l-6 12q-11 8-22 0z', 'rgba(72,44,44,0.28)', false);

  // Structured matte-black streetwear pullover hoodie (broad sharp shoulders!)
  P(ctx, 'M140 264Q154 252 178 258h44q24-6 38 6l-10 144h-100z', HOODIE_BLK);
  // Crisp slate shoulder & sleeve crease highlights (gives luxury anime fabric depth)
  ctx.save();
  ctx.strokeStyle = HOODIE_HI;
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  P(ctx, 'M144 272q18-10 34-8M256 272q-18-10-34-8M156 320l6 68M244 320l-6 68', null);
  ctx.restore();
  // Plush structured hood collar wrapping neck
  P(ctx, 'M162 260q16-14 38-8q22-6 38 8q-14 34-38 38q-24-4-38-38z', '#1d212d');
  P(ctx, 'M172 262q28 28 56 0', null);
  // Sleek black hoodie drawstrings with silver metal aglets
  ctx.save();
  ctx.strokeStyle = '#3b4254';
  ctx.lineWidth = 3.2;
  P(ctx, 'M190 282v48M210 282v46', null);
  ctx.fillStyle = '#d4dce8';
  ctx.fillRect(188, 329, 4, 8);
  ctx.fillRect(208, 327, 4, 8);
  ctx.restore();
  // Minimalist crisp white sporty chest check-wing emblem (original nod to streetwear vibe!)
  ctx.save();
  ctx.fillStyle = '#f2f5fa';
  ctx.beginPath();
  ctx.moveTo(217, 328);
  ctx.quadraticCurveTo(222, 336, 236, 325);
  ctx.quadraticCurveTo(224, 330, 217, 328);
  ctx.fill();
  ctx.restore();
  // Front kangaroo pocket contour & ribbed waist hem
  ctx.save();
  ctx.strokeStyle = '#2d3342';
  ctx.lineWidth = 2.6;
  P(ctx, 'M168 358h64l8 36h-80z', null);
  ctx.restore();
  P(ctx, 'M152 396h96v14h-96z', '#101219');

  const aa = getArmTargets(o.pose, o.gesture, t, opts.behavior);
  if (!aa.drawInFrontOfFace) {
    drawArticulatedArm(ctx, 148, 282, aa.lx, aa.ly, -1, HOODIE_BLK, true, aa.lHand, aa.lAngle ?? 0);
    drawArticulatedArm(ctx, 252, 282, aa.rx, aa.ry, 1, HOODIE_BLK, true, aa.rHand, aa.rAngle ?? 0, o.prop, aa.propAngle ?? 0);
  }

  // Ears (with small silver hoop & stud earring on right ear + wired earphone stem on left!)
  E(ctx, 134, 188, 9, 15, SKIN_M, true);
  E(ctx, 266, 188, 9, 15, SKIN_M, true);
  // Wired white-silver earbud dangling down left ear (exact reference swagger!)
  ctx.save();
  ctx.strokeStyle = '#c8d2e2';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(128, 182, 6, 13, 3);
  ctx.fillStyle = '#1d222e';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(131, 195);
  ctx.lineTo(131, 228);
  ctx.stroke();
  E(ctx, 131, 228, 2.2, 3.2, '#e2e8f0', false);
  ctx.restore();
  // Small silver hoop earring + stud on right ear
  ctx.save();
  ctx.strokeStyle = '#dce5f2';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(270, 204, 6.2, 0.2, Math.PI * 1.85);
  ctx.stroke();
  E(ctx, 272, 194, 1.8, 1.8, '#e8effa', false);
  ctx.restore();

  // Clean matching show-style head & expressive face (lashes=false so he looks unmistakably handsome & cohesive with the cast!)
  P(ctx, HEAD, SKIN_M);
  face(ctx, o, '#1d2230', false);
  // Subtle sleek thicker boyish brow accents right above the shared eyes for extra handsome charm
  ctx.save();
  ctx.strokeStyle = HAIR_BLK;
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  const browShiftX = (o.lookX ?? 0) * 5.2;
  const browY = o.expr === 'shock' ? -4 : o.expr === 'worried' ? -1 : 0;
  P(ctx, `M${155 + browShiftX} ${157 + browY}q12-4 24 0M${221 + browShiftX} ${157 + browY}q12-4 24 0`, null);
  ctx.restore();

  // Fluffy wavy jet-black middle-part curtain hair with wispy forehead strands & cool silver-blue sheen!
  ctx.save();
  P(
    ctx,
    'M120 172C108 112 136 60 184 54c14-12 28-8 38 4c42 4 72 48 60 112c-4 18-10 28-14 34c-2-20-2-36-8-52c-12-26-26-44-42-48c-8 14-14 32-12 52c-6-12-12-26-14-38c-14 14-26 30-32 48c-6-12-6-26-2-38c-12 16-20 34-26 52z',
    HAIR_BLK
  );
  // Soft voluminous wavy outer locks flanking temples
  P(
    ctx,
    'M124 142q-18 14-12 36q12-8 18-24zM276 142q18 14 12 36q-12-8-18-24zM136 96q-16-6-22 10q12-2 22 4zM264 96q16-6 22 10q-12-2-22 4z',
    HAIR_BLK
  );
  // Subtle deep indigo volume panels inside hair
  P(
    ctx,
    'M142 92q24-26 56-24q-16 14-28 38zM258 92q-24-26-56-24q16 14 28 38z',
    HAIR_MID,
    false
  );
  // Signature crisp wispy middle-part bangs curving delicately toward the eyes!
  ctx.strokeStyle = HAIR_BLK;
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  P(ctx, 'M198 92q-18 28-12 56M202 92q16 26 12 52M180 102q-14 22-8 44M222 102q14 22 10 46', null);
  ctx.lineWidth = 3.2;
  P(ctx, 'M195 108q-10 26-2 48M206 108q8 24 16 42M166 118q-14 20-16 40M234 118q14 20 16 40', null);
  // Cool silver-blue moonlight glossy hair sheen ribbons (straight from the reference!)
  ctx.strokeStyle = '#9db4db';
  ctx.lineWidth = 3.2;
  P(ctx, 'M152 84q16-20 34-18M216 68q20 2 34 22', null);
  ctx.strokeStyle = '#dde7fa';
  ctx.lineWidth = 2.0;
  P(ctx, 'M144 104q10-18 24-20M226 84q16 6 24 22M132 132q6-14 14-18M268 132q-6-14-14-18', null);
  ctx.restore();

  if (aa.drawInFrontOfFace) {
    drawArticulatedArm(ctx, 148, 282, aa.lx, aa.ly, -1, HOODIE_BLK, true, aa.lHand, aa.lAngle ?? 0);
    drawArticulatedArm(ctx, 252, 282, aa.rx, aa.ry, 1, HOODIE_BLK, true, aa.rHand, aa.rAngle ?? 0, o.prop, aa.propAngle ?? 0);
  }

  drawCharExtras(ctx, opts, t);
  ctx.restore();
  ctx.restore();
}

// ── JADE (Mini portrait/avatar character used in phone chat overlays) ──
export function drawJade(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, opts: CharDrawOpts = {}) {
  drawClassmate(ctx, x, y, scale, {
    shirt: '#4ea898',
    pants: '#44576b',
    hair: '#2b2433',
    skin: '#d8a684',
    iris: '#4f3a31',
    style: 'braids',
    jacket: '#fff6ee',
    necklace: true,
    expr: opts.expr ?? 'sweet',
    mouthOpen: opts.mouthOpen ?? 0,
    blink: opts.blink ?? 0,
    flipX: opts.flipX,
    lookX: opts.lookX,
    lookY: opts.lookY,
    headTilt: opts.headTilt,
  });
}

// ── MOMO'S OLDER SISTER (Wise stylish college sister in burgundy & cream knit cardigan!) ──
export function drawSister(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, opts: CharDrawOpts = {}) {
  const o = {
    expr: opts.expr ?? 'confident',
    mouthOpen: opts.mouthOpen ?? 0,
    blink: opts.blink ?? 0,
    gesture: opts.gesture ?? 0,
    prop: opts.prop ?? 'none',
    pose: opts.pose ?? 'idle',
    time: opts.time ?? 0,
    lookX: opts.lookX ?? 0,
    lookY: opts.lookY ?? 0,
  };
  const t = o.time;
  const isWalk = !opts.seated && o.pose === 'walk';
  const walkPhase = t * 6.0;
  const walkAmp = isWalk ? 1.0 : 0;
  const walkBob = walkAmp ? -Math.abs(Math.sin(walkPhase)) * 7 : 0;
  const tilt = isWalk ? Math.sin(walkPhase) * 0.02 : (opts.headTilt ?? 0);

  if (!opts.seated && opts.shadow !== false) drawGroundShadow(ctx, x, y, scale, 0.96);
  ctx.save();
  if (opts.dim) ctx.globalAlpha = Math.max(0.88, 1 - opts.dim * 0.12);
  begin(ctx, x, y, scale, opts.flipX, (opts.bobOffset ?? 0) + walkBob, tilt);

  if (opts.seated) {
    if (opts.seatStyle === 'bed') drawBedSeatShadow(ctx);
    else drawChairBack(ctx, 'school');
  }

  // Long soft espresso waves clearly echoing Momo's family hair!
  P(ctx, 'M116 158C90 250 112 332 100 398q38 22 60 2h80q22 20 60-2c-12-66 10-148-16-240z', '#2c191f');
  P(ctx, 'M122 214q-8 82 10 156q14-8 10-42q-4-54 4-114zM278 214q8 82-10 156q-14-8-10-42q4-54-4-114z', '#543238', false);

  if (opts.seated) drawSeatedLegs(ctx, '#382a34', '#6b2f42', true);
  else legs(ctx, '#382a34', '#6b2f42', true, walkPhase, walkAmp);

  P(ctx, 'M188 240h24v35h-24z', SKIN);
  // Crisp warm cream collared inner top
  P(ctx, TORSO, '#fff6eb');
  P(ctx, 'M182 270l18 22 18-22', '#fffbf5');
  // Cozy oversized burgundy knit cardigan panels + gold buttons
  P(ctx, 'M154 268h30v134h-30zM216 268h30v134h-30z', '#7f2f46');
  P(ctx, 'M160 270l18 26-8 8-14-20zM240 270l-18 26 8 8 14-20z', '#682438');
  [334, 366].forEach((by) => {
    E(ctx, 174, by, 3.8, 3.8, '#f2c14e', true);
    E(ctx, 226, by, 3.8, 3.8, '#f2c14e', true);
  });
  // Delicate gold pendant necklace
  ctx.save();
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 2.4;
  P(ctx, 'M186 270q14 20 28 0', null);
  E(ctx, 200, 286, 3.5, 3.5, '#ffd972', false);
  ctx.restore();

  const aa = getArmTargets(o.pose, o.gesture, t, opts.behavior);
  if (!aa.drawInFrontOfFace) {
    drawArticulatedArm(ctx, 166, 286, aa.lx, aa.ly, -1, '#7f2f46', true, aa.lHand, aa.lAngle ?? 0);
    drawArticulatedArm(ctx, 234, 286, aa.rx, aa.ry, 1, '#7f2f46', true, aa.rHand, aa.rAngle ?? 0, o.prop, aa.propAngle ?? 0);
  }

  P(ctx, HEAD, SKIN);
  face(ctx, o, '#5a3d33', true);
  // Chic soft side-part curtain hair frame with warm glossy highlights
  P(ctx, 'M124 182C114 96 158 70 200 72s86 26 76 110q-16-28-32-52q-28 30-56 26q-26-4-42-22q-8 24-22 48', '#2c191f');
  shine(ctx, 'M158 98q22-14 48-14M224 92q14 8 22 20');
  // Small gold tortoise clip + warm gold hoop earrings
  P(ctx, 'M242 132l20-8 3 8-20 8z', '#f2c14e');
  ctx.save();
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth *= 1.85;
  P(ctx, 'M133 213a10 10 0 1 0 1 0M267 213a10 10 0 1 0 1 0');
  ctx.restore();

  if (aa.drawInFrontOfFace) {
    drawArticulatedArm(ctx, 166, 286, aa.lx, aa.ly, -1, '#7f2f46', true, aa.lHand, aa.lAngle ?? 0);
    drawArticulatedArm(ctx, 234, 286, aa.rx, aa.ry, 1, '#7f2f46', true, aa.rHand, aa.rAngle ?? 0, o.prop, aa.propAngle ?? 0);
  }

  drawCharExtras(ctx, opts, t);
  ctx.restore();
  ctx.restore();
}

export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  id: SpeakerId,
  x: number,
  y: number,
  scale: number,
  opts: CharDrawOpts = {}
) {
  if (id === 'momo') drawMomo(ctx, x, y, scale, opts);
  else if (id === 'tori') drawTori(ctx, x, y, scale, opts);
  else if (id === 'becca') drawBecca(ctx, x, y, scale, opts);
  else if (id === 'claire') drawClaire(ctx, x, y, scale, opts);
  else if (id === 'jade') drawJade(ctx, x, y, scale, opts);
  else if (id === 'kendra') drawKendra(ctx, x, y, scale, opts);
  else if (id === 'paige') drawPaige(ctx, x, y, scale, opts);
  else if (id === 'janelle') drawJanelle(ctx, x, y, scale, opts);
  else if (id === 'sister') drawSister(ctx, x, y, scale, opts);
  else if (id === 'marcus') drawMarcus(ctx, x, y, scale, opts);
  else drawMom(ctx, x, y, scale, opts);
}

export interface ClassmateSpec {
  shirt: string;
  pants?: string;
  shoe?: string;
  hair: string;
  skin: string;
  iris?: string;
  bag?: string;
  style?: 'hijab' | 'braids' | 'curly' | 'bob' | 'boy-fade' | 'ponytail' | 'straight';
  glasses?: boolean;
  holding?: 'book' | 'phone' | 'cup' | 'none';
  facing?: 'front' | 'back';
  expr?: Expression;
  longSleeve?: boolean;
  flipX?: boolean;
  bustOnly?: boolean;
  walkPhase?: number;
  walkAmp?: number;
  mouthOpen?: number;
  blink?: number;
  lookX?: number;
  lookY?: number;
  bobOffset?: number;
  propLift?: number;
  headTilt?: number;
  // Stylish outfit upgrades for cool, pretty background characters!
  jacket?: string;
  skirt?: string;
  hairClip?: string;
  necklace?: boolean;
  crossbody?: string;
}

export function drawClassmate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  spec: ClassmateSpec
) {
  const style = spec.style ?? 'bob';
  const pants = spec.pants ?? '#556982';
  const shoe = spec.shoe ?? '#F7F5F2';
  const iris = spec.iris ?? '#5B463C';
  const expr = spec.expr ?? 'sweet';
  const longSleeve = spec.longSleeve ?? true;
  const isGirl = style !== 'boy-fade';

  if (!spec.bustOnly) {
    drawGroundShadow(ctx, x, y, scale, 0.94);
  }

  ctx.save();
  const wTilt = (spec.walkAmp ?? 0) > 0.02 ? Math.sin(spec.walkPhase ?? 0) * 0.024 : (spec.headTilt ?? 0);
  begin(ctx, x, y, scale, spec.flipX ?? false, spec.bobOffset ?? 0, wTilt);

  // Backpack peeking behind torso when facing front
  if (spec.bag && spec.facing !== 'back') {
    ctx.fillStyle = spec.bag;
    ctx.beginPath();
    ctx.roundRect(142, 274, 116, 134, 24);
    ctx.fill();
    ctx.stroke();
  }

  // Back hair layer matching Momo/Tori/Mom volume & rounded curves
  if (style === 'bob') {
    P(ctx, 'M130 164C108 242 126 278 118 312q30 16 44 0h76q14 16 44 0c-8-34 10-70-12-148z', spec.hair);
  } else if (style === 'straight') {
    P(ctx, 'M126 160C98 250 112 316 110 388q40 16 54 0h72q14 16 54 0c-2-72 12-138-16-228z', spec.hair);
  } else if (style === 'curly') {
    [
      [136, 152, 42],
      [264, 152, 42],
      [124, 206, 40],
      [276, 206, 40],
      [142, 250, 36],
      [258, 250, 36],
      [200, 108, 46],
      [158, 116, 36],
      [242, 116, 36],
    ].forEach(([cx, cy, r]) => E(ctx, cx, cy, r, r, spec.hair, true));
  } else if (style === 'braids') {
    P(ctx, 'M132 152C122 100 158 84 200 84s78 16 68 68z', spec.hair);
    [122, 144, 256, 278].forEach((bx) => {
      ctx.fillStyle = spec.hair;
      ctx.beginPath();
      ctx.roundRect(bx - 12, 152, 24, 206, 12);
      ctx.fill();
      ctx.stroke();
      // Cute subtle braid segments + gold bead cuff
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 2;
      for (let sy = 178; sy < 330; sy += 26) {
        ctx.beginPath();
        ctx.moveTo(bx - 9, sy);
        ctx.lineTo(bx + 9, sy + 8);
        ctx.stroke();
      }
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(2.3, 3.0 / (scale * K));
      E(ctx, bx, 344, 9, 6, '#f2c14e', true);
    });
  } else if (style === 'ponytail') {
    P(ctx, 'M246 112q48-16 62 32q12 46-2 98q-16-24-22-56q-12-30-38-38z', spec.hair);
    E(ctx, 252, 124, 12, 10, '#f7bfd4', true);
  } else if (style === 'hijab') {
    P(
      ctx,
      'M200 78C124 78 112 148 118 228q-8 54 14 78q44 18 68 18t68-18q22-24 14-78C288 148 276 78 200 78z',
      spec.hair
    );
  }

  // Exact same articulated legs & shoes (NOW WITH REAL WALK STRIDE FOR CROWD!)
  const wp = spec.walkPhase ?? 0;
  const wa = spec.walkAmp ?? 0;
  if (!spec.bustOnly) legs(ctx, pants, shoe, false, wp, wa);

  // Exact same neck + TORSO + stylish cool layered details!
  P(ctx, 'M188 240h24v35h-24z', spec.skin);
  P(ctx, TORSO, spec.shirt);
  if (spec.skirt) {
    P(ctx, 'M156 402h90l18 74H138z', spec.skirt);
    [168, 188, 208, 228].forEach((px) => P(ctx, `M${px} 404l${(px - 200) * 0.14} 72`, null));
  }
  if (spec.jacket) {
    // Chic open cropped cardigan/jacket layer over inner tee
    P(ctx, 'M158 270h26v126h-26zM216 270h26v126h-26z', spec.jacket);
    [328, 358].forEach((by) => {
      E(ctx, 174, by, 3.2, 3.2, 'rgba(255,255,255,0.85)', true);
      E(ctx, 226, by, 3.2, 3.2, 'rgba(255,255,255,0.85)', true);
    });
  } else {
    // Subtle crisp collar trim & ribbed hem matching Momo/Tori wardrobe polish
    P(ctx, 'M180 270q20 18 40 0', 'rgba(255,255,255,0.72)');
    P(ctx, 'M161 394h80v14h-80z', 'rgba(255,255,255,0.22)');
  }
  if (spec.crossbody) {
    ctx.save();
    ctx.strokeStyle = spec.crossbody;
    ctx.lineWidth = 5.5;
    P(ctx, 'M228 276L160 426', null);
    ctx.restore();
    P(ctx, 'M138 416h34q5 0 5 5v20q0 9-9 9h-20q-9 0-9-9v-20q0-5 5-5z', spec.crossbody);
  }
  if (spec.necklace) {
    ctx.save();
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 2.1;
    P(ctx, 'M187 270q13 18 26 0', null);
    E(ctx, 200, 280, 2.8, 2.8, '#ffd972', false);
    ctx.restore();
  }

  // Optional draped hijab front shawl
  if (style === 'hijab' && spec.facing !== 'back') {
    P(ctx, 'M130 228q18 52 70 60q52-8 70-60q6 42-6 78q-34 22-64 22t-64-22q-12-36-6-78z', spec.hair);
  }

  // Arms using exact same curved arm tubes & rounded hands (Ava-style gentle swing when walking!)
  const sw = wa > 0.02 ? Math.sin(wp) * 18 * wa : 0;
  const lProp = spec.holding === 'book' ? 'notebook' : spec.holding === 'phone' ? 'phone' : 'none';
  if (spec.facing === 'back') {
    drawArticulatedArm(ctx, 166, 286, 140 - sw, 404 - Math.abs(sw) * 0.35, -1, spec.shirt, longSleeve, 'relaxed', 0);
    drawArticulatedArm(ctx, 234, 286, 260 + sw, 404 - Math.abs(sw) * 0.35, 1, spec.shirt, longSleeve, 'relaxed', 0);
    if (spec.bag) {
      ctx.fillStyle = spec.bag;
      ctx.beginPath();
      ctx.roundRect(148, 278, 104, 132, 22);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.26)';
      ctx.beginPath();
      ctx.roundRect(166, 336, 68, 48, 12);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    const lift = (spec.propLift ?? 0) * 58;
    const aa =
      spec.holding === 'book'
        ? { lx: 146 - sw * 0.6, ly: 392, rx: 222, ry: 356 - lift * 0.35, lHand: 'relaxed' as HandStyle, rHand: 'hold' as HandStyle }
        : spec.holding === 'phone'
          ? { lx: 144 - sw * 0.6, ly: 398, rx: 236, ry: 344 - lift * 0.25, lHand: 'relaxed' as HandStyle, rHand: 'hold' as HandStyle }
          : spec.holding === 'cup'
            ? { lx: 144 - sw * 0.6, ly: 398, rx: 234 - lift * 0.3, ry: 346 - lift, lHand: 'relaxed' as HandStyle, rHand: 'hold' as HandStyle }
            : { lx: 142 - sw, ly: 400 - Math.abs(sw) * 0.35, rx: 258 + sw, ry: 400 - Math.abs(sw) * 0.35, lHand: 'relaxed' as HandStyle, rHand: 'relaxed' as HandStyle };
    drawArticulatedArm(ctx, 166, 286, aa.lx, aa.ly, -1, spec.jacket ?? spec.shirt, longSleeve, aa.lHand, 0);
    drawArticulatedArm(
      ctx,
      234,
      286,
      aa.rx,
      aa.ry,
      1,
      spec.jacket ?? spec.shirt,
      longSleeve,
      aa.rHand,
      0,
      spec.holding === 'cup' ? 'boba-cup' : lProp
    );
  }

  // Exact same HEAD geometry!
  if (spec.facing === 'back') {
    P(ctx, HEAD, spec.hair);
    shine(ctx, 'M158 116q20-16 48-16');
  } else {
    P(ctx, HEAD, spec.skin);
    // EXACT same face() renderer (iris, catchlights, lashes, blush, brows, nose, mouth, LIVE talk/blink/gaze)!
    face(
      ctx,
      {
        expr,
        mouthOpen: spec.mouthOpen ?? 0,
        blink: spec.blink ?? 0,
        lookX: spec.lookX ?? 0,
        lookY: spec.lookY ?? 0,
      },
      iris,
      isGirl
    );

    if (spec.glasses) {
      ctx.save();
      ctx.strokeStyle = '#3B2832';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.roundRect(146, 166, 48, 38, 12);
      ctx.roundRect(206, 166, 48, 38, 12);
      ctx.moveTo(194, 184);
      ctx.lineTo(206, 184);
      ctx.stroke();
      ctx.restore();
    }

    // Front bangs & hair shine in the exact same vector aesthetic!
    if (style === 'hijab') {
      P(
        ctx,
        'M126 178C118 100 156 80 200 80s82 20 74 98q-12-46-48-64q-26 12-48 0q-36 18-52 64z',
        spec.hair
      );
      shine(ctx, 'M158 104q22-14 48-14');
    } else if (style === 'boy-fade') {
      P(
        ctx,
        'M129 170C122 92 162 72 200 72s78 20 71 98q-12-32-24-40q-20 18-46 14q-24 10-48-10q-14 14-24 36z',
        spec.hair
      );
      shine(ctx, 'M160 100q22-14 48-14');
    } else if (style === 'curly') {
      P(
        ctx,
        'M128 176C122 106 162 84 200 86s78 20 72 90q-18-30-32-38q-16 14-40 12q-24 2-42-12q-14 10-30 38z',
        spec.hair
      );
      shine(ctx, 'M160 102q18-12 42-12');
    } else if (style === 'braids') {
      P(
        ctx,
        'M128 174C120 102 158 84 200 84s80 18 72 90q-14-30-32-44q-22 18-40 10q-20 8-40-10q-18 14-32 44z',
        spec.hair
      );
      // Clean center part line
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(200, 86);
      ctx.lineTo(200, 128);
      ctx.stroke();
      ctx.restore();
      shine(ctx, 'M158 106q18-12 36-12');
    } else {
      // bob, straight, ponytail
      P(
        ctx,
        'M128 180C116 98 160 72 200 74s84 24 72 106q-16-24-22-52q-18 22-42 22q6-18 4-34q-26 42-66 48q2-12 0-20q-10 14-18 36z',
        spec.hair
      );
      shine(ctx, 'M156 104q20-16 48-18M222 90q16 6 26 18');
    }
    if (spec.hairClip) {
      P(ctx, 'M138 136l20-9 3 8-20 9z', spec.hairClip);
    }
    if (isGirl && style !== 'hijab') {
      E(ctx, 134, 213, 3.8, 3.8, '#f2c14e', false);
      E(ctx, 266, 213, 3.8, 3.8, '#f2c14e', false);
    }
  }

  ctx.restore();
  ctx.restore();
}

export const SPEAKER_META: Record<
  SpeakerId,
  { name: string; color: string; pillBg: string; border: string; hiBg: string }
> = {
  momo: {
    name: 'Momo',
    color: '#D85A8B',
    pillBg: 'rgba(255, 255, 255, 0.96)',
    border: '#F09BB9',
    hiBg: '#FFE2EC',
  },
  tori: {
    name: 'Tori',
    color: '#2B56C6',
    pillBg: 'rgba(255, 255, 255, 0.96)',
    border: '#7FA5EC',
    hiBg: '#DFEAFE',
  },
  mom: {
    name: 'Mom',
    color: '#5C8258',
    pillBg: 'rgba(255, 255, 255, 0.96)',
    border: '#9DBB98',
    hiBg: '#E1F2DE',
  },
  becca: {
    name: 'Becca',
    color: '#8E53B8',
    pillBg: 'rgba(255, 255, 255, 0.96)',
    border: '#C79EE6',
    hiBg: '#F1E5FC',
  },
  claire: {
    name: 'Claire',
    color: '#C78A28',
    pillBg: 'rgba(255, 255, 255, 0.96)',
    border: '#F0CA78',
    hiBg: '#FFF4D6',
  },
  jade: {
    name: 'Jade',
    color: '#2F8C7E',
    pillBg: 'rgba(255, 255, 255, 0.96)',
    border: '#8AD4C8',
    hiBg: '#DEF6F2',
  },
  kendra: {
    name: 'Kendra',
    color: '#D63868',
    pillBg: 'rgba(255, 255, 255, 0.96)',
    border: '#F08AAE',
    hiBg: '#FFE0EC',
  },
  paige: {
    name: 'Paige',
    color: '#8C3B58',
    pillBg: 'rgba(255, 255, 255, 0.96)',
    border: '#CC89A0',
    hiBg: '#F9E4EC',
  },
  janelle: {
    name: 'Janelle',
    color: '#4F7A5D',
    pillBg: 'rgba(255, 255, 255, 0.96)',
    border: '#98C4A6',
    hiBg: '#E4F4E9',
  },
  sister: {
    name: 'Sister',
    color: '#8E354A',
    pillBg: 'rgba(255, 255, 255, 0.96)',
    border: '#D48A9A',
    hiBg: '#F9E3E8',
  },
  marcus: {
    name: 'Marcus',
    color: '#264D42',
    pillBg: 'rgba(255, 255, 255, 0.96)',
    border: '#79B4A4',
    hiBg: '#DEF2EC',
  },
};
