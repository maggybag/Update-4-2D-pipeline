import { drawClassmate } from './characters';
import { BackgroundId, ForegroundId } from './types';

const INK = '#4B2435';

function rr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill?: string | CanvasGradient,
  stroke = true,
  lw = 2.6
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function drawSunbeam(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
  x4: number,
  y4: number,
  col = '255, 244, 198',
  alpha = 0.28
) {
  const g = ctx.createLinearGradient(x1, y1, (x3 + x4) * 0.5, (y3 + y4) * 0.5);
  g.addColorStop(0, `rgba(${col}, ${alpha})`);
  g.addColorStop(0.6, `rgba(${col}, ${alpha * 0.42})`);
  g.addColorStop(1, `rgba(${col}, 0)`);
  ctx.save();
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.lineTo(x4, y4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPerspectiveFloor(
  ctx: CanvasRenderingContext2D,
  yTop: number,
  c1: string,
  c2: string,
  vpX = 640,
  cols = 10,
  rows = 6,
  spread = 1.0
) {
  ctx.save();
  const base = ctx.createLinearGradient(0, yTop, 0, 720);
  base.addColorStop(0, c1);
  base.addColorStop(1, c2);
  ctx.fillStyle = base;
  ctx.fillRect(0, yTop, 1280, 720 - yTop);

  // Perspective tile lines converging naturally toward vanishing point
  ctx.strokeStyle = 'rgba(75, 42, 52, 0.14)';
  ctx.lineWidth = 2;
  for (let i = -cols; i <= cols; i++) {
    const topX = vpX + i * (120 / cols) * spread * 1.4;
    const botX = vpX + i * (1280 / cols) * spread;
    ctx.beginPath();
    ctx.moveTo(topX, yTop);
    ctx.lineTo(botX, 720);
    ctx.stroke();
  }
  for (let r = 0; r <= rows; r++) {
    const t = Math.pow(r / rows, 1.45);
    const ry = yTop + t * (720 - yTop);
    ctx.beginPath();
    ctx.moveTo(0, ry);
    ctx.lineTo(1280, ry);
    ctx.stroke();
  }
  // Subtle baseboard trim
  ctx.strokeStyle = 'rgba(75, 36, 53, 0.25)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, yTop);
  ctx.lineTo(1280, yTop);
  ctx.stroke();
  ctx.restore();
}

function drawPerspectiveCheckerFloor(
  ctx: CanvasRenderingContext2D,
  yTop: number,
  c1: string,
  c2: string,
  vpX = 640,
  cols = 8,
  rows = 6
) {
  ctx.save();
  ctx.fillStyle = c1;
  ctx.fillRect(0, yTop, 1280, 720 - yTop);
  for (let r = 0; r < rows; r++) {
    const t0 = Math.pow(r / rows, 1.42);
    const t1 = Math.pow((r + 1) / rows, 1.42);
    const y0 = yTop + t0 * (720 - yTop);
    const y1 = yTop + t1 * (720 - yTop);
    const w0 = 320 + t0 * 960;
    const w1 = 320 + t1 * 960;
    for (let c = -cols; c < cols; c++) {
      if ((r + c) % 2 === 0) continue;
      const x0L = vpX + (c / cols) * w0;
      const x0R = vpX + ((c + 1) / cols) * w0;
      const x1L = vpX + (c / cols) * w1;
      const x1R = vpX + ((c + 1) / cols) * w1;
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.moveTo(x0L, y0);
      ctx.lineTo(x0R, y0);
      ctx.lineTo(x1R, y1);
      ctx.lineTo(x1L, y1);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(75, 36, 53, 0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, yTop);
  ctx.lineTo(1280, yTop);
  ctx.stroke();
  ctx.restore();
}

function drawHangingPlant(ctx: CanvasRenderingContext2D, x: number, y: number, w = 78) {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x, y);
  ctx.stroke();
  rr(ctx, x - w * 0.42, y, w * 0.84, w * 0.56, 12, '#DF9278', true, 2.5);
  rr(ctx, x - w * 0.48, y - 4, w * 0.96, 12, 6, '#C87960', true, 2.2);
  const leaf = (lx: number, ly: number, a: number, s = 1, col = '#6CA86A') => {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(a);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14 * s, 9 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.0;
    ctx.stroke();
    ctx.restore();
  };
  for (let i = 0; i < 6; i++) {
    leaf(x - 28 + i * 11, y - 4 + (i % 2) * 8, (i - 2.5) * 0.25, 1.05, i % 2 ? '#7EBC7B' : '#5F9A5D');
  }
  [
    [x - 22, y + 36, -0.3],
    [x - 18, y + 62, 0.2],
    [x + 24, y + 40, 0.4],
    [x + 28, y + 70, -0.25],
    [x + 20, y + 96, 0.35],
  ].forEach(([lx, ly, a], i) => leaf(lx, ly, a, 0.85, i % 2 ? '#7EBC7B' : '#5D9B5A'));
  ctx.restore();
}

function drawWallStars(ctx: CanvasRenderingContext2D, pts: [number, number, string, number][]) {
  pts.forEach(([sx, sy, col, r]) => {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.fillStyle = col;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = (i * Math.PI) / 5 - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.5;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });
}

function drawBookshelf(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save();
  rr(ctx, x, y, w, h, 10, '#D7CCF0', true, 3);
  rr(ctx, x + 12, y + 12, w - 24, h - 24, 6, '#C8B8E3', true, 2);
  const sh = (h - 24) / 3;
  for (let i = 1; i < 3; i++) {
    rr(ctx, x + 4, y + 12 + i * sh - 6, w - 8, 12, 4, '#F5BDD2', true, 2.2);
  }
  const bookCols = ['#5F8B96', '#4E6B8A', '#886E9E', '#E88AA8', '#FDE49B', '#9DBB98', '#F7B787'];
  let bx = x + 20;
  bookCols.forEach((c, i) => {
    const bw = 18 + (i % 2) * 5;
    const bh = 64 + (i % 3) * 12;
    if (bx + bw < x + w - 18) {
      rr(ctx, bx, y + 12 + sh - 6 - bh, bw, bh, 4, c, true, 2);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(bx + 3, y + 12 + sh - 6 - bh + 12, bw - 6, 5);
      bx += bw + 4;
    }
  });
  const r2y = y + 12 + sh * 2 - 6;
  rr(ctx, x + 24, r2y - 52, 62, 46, 10, '#F7B2C9', true, 2.2);
  ctx.fillStyle = '#FFF';
  ctx.beginPath();
  ctx.arc(x + 55, r2y - 29, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#557A95';
  ctx.beginPath();
  ctx.arc(x + 55, r2y - 29, 7, 0, Math.PI * 2);
  ctx.fill();
  rr(ctx, x + 108, r2y - 58, 44, 52, 12, '#FFF3DE', true, 2.2);
  rr(ctx, x + 112, r2y - 68, 36, 12, 5, '#76B5DC', true, 2);
  ctx.fillStyle = '#92DFCC';
  ctx.beginPath();
  ctx.arc(x + 182, r2y - 28, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  const r3y = y + h - 12;
  rr(ctx, x + 24, r3y - 54, 92, 52, 8, '#FFF7EA', true, 2.2);
  rr(ctx, x + 134, r3y - 44, 58, 42, 10, '#F5C4D5', true, 2.2);
  ctx.restore();
}

function drawCorkboard(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save();
  rr(ctx, x, y, w, h, 10, '#D4B093', true, 3);
  rr(ctx, x + 10, y + 10, w - 20, h - 20, 6, '#E4C4A8', false);
  rr(ctx, x + 20, y + 22, 72, 98, 4, '#9AC8EB', true, 2);
  ctx.fillStyle = '#FFF';
  ctx.font = '800 12px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GLOW', x + 56, y + 58);
  ctx.fillText('30 DAY', x + 56, y + 84);
  rr(ctx, x + 106, y + 24, 62, 68, 4, '#FFF', true, 2);
  ctx.fillStyle = '#F7CBD8';
  ctx.fillRect(x + 112, y + 30, 50, 44);
  rr(ctx, x + 180, y + 36, 60, 78, 4, '#FAD6E4', true, 2);
  ctx.fillStyle = INK;
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.fillText('$0 BET', x + 210, y + 80);
  ctx.restore();
}

function drawCityWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  mode: 'day' | 'morning' | 'sunset' = 'day'
) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  if (mode === 'morning') {
    g.addColorStop(0, '#A8DCFB');
    g.addColorStop(1, '#FFF3CC');
  } else if (mode === 'sunset') {
    g.addColorStop(0, '#CFAFEA');
    g.addColorStop(0.55, '#F8BFD4');
    g.addColorStop(1, '#FFE7B5');
  } else {
    g.addColorStop(0, '#BFE4FC');
    g.addColorStop(1, '#EEF8FF');
  }
  rr(ctx, x, y, w, h, 24, g, false);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 24);
  ctx.clip();
  // soft clouds
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.28, y + h * 0.28, 48, 17, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.36, y + h * 0.24, 28, 18, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.72, y + h * 0.34, 42, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  // distant soft skyline + sunlit green treetops
  ctx.fillStyle = mode === 'sunset' ? '#BCA5DC' : '#AFC4DF';
  for (let i = 0; i < 6; i++) {
    const bx = x + i * (w / 5.5);
    const bh = 62 + ((i * 29) % 58);
    ctx.fillRect(bx, y + h - bh, w / 5.2, bh);
  }
  ctx.fillStyle = '#92CE9A';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(x + i * (w / 6), y + h - 18, 36 + (i % 2) * 14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  rr(ctx, x, y, w, h, 24, undefined, true, 12);
  ctx.strokeStyle = '#FFFDF9';
  ctx.lineWidth = 8;
  ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
  rr(ctx, x, y, w, h, 24, undefined, true, 3.2);
  ctx.fillStyle = '#FFF';
  ctx.fillRect(x + w / 2 - 4, y + 4, 8, h - 8);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.strokeRect(x + w / 2 - 4, y + 4, 8, h - 8);
  // cute sill vase
  rr(ctx, x + w * 0.18, y + h - 40, 22, 32, 9, '#FFF8EE', true, 2);
  ctx.fillStyle = '#A889D4';
  ctx.beginPath();
  ctx.arc(x + w * 0.18 + 11, y + h - 50, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawStarburst(ctx: CanvasRenderingContext2D, c1: string, c2: string) {
  ctx.fillStyle = c1;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.save();
  ctx.translate(640, 360);
  ctx.fillStyle = c2;
  const rays = 18;
  for (let i = 0; i < rays; i++) {
    const a1 = (i / rays) * Math.PI * 2;
    const a2 = ((i + 0.48) / rays) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a1) * 900, Math.sin(a1) * 900);
    ctx.lineTo(Math.cos(a2) * 900, Math.sin(a2) * 900);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// ── Rich Diverse School Classmates WITH REAL EXPRESSIVE FACES! ──────────────
interface StudentSpec {
  x: number;
  y: number;
  s: number;
  shirt: string;
  pants?: string;
  hair: string;
  skin: string;
  bag?: string;
  style?: 'hijab' | 'braids' | 'curly' | 'bob' | 'boy-fade' | 'ponytail';
  glasses?: boolean;
  holding?: 'book' | 'phone' | 'cup' | 'none';
  facing?: 'front' | 'back';
  expr?: 'smile' | 'chat' | 'tired' | 'clock' | 'write' | 'whisper' | 'strap';
  flip?: boolean;
  lookDir?: 'left' | 'right' | 'down' | 'up';
  jacket?: string;
  skirt?: string;
  hairClip?: string;
  necklace?: boolean;
  crossbody?: string;
}

function drawBgStudents(ctx: CanvasRenderingContext2D, list: StudentSpec[], t = 0) {
  const irisPalette = ['#5C4234', '#3D6A68', '#52497A', '#6E4C36', '#46684C', '#3B4C66'];
  list.forEach((st, idx) => {
    const expr =
      st.expr === 'tired'
        ? 'tired'
        : st.expr === 'write' || st.holding === 'book' || st.holding === 'phone'
          ? 'thoughtful'
          : st.expr === 'clock' || st.expr === 'strap'
            ? 'neutral'
            : st.expr === 'whisper' || st.expr === 'chat'
              ? idx % 2 === 0
                ? 'neutral'
                : 'sweet'
              : 'neutral';
    // Natural staggered breathing & blinking for EVERY background student (zero synced loops!)
    const breathFreq = 1.45 + (idx % 5) * 0.27;
    const bobOffset = Math.sin(t * breathFreq + idx * 1.93) * 2.1;
    const period = 3.1 + (idx % 4) * 0.85;
    const phase = (t + idx * 1.61) % period;
    const blink = phase > period - 0.14 ? 1 - Math.abs(phase - (period - 0.07)) / 0.07 : 0;

    // Distinct authentic background micro-activities!
    let mouthOpen = 0;
    let propLift = 0;
    let lookX = idx % 2 === 0 ? 0.55 : -0.55;
    let lookY = 0;
    let headTilt = Math.sin(t * (1.2 + (idx % 3) * 0.35) + idx * 1.7) * 0.014;

    if (st.holding === 'cup') {
      const sipCycle = Math.sin(t * 0.88 + idx * 2.3);
      propLift = Math.max(0, (sipCycle - 0.35) / 0.65);
      lookY = propLift > 0.2 ? -0.14 : 0.05;
    } else if (st.holding === 'phone') {
      lookY = 0.48;
      headTilt = 0.042 + Math.sin(t * 2.8 + idx) * 0.014;
      propLift = Math.max(0, Math.sin(t * 2.1 + idx * 1.4) * 0.22);
    } else if (st.expr === 'write') {
      // Writing in notebook with subtle rhythmic scribble hand motion!
      lookY = 0.52;
      headTilt = 0.05 + Math.sin(t * 6.5 + idx) * 0.012;
      propLift = Math.sin(t * 8.2 + idx * 2.1) * 0.12 + 0.14;
    } else if (st.expr === 'clock') {
      // Periodically glances up toward the wall clock, then back down at desk
      const glance = Math.sin(t * 0.9 + idx * 1.6);
      lookY = glance > 0.15 ? -0.45 : 0.32;
      lookX = glance > 0.15 ? 0.55 : 0.05;
      headTilt = glance > 0.15 ? -0.055 : 0.03;
    } else if (st.expr === 'whisper') {
      // Leans gently toward neighbor whispering with muted mouth rhythm
      const lean = Math.sin(t * 1.15 + idx * 2.2) * 0.5 + 0.5;
      headTilt = (idx % 2 === 0 ? 1 : -1) * (0.045 + lean * 0.035);
      lookX = idx % 2 === 0 ? 0.9 : -0.9;
      mouthOpen = lean > 0.35 ? 0.18 + 0.28 * Math.abs(Math.sin(t * 9.1 + idx)) : 0;
    } else if (st.expr === 'strap') {
      // Adjusts backpack strap casually with subtle shoulder lift
      const adj = Math.max(0, Math.sin(t * 1.3 + idx * 2.4));
      propLift = adj * 0.35;
      headTilt = -0.02 + adj * 0.03;
      lookX = Math.sin(t * 0.8 + idx) * 0.5;
    } else if (st.holding === 'book') {
      lookY = 0.38;
      propLift = Math.max(0, Math.sin(t * 1.15 + idx * 1.7) * 0.26);
      headTilt = -0.02 + Math.sin(t * 1.3 + idx) * 0.018;
    } else if (st.expr === 'chat') {
      const chatGate = Math.sin(t * 2.0 + idx * 1.9) > -0.2 ? 1 : 0;
      mouthOpen = chatGate * (0.24 + 0.38 * Math.abs(Math.sin(t * 8.1 + idx)));
      headTilt = Math.sin(t * 3.1 + idx) * 0.03;
      lookX = idx % 2 === 0 ? 0.85 : -0.85;
    } else if (st.expr === 'tired') {
      const drowse = Math.sin(t * 1.15 + idx * 1.9);
      headTilt = drowse > 0.15 ? (drowse - 0.15) * 0.15 : -0.012;
      lookY = drowse > 0.15 ? 0.52 : 0.12;
    } else {
      lookX = Math.sin(t * 0.72 + idx * 2.1) * 0.6;
    }

    if (st.lookDir === 'left') {
      lookX = -0.82;
      lookY = Math.max(lookY, 0.25);
    } else if (st.lookDir === 'right') {
      lookX = 0.82;
      lookY = Math.max(lookY, 0.25);
    } else if (st.lookDir === 'down') {
      lookX = 0;
      lookY = 0.72;
      headTilt = 0.048 + Math.sin(t * 2.1 + idx) * 0.012;
    } else if (st.lookDir === 'up') {
      lookX = 0.35;
      lookY = -0.45;
    }

    const flipX = st.facing === 'back' ? false : st.flip !== undefined ? st.flip : idx % 2 === 1;
    drawClassmate(ctx, st.x, st.y, st.s, {
      shirt: st.shirt,
      pants: st.pants ?? '#556982',
      hair: st.hair,
      skin: st.skin,
      iris: irisPalette[idx % irisPalette.length],
      bag: st.bag,
      style: st.style ?? 'bob',
      glasses: st.glasses,
      holding: st.holding,
      facing: st.facing,
      expr,
      longSleeve: st.style !== 'boy-fade' || idx % 2 === 0,
      flipX,
      mouthOpen,
      blink,
      lookX: flipX ? -lookX : lookX,
      lookY,
      bobOffset,
      propLift,
      headTilt,
      jacket: st.jacket,
      skirt: st.skirt,
      hairClip: st.hairClip,
      necklace: st.necklace,
      crossbody: st.crossbody,
    });
  });
}

function drawBackgroundRaw(ctx: CanvasRenderingContext2D, bg: BackgroundId) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;

  switch (bg) {
    // ── 1. BEDROOM (Perspective, Sunbeams, Cozy Ruffled Bed, Fairy Lights) ───
    case 'bedroom-desk': {
      const wg = ctx.createLinearGradient(0, 0, 0, 560);
      wg.addColorStop(0, '#CFBEEF');
      wg.addColorStop(1, '#F1E3F8');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, 1280, 560);
      // Perspective side wall panels for real room depth
      ctx.fillStyle = 'rgba(130, 108, 172, 0.16)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(140, 62);
      ctx.lineTo(140, 560);
      ctx.lineTo(0, 630);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(1280, 0);
      ctx.lineTo(1140, 62);
      ctx.lineTo(1140, 560);
      ctx.lineTo(1280, 630);
      ctx.closePath();
      ctx.fill();
      // Ceiling trim
      ctx.fillStyle = '#FAF5FC';
      ctx.fillRect(0, 0, 1280, 32);

      drawPerspectiveFloor(ctx, 560, '#F7DCE6', '#EAC6D5', 640, 9, 5);
      drawWallStars(ctx, [
        [330, 118, '#B8F2E6', 14],
        [385, 168, '#FFF5C2', 11],
        [818, 122, '#FFF2C0', 13],
        [876, 174, '#D1F7EA', 15],
        [455, 86, '#FFD6E7', 10],
      ]);
      drawCityWindow(ctx, 470, 122, 340, 214, 'morning');
      // Dramatic warm morning window light slashing across bed & floor!
      drawSunbeam(ctx, 470, 126, 810, 126, 1080, 720, 360, 720, '255, 240, 186', 0.28);

      // Star pendant lamp tucked cleanly high near ceiling (never pokes behind Momo's head!)
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(640, 0);
      ctx.lineTo(640, 62);
      ctx.stroke();
      drawWallStars(ctx, [[640, 82, '#FFF7B8', 24]]);

      // Pastel rainbow rug
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(980, 632, 134, 46, 0, Math.PI, 0);
      ctx.strokeStyle = '#F7A8C4';
      ctx.lineWidth = 22;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(980, 632, 110, 36, 0, Math.PI, 0);
      ctx.strokeStyle = '#FFE58A';
      ctx.lineWidth = 18;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(980, 632, 86, 26, 0, Math.PI, 0);
      ctx.strokeStyle = '#B8E4F8';
      ctx.lineWidth = 18;
      ctx.stroke();
      ctx.restore();

      drawBookshelf(ctx, 64, 156, 224, 398);
      drawHangingPlant(ctx, 140, 96, 84);
      // Bed with contact shadow
      ctx.fillStyle = 'rgba(75, 36, 53, 0.14)';
      ctx.beginPath();
      ctx.ellipse(642, 586, 240, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      rr(ctx, 446, 366, 392, 134, 28, '#535A72', true, 3.4);
      rr(ctx, 434, 442, 416, 134, 26, '#FFF4E6', true, 3.4);
      rr(ctx, 438, 502, 408, 72, 20, '#F5B0CA', true, 3);
      ctx.fillStyle = '#D985AC';
      for (let i = 0; i < 6; i++) ctx.fillRect(468 + i * 62, 504, 18, 68);
      rr(ctx, 466, 400, 166, 62, 22, '#FFF9F4', true, 2.8);
      rr(ctx, 646, 400, 166, 62, 22, '#FFE0EC', true, 2.8);
      // Purple heart pillow
      ctx.fillStyle = '#B074D6';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(624, 436, 20, 0, Math.PI * 2);
      ctx.arc(656, 436, 20, 0, Math.PI * 2);
      ctx.moveTo(605, 442);
      ctx.lineTo(640, 480);
      ctx.lineTo(675, 442);
      ctx.fill();
      ctx.stroke();

      // Floor lamp casting warm glow
      const lg = ctx.createRadialGradient(354, 276, 10, 354, 276, 150);
      lg.addColorStop(0, 'rgba(255, 232, 156, 0.36)');
      lg.addColorStop(1, 'rgba(255, 232, 156, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(354, 276, 150, 0, Math.PI * 2);
      ctx.fill();
      rr(ctx, 344, 304, 20, 250, 8, '#D7CDF2', true, 2.4);
      ctx.fillStyle = '#F7C2D5';
      ctx.beginPath();
      ctx.moveTo(318, 224);
      ctx.lineTo(390, 224);
      ctx.lineTo(410, 314);
      ctx.lineTo(298, 314);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawCorkboard(ctx, 916, 174, 284, 168);
      rr(ctx, 922, 114, 272, 20, 8, '#F7BBD0', true, 2.6);
      rr(ctx, 948, 62, 54, 52, 10, '#A5DEC5', true, 2.2);
      rr(ctx, 1084, 54, 84, 60, 14, '#FAD2DE', true, 2.2);
      // Warm fairy string lights
      ctx.strokeStyle = '#6E4C5E';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 62);
      ctx.quadraticCurveTo(340, 140, 640, 54);
      ctx.quadraticCurveTo(960, 130, 1280, 48);
      ctx.stroke();
      const bulbs = ['#FFE78A', '#FFB5CE', '#B8F2E6', '#FFD9B3', '#D6C2FF'];
      for (let i = 0; i < 16; i++) {
        const t = i / 15;
        const bx = 40 + t * 1200;
        const by = 66 + Math.sin(t * Math.PI * 2) * 32;
        ctx.fillStyle = bulbs[i % bulbs.length];
        ctx.beginPath();
        ctx.arc(bx, by + 10, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      break;
    }

    // ── 2. BEDROOM CLOSET (Perspective Sunlit Dressing Area + Rack) ──────────
    case 'bedroom-closet': {
      const wg = ctx.createLinearGradient(0, 0, 0, 560);
      wg.addColorStop(0, '#A8C6C8');
      wg.addColorStop(1, '#CFE2E0');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, 1280, 560);
      // Side walls
      ctx.fillStyle = 'rgba(72, 108, 114, 0.14)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(140, 60);
      ctx.lineTo(140, 560);
      ctx.lineTo(0, 640);
      ctx.closePath();
      ctx.fill();
      drawPerspectiveFloor(ctx, 560, '#F5E4D6', '#E8CEBE', 640, 9, 5);
      drawCityWindow(ctx, 900, 86, 310, 294, 'morning');
      drawSunbeam(ctx, 900, 90, 1210, 90, 980, 720, 320, 720, '255, 240, 186', 0.3);
      drawHangingPlant(ctx, 860, 82, 74);
      drawCorkboard(ctx, 82, 128, 250, 152);
      // Full-length brass arched mirror left!
      rr(ctx, 110, 316, 126, 248, 63, '#E8C06B', true, 3.2);
      rr(ctx, 122, 328, 102, 224, 51, '#E6F5FA', true, 2.2);
      // Wall clock
      ctx.fillStyle = '#FFF';
      ctx.beginPath();
      ctx.arc(410, 146, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(410, 146);
      ctx.lineTo(410, 118);
      ctx.moveTo(410, 146);
      ctx.lineTo(434, 156);
      ctx.stroke();
      // Golden boutique clothing rack with coordinated Mon–Fri casual capsule!
      ctx.strokeStyle = '#D9A74B';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(310, 198);
      ctx.lineTo(840, 198);
      ctx.moveTo(336, 198);
      ctx.lineTo(336, 558);
      ctx.moveTo(814, 198);
      ctx.lineTo(814, 558);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      const hangCols = ['#F5B8C9', '#FDE18F', '#CFE5F2', '#A8CFB0', '#D4BDF2'];
      const days = ['M', 'T', 'W', 'T', 'F'];
      hangCols.forEach((col, i) => {
        const hx = 398 + i * 94;
        ctx.beginPath();
        ctx.moveTo(hx, 198);
        ctx.lineTo(hx, 232);
        ctx.stroke();
        rr(ctx, hx - 38, 232, 76, 146, 18, col, true, 2.8);
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(hx, 286, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.font = '800 15px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(days[i], hx, 292);
      });
      // Plush oval rug
      ctx.fillStyle = '#F7C9D7';
      ctx.beginPath();
      ctx.ellipse(575, 628, 320, 44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    // ── 3. FRONT DOOR (Warm Morning Entryway w/ Perspective & Light Beams!) ──
    case 'front-door': {
      const wg = ctx.createLinearGradient(0, 0, 0, 560);
      wg.addColorStop(0, '#FFF0E4');
      wg.addColorStop(1, '#F6D5CA');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, 1280, 560);
      // Perspective left staircase nook peeking in background!
      ctx.fillStyle = '#EED4C7';
      ctx.fillRect(0, 0, 260, 560);
      for (let i = 0; i < 6; i++) {
        rr(ctx, 20 + i * 24, 340 + i * 32, 160, 22, 4, '#DFB496', true, 2);
      }
      // Wainscoting panels
      ctx.fillStyle = '#F0D2C6';
      ctx.fillRect(260, 382, 1020, 178);
      for (let x = 280; x < 1260; x += 120) {
        rr(ctx, x, 400, 96, 134, 8, '#F8E3DA', true, 2);
      }
      drawPerspectiveFloor(ctx, 560, '#E8BC9F', '#D9A685', 640, 10, 6);
      // Arched brass hallway mirror + console table w/ vase
      rr(ctx, 412, 122, 178, 240, 88, '#F7CE78', true, 3.4);
      rr(ctx, 428, 138, 146, 208, 72, '#E4F3FA', true, 2.6);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.moveTo(450, 320);
      ctx.lineTo(525, 150);
      ctx.lineTo(552, 150);
      ctx.lineTo(476, 320);
      ctx.closePath();
      ctx.fill();
      rr(ctx, 376, 398, 250, 22, 8, '#D7A582', true, 2.6);
      rr(ctx, 394, 420, 16, 140, 4, '#C59270', true, 2.2);
      rr(ctx, 592, 420, 16, 140, 4, '#C59270', true, 2.2);
      // Small ceramic flower vase on console
      rr(ctx, 534, 356, 32, 42, 10, '#FFF8EE', true, 2.2);
      ctx.fillStyle = '#F28FB2';
      ctx.beginPath();
      ctx.arc(544, 344, 9, 0, Math.PI * 2);
      ctx.arc(556, 342, 10, 0, Math.PI * 2);
      ctx.fill();
      // Sage front door with sunlit glass window
      rr(ctx, 790, 92, 272, 468, 18, '#8FB588', true, 3.8);
      rr(ctx, 826, 128, 200, 152, 14, '#CBE7F7', true, 3);
      ctx.fillStyle = '#FFF7C2';
      ctx.beginPath();
      ctx.arc(926, 208, 52, 0, Math.PI * 2);
      ctx.fill();
      rr(ctx, 826, 314, 200, 198, 12, '#7EA378', true, 2.6);
      ctx.fillStyle = '#F2C14E';
      ctx.beginPath();
      ctx.arc(822, 368, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Bright diagonal morning sunlight beam pouring through the door window!
      drawSunbeam(ctx, 826, 130, 1026, 130, 720, 720, 180, 720, '255, 240, 184', 0.3);
      // Welcome mat
      ctx.fillStyle = '#CFA17C';
      ctx.beginPath();
      ctx.moveTo(760, 576);
      ctx.lineTo(1090, 576);
      ctx.lineTo(1124, 628);
      ctx.lineTo(726, 628);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF5E8';
      ctx.font = '800 18px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HELLO', 925, 608);
      // Backpack & shoes by door
      rr(ctx, 86, 178, 210, 24, 8, '#D7A582', true, 2.6);
      rr(ctx, 114, 210, 102, 122, 22, '#F4A6BE', true, 2.6);
      rr(ctx, 102, 514, 68, 28, 12, '#F598B5', true, 2.2);
      rr(ctx, 186, 514, 68, 28, 12, '#7AB0DF', true, 2.2);
      drawHangingPlant(ctx, 686, 86, 72);
      drawHangingPlant(ctx, 1152, 110, 82);
      break;
    }

    // ── 4. KITCHEN (Perspective Cafe Kitchen w/ Lights, Pans & Sunbeams!) ────
    case 'kitchen': {
      const wg = ctx.createLinearGradient(0, 0, 0, 560);
      wg.addColorStop(0, '#FFF7EA');
      wg.addColorStop(1, '#F8E6DA');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, 1280, 560);
      // Ceiling soffit & pendant lamps
      ctx.fillStyle = '#F0DFD2';
      ctx.fillRect(0, 0, 1280, 34);
      [480, 800].forEach((lx) => {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(lx, 34);
        ctx.lineTo(lx, 84);
        ctx.stroke();
        ctx.fillStyle = '#FFF0B8';
        ctx.beginPath();
        ctx.arc(lx, 96, 18, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        const lg = ctx.createRadialGradient(lx, 104, 8, lx, 140, 120);
        lg.addColorStop(0, 'rgba(255, 240, 178, 0.34)');
        lg.addColorStop(1, 'rgba(255, 240, 178, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lx, 120, 120, 0, Math.PI * 2);
        ctx.fill();
      });
      // Subway tile backsplash
      ctx.fillStyle = '#FAF2EC';
      ctx.fillRect(0, 292, 1280, 134);
      ctx.strokeStyle = 'rgba(75,36,53,0.08)';
      ctx.lineWidth = 1.8;
      for (let y = 292; y < 426; y += 26) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(1280, y);
        ctx.stroke();
        const off = (y / 26) % 2 === 0 ? 0 : 32;
        for (let x = off; x < 1280; x += 64) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + 26);
          ctx.stroke();
        }
      }
      drawPerspectiveCheckerFloor(ctx, 560, '#FFF8EE', '#F4D8E2', 640, 8, 6);
      // Retro mint fridge
      rr(ctx, 52, 84, 246, 476, 36, '#B8DFD6', true, 3.6);
      ctx.beginPath();
      ctx.moveTo(52, 268);
      ctx.lineTo(298, 268);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.stroke();
      rr(ctx, 256, 152, 16, 76, 8, '#FFF', true, 2.4);
      rr(ctx, 256, 302, 16, 116, 8, '#FFF', true, 2.4);
      drawWallStars(ctx, [
        [136, 180, '#FDE49B', 14],
        [188, 214, '#F7A8C4', 12],
      ]);
      // Bright sunlit kitchen window + sunbeam
      drawCityWindow(ctx, 568, 66, 340, 224, 'morning');
      drawSunbeam(ctx, 568, 70, 908, 70, 1140, 720, 420, 720, '255, 242, 192', 0.28);
      drawHangingPlant(ctx, 526, 76, 68);
      // Sage cabinets + utensil bar with gleaming spoons
      rr(ctx, 336, 70, 178, 178, 16, '#A5C79F', true, 3);
      rr(ctx, 956, 70, 272, 178, 16, '#A5C79F', true, 3);
      rr(ctx, 362, 286, 156, 8, 4, '#6B525A', true, 2);
      [390, 424, 458, 492].forEach((sx, i) => {
        ctx.fillStyle = i < 2 ? '#DFEEF8' : '#F4C16B';
        ctx.beginPath();
        ctx.ellipse(sx, 334, 8, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillRect(sx - 2, 294, 4, 28);
      });
      // Marble counter & lower cabinets
      rr(ctx, 326, 408, 920, 152, 14, '#B9D4B2', true, 3.2);
      rr(ctx, 314, 390, 944, 28, 10, '#FFFDF9', true, 3);
      for (let i = 0; i < 4; i++) {
        rr(ctx, 350 + i * 222, 434, 198, 44, 10, '#A5C79F', true, 2.4);
        rr(ctx, 426 + i * 222, 452, 46, 8, 4, '#F2C14E', true, 2);
      }
      // Oats jar, honey pot, strawberry bowl
      rr(ctx, 976, 320, 58, 70, 14, '#F7EBCE', true, 2.6);
      rr(ctx, 970, 306, 70, 16, 6, '#D9A077', true, 2.4);
      rr(ctx, 1054, 334, 52, 56, 18, '#F5C44B', true, 2.6);
      rr(ctx, 1050, 322, 60, 14, 6, '#FFF', true, 2.2);
      ctx.fillStyle = '#E6497E';
      ctx.beginPath();
      ctx.arc(1152, 372, 12, 0, Math.PI * 2);
      ctx.arc(1170, 368, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      rr(ctx, 1126, 372, 70, 20, 10, '#FFF', true, 2.2);
      break;
    }

    // ── 5. KITCHEN ANGLE (Golden-Hour Reverse Angle w/ Steam & Shelves!) ──────
    case 'kitchen-angle': {
      const wg = ctx.createLinearGradient(0, 0, 0, 560);
      wg.addColorStop(0, '#FFF5E6');
      wg.addColorStop(1, '#F7E0CE');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, 1280, 560);
      drawPerspectiveCheckerFloor(ctx, 560, '#FFF8EE', '#F4D8E2', 520, 8, 6);
      drawCityWindow(ctx, 98, 78, 372, 268, 'morning');
      drawSunbeam(ctx, 104, 82, 466, 82, 1080, 720, 340, 720, '255, 240, 186', 0.36);
      // Warm open oak shelves lined with ceramic mugs & jars
      rr(ctx, 640, 162, 540, 18, 6, '#D9A77F', true, 2.6);
      rr(ctx, 640, 284, 540, 18, 6, '#D9A77F', true, 2.6);
      [690, 760, 830, 960, 1040, 1110].forEach((mx, i) => {
        rr(
          ctx,
          mx,
          i < 3 ? 112 : 234,
          44,
          48,
          10,
          ['#F7BFD0', '#FFF6E8', '#BEE0F5', '#C6E6C3', '#FFE59E', '#E3C2F2'][i],
          true,
          2.2
        );
      });
      // Marble island foreground with teapot & rising steam
      rr(ctx, 0, 428, 1280, 132, 0, '#B9D4B2', true, 3);
      rr(ctx, 0, 408, 1280, 28, 0, '#FFFDF9', true, 3);
      rr(ctx, 880, 346, 68, 62, 22, '#F7BED2', true, 2.6);
      rr(ctx, 900, 336, 28, 12, 5, '#FFF', true, 2);
      drawHangingPlant(ctx, 560, 74, 72);
      break;
    }

    // ── 6. BATHROOM VANITY (Perspective Spa Vanity w/ Glowing Bulbs & Light!) ─
    case 'bathroom-vanity': {
      const wg = ctx.createLinearGradient(0, 0, 0, 560);
      wg.addColorStop(0, '#E3F4FA');
      wg.addColorStop(1, '#F5FBFD');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, 1280, 560);
      // Perspective frosted window left casting clean daylight glow!
      rr(ctx, 44, 72, 198, 250, 20, '#D7F1FC', true, 3.2);
      drawSunbeam(ctx, 44, 76, 242, 76, 760, 720, 200, 720, '232, 248, 255', 0.34);
      // Soft subway tile lines
      ctx.strokeStyle = 'rgba(75,36,53,0.08)';
      ctx.lineWidth = 1.8;
      for (let y = 0; y < 410; y += 38) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(1280, y);
        ctx.stroke();
        const off = (y / 38) % 2 === 0 ? 0 : 42;
        for (let x = off; x < 1280; x += 84) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + 38);
          ctx.stroke();
        }
      }
      drawPerspectiveCheckerFloor(ctx, 560, '#FFFDFB', '#CFE8F2', 640, 8, 6);
      // Big pink arched Hollywood mirror with warm light halos
      rr(ctx, 356, 62, 568, 314, 156, '#F7BED2', true, 3.8);
      const mg = ctx.createLinearGradient(380, 86, 900, 350);
      mg.addColorStop(0, '#D9F1FC');
      mg.addColorStop(1, '#FFF9F4');
      rr(ctx, 384, 90, 512, 260, 128, mg, true, 2.8);
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.beginPath();
      ctx.moveTo(450, 350);
      ctx.lineTo(570, 90);
      ctx.lineTo(626, 90);
      ctx.lineTo(506, 350);
      ctx.closePath();
      ctx.fill();
      [
        [332, 160],
        [332, 240],
        [332, 320],
        [948, 160],
        [948, 240],
        [948, 320],
      ].forEach(([bx, by]) => {
        const bg = ctx.createRadialGradient(bx, by, 6, bx, by, 44);
        bg.addColorStop(0, 'rgba(255, 242, 162, 0.52)');
        bg.addColorStop(1, 'rgba(255, 242, 162, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(bx, by, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF9D6';
        ctx.beginPath();
        ctx.arc(bx, by, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.stroke();
      });
      // Floating shelf w/ Vaseline jar & pastel skincare bottles + eucalyptus
      rr(ctx, 962, 176, 224, 18, 8, '#F7BBD0', true, 2.4);
      rr(ctx, 984, 126, 46, 50, 10, '#FFF7CE', true, 2.2);
      rr(ctx, 980, 114, 54, 14, 5, '#2F65B8', true, 2);
      rr(ctx, 1052, 110, 42, 66, 10, '#C8E6F5', true, 2.2);
      rr(ctx, 1112, 132, 46, 44, 14, '#FAD0DF', true, 2.2);
      drawHangingPlant(ctx, 1152, 74, 78);
      // Marble vanity counter + sink + rolled towels
      rr(ctx, 146, 404, 988, 156, 18, '#F7D5E0', true, 3.4);
      rr(ctx, 128, 386, 1024, 28, 12, '#FFFFFF', true, 3.2);
      ctx.fillStyle = '#E1F0F5';
      ctx.beginPath();
      ctx.ellipse(640, 401, 126, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      rr(ctx, 210, 356, 72, 30, 14, '#C4E8CE', true, 2.2);
      rr(ctx, 210, 332, 64, 26, 12, '#F7C2D5', true, 2.2);
      break;
    }

    // ── 7. SCHOOL CAFETERIA (Perspective w/ Windows, Pendants & Students!) ───
    case 'lunch-table': {
      const wg = ctx.createLinearGradient(0, 0, 0, 520);
      wg.addColorStop(0, '#FFF5E6');
      wg.addColorStop(1, '#F8E3CC');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, 1280, 520);
      ctx.fillStyle = '#F2C58C';
      ctx.fillRect(0, 344, 1280, 176);
      drawPerspectiveCheckerFloor(ctx, 520, '#F7F2E8', '#9CC2DE', 640, 8, 6);
      drawCityWindow(ctx, 64, 62, 260, 232, 'day');
      drawCityWindow(ctx, 956, 62, 260, 232, 'day');
      drawSunbeam(ctx, 64, 66, 324, 66, 560, 720, 120, 720, '255, 246, 208', 0.25);
      drawSunbeam(ctx, 956, 66, 1216, 66, 1140, 720, 720, 720, '255, 246, 208', 0.25);
      // Warm hanging pendant lamps
      [390, 640, 890].forEach((lx) => {
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, 62);
        ctx.stroke();
        rr(ctx, lx - 36, 58, 72, 22, 11, '#F79EC0', true, 2.6);
      });
      // Menu board
      rr(ctx, 412, 114, 456, 166, 18, '#FFFFFF', true, 3.4);
      rr(ctx, 434, 136, 412, 122, 12, '#FFF3CC', false);
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.font = '800 28px "Bricolage Grotesque", sans-serif';
      ctx.fillText('LUNCH CAFETERIA', 640, 188);
      ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Strawberry Milk • Bento • Fruit Cups', 640, 226);
      // Background cafeteria students are rendered live & animated in drawBackgroundLife()!
      // Cafeteria table foreground edge w/ trays
      rr(ctx, 180, 488, 920, 42, 16, '#F4C4A0', true, 3.2);
      rr(ctx, 286, 466, 110, 22, 8, '#7DC383', true, 2.2);
      rr(ctx, 884, 466, 110, 22, 8, '#F7A8C4', true, 2.2);
      break;
    }

    // ── 8. CLASSROOM HARSH (Moody Perspective + Tired Classmates w/ Faces!) ──
    case 'classroom-harsh': {
      ctx.fillStyle = '#DED6B8';
      ctx.fillRect(0, 0, 1280, 560);
      drawPerspectiveFloor(ctx, 560, '#C5BCAB', '#AEA593', 640, 9, 5);
      // Harsh yellow fluorescent ceiling strips & downward wash
      [210, 750].forEach((fx) => {
        rr(ctx, fx, 22, 320, 28, 6, '#FFFCE0', true, 2.8);
        drawSunbeam(ctx, fx, 50, fx + 320, 50, fx + 440, 560, fx - 120, 560, '255, 250, 172', 0.34);
      });
      rr(ctx, 180, 112, 700, 268, 14, '#4B675B', true, 5.5);
      ctx.fillStyle = 'rgba(255,255,255,0.74)';
      ctx.font = '700 24px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('PERIOD 1 — ALGEBRA', 234, 174);
      ctx.fillText('2x + 7 = 19   →   x = 6', 234, 224);
      ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Pop Quiz Friday • No Sleeping!', 234, 276);
      // Wall clock
      ctx.fillStyle = '#FFFDF5';
      ctx.beginPath();
      ctx.arc(1038, 162, 50, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(1038, 162);
      ctx.lineTo(1038, 126);
      ctx.moveTo(1038, 162);
      ctx.lineTo(1066, 176);
      ctx.stroke();
      // Tired classmates rendered live & drowsily bobbing in drawBackgroundLife()!
      [100, 520, 920].forEach((dx) => rr(ctx, dx, 480, 240, 24, 6, '#C8A57E', true, 2.6));
      break;
    }

    // ── 9. CLASSROOM GLOW (Golden-Hour Perspective Homeroom!) ────────────────
    case 'classroom-glow': {
      const g = ctx.createLinearGradient(0, 0, 0, 560);
      g.addColorStop(0, '#FFF6EA');
      g.addColorStop(1, '#F9E0DA');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1280, 560);
      drawPerspectiveFloor(ctx, 560, '#EAC4A8', '#DCAC8E', 640, 9, 5);
      drawCityWindow(ctx, 880, 82, 324, 286, 'morning');
      drawSunbeam(ctx, 880, 86, 1204, 86, 920, 720, 220, 720, '255, 240, 184', 0.3);
      drawHangingPlant(ctx, 840, 74, 72);
      rr(ctx, 114, 110, 680, 274, 18, '#5E8875', true, 5.5);
      ctx.fillStyle = '#FFF9E8';
      ctx.font = '800 32px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('HOMEROOM ✨', 170, 180);
      ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Day 30 • Natural Glow!', 170, 232);
      drawWallStars(ctx, [
        [720, 162, '#FFE88A', 18],
        [758, 212, '#FFB5D0', 14],
      ]);
      // Happy classmates rendered live & animated in drawBackgroundLife()!
      [120, 530, 920].forEach((dx) => rr(ctx, dx, 480, 230, 24, 8, '#E4BA94', true, 2.6));
      break;
    }

    // ── 10. CLASSROOM ANGLE (Reverse Angle Looking at Sunlit Windows!) ───────
    case 'classroom-angle': {
      const g = ctx.createLinearGradient(0, 0, 0, 560);
      g.addColorStop(0, '#FFF5E8');
      g.addColorStop(1, '#F6DFD8');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1280, 560);
      drawPerspectiveFloor(ctx, 560, '#E8C4A8', '#DAB093', 640, 9, 5);
      drawCityWindow(ctx, 68, 72, 260, 280, 'morning');
      drawCityWindow(ctx, 376, 72, 260, 280, 'morning');
      drawSunbeam(ctx, 68, 76, 636, 76, 1260, 720, 360, 720, '255, 240, 186', 0.34);
      rr(ctx, 740, 118, 490, 250, 14, '#598270', true, 5);
      ctx.fillStyle = 'rgba(255, 250, 232, 0.78)';
      ctx.font = '700 22px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('MATH • CHAPTER 4', 784, 178);
      ctx.fillText('QUIZ FRIDAY', 784, 224);
      // Background classmates rendered live & animated in drawBackgroundLife()!
      [80, 440, 820].forEach((dx) => rr(ctx, dx, 486, 260, 24, 6, '#DEBA96', true, 2.6));
      break;
    }

    // ── 11. HALLWAY LOCKERS (Perspective Backup) ─────────────────────────────
    case 'hallway-lockers':
    case 'hallway-perspective': {
      const vpX = 640;
      const vpY = 292;
      ctx.fillStyle = '#F3EFE6';
      ctx.fillRect(0, 0, 1280, 720);
      // Ceiling trapezoid + receding light panels
      ctx.fillStyle = '#FAF8F4';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(1280, 0);
      ctx.lineTo(790, 212);
      ctx.lineTo(490, 212);
      ctx.closePath();
      ctx.fill();
      for (let i = 0; i < 4; i++) {
        const t = i / 4;
        const t2 = (i + 0.55) / 4;
        const ly1 = 18 + t * 182;
        const ly2 = 18 + t2 * 182;
        const w1 = 210 * (1 - t * 0.68);
        const w2 = 210 * (1 - t2 * 0.68);
        ctx.fillStyle = '#FFFDF0';
        ctx.strokeStyle = '#DDD6C8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(vpX - w1, ly1);
        ctx.lineTo(vpX + w1, ly1);
        ctx.lineTo(vpX + w2, ly2);
        ctx.lineTo(vpX - w2, ly2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Perspective floor grid
      const fBase = ctx.createLinearGradient(0, 388, 0, 720);
      fBase.addColorStop(0, '#E9E2D4');
      fBase.addColorStop(1, '#DDD5C4');
      ctx.fillStyle = fBase;
      ctx.beginPath();
      ctx.moveTo(0, 720);
      ctx.lineTo(1280, 720);
      ctx.lineTo(790, 388);
      ctx.lineTo(490, 388);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(130, 118, 98, 0.22)';
      ctx.lineWidth = 1.8;
      for (let c = -6; c <= 6; c++) {
        ctx.beginPath();
        ctx.moveTo(vpX + c * 25, 388);
        ctx.lineTo(vpX + c * 145, 720);
        ctx.stroke();
      }
      for (let r = 0; r < 6; r++) {
        const ry = 388 + Math.pow(r / 5, 1.55) * 332;
        const span = 150 + ((ry - 388) / 332) * 490;
        ctx.beginPath();
        ctx.moveTo(vpX - span, ry);
        ctx.lineTo(vpX + span, ry);
        ctx.stroke();
      }
      // Far corridor wall + double glass exit doors + green EXIT sign
      ctx.fillStyle = '#EFE9DC';
      ctx.fillRect(490, 212, 300, 176);
      rr(ctx, 578, 250, 124, 138, 6, '#B8D4DE', true, 2.4);
      ctx.beginPath();
      ctx.moveTo(640, 250);
      ctx.lineTo(640, 388);
      ctx.stroke();
      rr(ctx, 608, 224, 64, 18, 4, '#4B9E6D', false);
      ctx.fillStyle = '#FFF';
      ctx.font = '800 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('EXIT', 640, 237);

      const drawLockerSide = (side: -1 | 1) => {
        const wallGrad = ctx.createLinearGradient(side < 0 ? 0 : 1280, 0, side < 0 ? 490 : 790, 0);
        wallGrad.addColorStop(0, '#2B6EC7');
        wallGrad.addColorStop(0.55, '#4A8FE3');
        wallGrad.addColorStop(1, '#7DB0EC');
        ctx.fillStyle = wallGrad;
        ctx.beginPath();
        if (side < 0) {
          ctx.moveTo(0, 720);
          ctx.lineTo(490, 388);
          ctx.lineTo(490, 212);
          ctx.lineTo(0, 0);
        } else {
          ctx.moveTo(1280, 720);
          ctx.lineTo(790, 388);
          ctx.lineTo(790, 212);
          ctx.lineTo(1280, 0);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#F6F1E7';
        ctx.beginPath();
        if (side < 0) {
          ctx.moveTo(0, 0);
          ctx.lineTo(490, 212);
          ctx.lineTo(490, 240);
          ctx.lineTo(0, 88);
        } else {
          ctx.moveTo(1280, 0);
          ctx.lineTo(790, 212);
          ctx.lineTo(790, 240);
          ctx.lineTo(1280, 88);
        }
        ctx.closePath();
        ctx.fill();
        for (let i = 0; i < 9; i++) {
          const t = Math.pow(i / 8, 1.38);
          const x = side < 0 ? t * 490 : 1280 - t * 490;
          const yTop = 88 + t * (240 - 88);
          const yBot = 720 - t * (720 - 388);
          ctx.strokeStyle = 'rgba(20, 48, 92, 0.34)';
          ctx.lineWidth = Math.max(1.2, (1 - t) * 3.4);
          ctx.beginPath();
          ctx.moveTo(x, yTop);
          ctx.lineTo(x, yBot);
          ctx.stroke();
          if (i < 7) {
            const nt = Math.pow((i + 0.5) / 8, 1.38);
            const mx = side < 0 ? nt * 490 : 1280 - nt * 490;
            const myTop = 88 + nt * (240 - 88);
            const myBot = 720 - nt * (720 - 388);
            const h = myBot - myTop;
            ctx.fillStyle = 'rgba(20, 48, 92, 0.25)';
            ctx.fillRect(mx - 6 * (1 - nt * 0.5), myTop + h * 0.14, 12 * (1 - nt * 0.5), h * 0.06);
            ctx.fillStyle = '#F5E4A8';
            ctx.fillRect(mx + side * 6 * (1 - nt * 0.5), myTop + h * 0.44, 4 * (1 - nt * 0.5), 14 * (1 - nt * 0.5));
          }
        }
      };
      drawLockerSide(-1);
      drawLockerSide(1);

      const posters: [number, number, number, number, string, string][] = [
        [86, 18, 56, 72, '#F7A844', 'CLUB'],
        [240, 96, 48, 62, '#6A9CE8', 'VOTE'],
        [1126, 20, 62, 78, '#E885AA', 'GO!'],
        [980, 98, 48, 62, '#92C99A', 'ART'],
      ];
      posters.forEach(([px, py, pw, ph, col, label]) => {
        ctx.save();
        ctx.fillStyle = '#FFFDF9';
        ctx.strokeStyle = 'rgba(60, 45, 55, 0.25)';
        ctx.lineWidth = 2;
        ctx.fillRect(px, py, pw, ph);
        ctx.strokeRect(px, py, pw, ph);
        ctx.fillStyle = col;
        ctx.fillRect(px + 6, py + 8, pw - 12, ph * 0.55);
        ctx.fillStyle = INK;
        ctx.font = '800 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(label, px + pw / 2, py + ph - 10);
        ctx.restore();
      });

      // Diverse classmates rendered live & animated in drawBackgroundLife()!
      const haze = ctx.createRadialGradient(vpX, vpY + 60, 20, vpX, vpY + 60, 340);
      haze.addColorStop(0, 'rgba(255, 248, 224, 0.3)');
      haze.addColorStop(1, 'rgba(255, 248, 224, 0)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, 1280, 720);
      break;
    }

    // ── 12. HALLWAY ANGLE LEFT (Open Locker Right + Real-Faced Students Left!)
    case 'hallway-angle-left': {
      ctx.fillStyle = '#F5F1E8';
      ctx.fillRect(0, 0, 1280, 720);
      rr(ctx, 48, 130, 260, 150, 10, '#D4B093', true, 2.5);
      rr(ctx, 64, 150, 68, 76, 4, '#FFE7A0', false);
      rr(ctx, 148, 154, 72, 62, 4, '#B9E2FA', false);
      rr(ctx, 232, 162, 62, 84, 4, '#F9C4D6', false);
      drawPerspectiveFloor(ctx, 560, '#EDE7DA', '#DDD5C4', 320, 8, 5);
      // Hallway students rendered live & animated in drawBackgroundLife()!
      ctx.fillStyle = '#3B7DD4';
      ctx.fillRect(460, 0, 820, 720);
      for (let i = 0; i < 4; i++) {
        const lx = 472 + i * 206;
        ctx.fillStyle = i === 2 ? '#1F4B88' : '#4C8FE6';
        ctx.fillRect(lx, 0, 192, 720);
        ctx.strokeStyle = 'rgba(20, 48, 92, 0.36)';
        ctx.lineWidth = 4;
        ctx.strokeRect(lx, 0, 192, 720);
        if (i === 2) {
          const bookCols = ['#E8635B', '#F5AE4E', '#62B87C', '#5C8CE6', '#A874D4'];
          bookCols.forEach((bc, bi) => rr(ctx, lx + 16 + bi * 32, 130, 26, 130, 4, bc, true, 2));
          rr(ctx, lx + 10, 260, 172, 12, 4, '#2A5FA8', true, 2);
          for (let li = 0; li < 6; li++) {
            ctx.fillStyle = '#FFF0A0';
            ctx.beginPath();
            ctx.arc(lx + 24 + li * 28, 286 + (li % 2) * 8, 5, 0, Math.PI * 2);
            ctx.fill();
          }
          rr(ctx, lx + 42, 318, 108, 180, 18, '#6B99CF', true, 2.6);
          ctx.fillStyle = '#FFF';
          ctx.fillRect(lx + 92, 318, 8, 180);
          rr(ctx, lx - 38, 0, 40, 720, 4, '#3674C7', true, 3);
        } else {
          ctx.fillStyle = 'rgba(18, 42, 82, 0.25)';
          for (let v = 0; v < 4; v++) ctx.fillRect(lx + 36, 92 + v * 16, 120, 8);
          rr(ctx, lx + 150, 316, 18, 52, 6, '#F7E096', true, 2.2);
          if (i === 1) {
            rr(ctx, lx + 34, 210, 76, 86, 6, '#FFE8B6', true, 2);
            ctx.fillStyle = '#E885AA';
            ctx.beginPath();
            ctx.arc(lx + 72, 248, 18, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      break;
    }

    // ── 13. HALLWAY ANGLE RIGHT (Lockers Left + Real-Faced Students Right!) ──
    case 'hallway-angle-right': {
      ctx.fillStyle = '#F5F1E8';
      ctx.fillRect(0, 0, 1280, 720);
      drawPerspectiveFloor(ctx, 560, '#EDE7DA', '#DDD5C4', 960, 8, 5);
      ctx.fillStyle = '#2F6FC2';
      ctx.fillRect(0, 0, 690, 720);
      for (let i = 0; i < 4; i++) {
        const lx = i * 172;
        ctx.fillStyle = i % 2 === 0 ? '#4A8FE3' : '#3C7FD4';
        ctx.fillRect(lx, 0, 162, 720);
        ctx.strokeStyle = 'rgba(18, 44, 88, 0.34)';
        ctx.lineWidth = 4;
        ctx.strokeRect(lx, 0, 162, 720);
        ctx.fillStyle = 'rgba(18, 42, 82, 0.25)';
        for (let v = 0; v < 4; v++) ctx.fillRect(lx + 32, 92 + v * 16, 98, 7);
        rr(ctx, lx + 124, 316, 16, 48, 6, '#F7E096', true, 2);
      }
      rr(ctx, 64, 248, 86, 102, 6, '#FFF8DF', true, 2.5);
      ctx.fillStyle = '#F2B872';
      ctx.beginPath();
      ctx.arc(107, 298, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.font = '800 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('HI!', 107, 336);
      rr(ctx, 790, 96, 360, 82, 12, '#2B56C6', true, 3);
      ctx.fillStyle = '#FFE48C';
      ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
      ctx.fillText('WELCOME FRESHMEN', 970, 146);
      // Hallway students rendered live & animated in drawBackgroundLife()!
      break;
    }

    // ── 14. DREAM CONFETTI & STARBURSTS ──────────────────────────────────────
    case 'dream-confetti': {
      const dg = ctx.createRadialGradient(640, 320, 40, 640, 360, 820);
      dg.addColorStop(0, '#FFF8FA');
      dg.addColorStop(0.5, '#FFD6E6');
      dg.addColorStop(1, '#F5B5D2');
      ctx.fillStyle = dg;
      ctx.fillRect(0, 0, 1280, 720);
      ctx.save();
      ctx.translate(640, 340);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
      for (let i = 0; i < 14; i++) {
        const a1 = (i / 14) * Math.PI * 2;
        const a2 = ((i + 0.42) / 14) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a1) * 900, Math.sin(a1) * 900);
        ctx.lineTo(Math.cos(a2) * 900, Math.sin(a2) * 900);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = 'rgba(218, 128, 168, 0.14)';
      for (let i = 0; i < 8; i++) ctx.fillRect(i * 164, 90, 146, 560);
      const cCols = ['#FF6FA5', '#FFD85C', '#7FD8BE', '#92B8FF', '#FFFFFF'];
      for (let i = 0; i < 42; i++) {
        const cx = (i * 197 + 40) % 1280;
        const cy = (i * 131 + 20) % 720;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(((i * 37) % 180) * (Math.PI / 180));
        ctx.fillStyle = cCols[i % cCols.length];
        if (i % 5 === 0) {
          ctx.beginPath();
          ctx.arc(-6, 0, 7, 0, Math.PI * 2);
          ctx.arc(6, 0, 7, 0, Math.PI * 2);
          ctx.moveTo(-13, 2);
          ctx.lineTo(0, 18);
          ctx.lineTo(13, 2);
          ctx.fill();
        } else {
          ctx.fillRect(-11, -4, 22, 8);
        }
        ctx.restore();
      }
      break;
    }

    case 'starburst-pink':
      drawStarburst(ctx, '#FFD3E4', '#FFB3D0');
      break;
    case 'starburst-blue':
      drawStarburst(ctx, '#CFE6FF', '#A7D0FC');
      break;
    case 'starburst-gold':
      drawStarburst(ctx, '#FFF2B8', '#FFE07D');
      break;
    case 'starburst-mint':
      drawStarburst(ctx, '#CFF5E7', '#A4E8D0');
      break;

    case 'library': {
      // Warm cozy sunlit school library — oak bookshelves, arched window, green brass lamps!
      const wall = ctx.createLinearGradient(0, 0, 0, 520);
      wall.addColorStop(0, '#F6ECD8');
      wall.addColorStop(1, '#E6D6BC');
      ctx.fillStyle = wall;
      ctx.fillRect(0, 0, 1280, 520);

      // Warm hardwood floor + subtle plank lines
      const floor = ctx.createLinearGradient(0, 518, 0, 720);
      floor.addColorStop(0, '#C9A47B');
      floor.addColorStop(1, '#A98159');
      ctx.fillStyle = floor;
      ctx.fillRect(0, 518, 1280, 202);
      ctx.strokeStyle = 'rgba(75,45,28,0.14)';
      ctx.lineWidth = 2;
      for (let fy = 548; fy < 720; fy += 34) {
        ctx.beginPath();
        ctx.moveTo(0, fy);
        ctx.lineTo(1280, fy);
        ctx.stroke();
      }
      // Subtle woven teal-cream runner rug down aisle
      rr(ctx, 290, 558, 700, 148, 18, '#D7E5DE', false);
      ctx.strokeStyle = '#90B5A5';
      ctx.lineWidth = 3;
      ctx.strokeRect(306, 570, 668, 124);

      // Helper: draw rich oak bookshelf packed with varied pastel & muted books
      const bookCols = ['#B85D6E', '#5E88A8', '#7FA177', '#D9A755', '#8C6FA8', '#C97B63', '#528F8A', '#D6B994'];
      const drawShelf = (sx: number, sy: number, sw: number, sh: number, seed: number) => {
        rr(ctx, sx, sy, sw, sh, 8, '#8C6140', true, 3);
        rr(ctx, sx + 12, sy + 14, sw - 24, sh - 26, 4, '#5E3E28', false);
        const rows = 4;
        const rowH = (sh - 34) / rows;
        for (let r = 0; r < rows; r++) {
          const ry = sy + 18 + r * rowH;
          let bx = sx + 18;
          let bi = 0;
          while (bx < sx + sw - 34) {
            const bw = 13 + ((bi * 7 + r * 5 + seed) % 10);
            const bh = rowH - 12 - ((bi * 11 + r * 3 + seed) % 18);
            const col = bookCols[(bi + r * 3 + seed) % bookCols.length];
            rr(ctx, bx, ry + rowH - 8 - bh, bw, bh, 2.5, col, true, 1.4);
            // Tiny cream spine strip
            ctx.fillStyle = 'rgba(255,250,240,0.45)';
            ctx.fillRect(bx + 3, ry + rowH - 8 - bh + 9, bw - 6, 4);
            bx += bw + 2.5;
            bi++;
          }
          // Shelf plank
          rr(ctx, sx + 10, ry + rowH - 8, sw - 20, 9, 2, '#9E704B', true, 1.8);
        }
      };

      drawShelf(36, 76, 260, 448, 1);
      drawShelf(984, 76, 260, 448, 5);
      // Lower background shelves flanking center arched window
      drawShelf(320, 290, 170, 232, 9);
      drawShelf(790, 290, 170, 232, 13);

      // Center tall arched sunlit window showing soft morning sky & trees
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(506, 286);
      ctx.lineTo(506, 152);
      ctx.arc(640, 152, 134, Math.PI, 0, false);
      ctx.lineTo(774, 286);
      ctx.closePath();
      const sky = ctx.createLinearGradient(0, 24, 0, 286);
      sky.addColorStop(0, '#BFE2FA');
      sky.addColorStop(1, '#FFF3D4');
      ctx.fillStyle = sky;
      ctx.fill();
      ctx.clip();
      // Soft distant sunlit tree canopy
      ctx.fillStyle = '#97BF8A';
      ctx.beginPath();
      ctx.arc(540, 276, 78, 0, Math.PI * 2);
      ctx.arc(736, 286, 86, 0, Math.PI * 2);
      ctx.fill();
      // Window mullions
      ctx.strokeStyle = '#9C704C';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(640, 18);
      ctx.lineTo(640, 286);
      ctx.moveTo(506, 178);
      ctx.lineTo(774, 178);
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(506, 286);
      ctx.lineTo(506, 152);
      ctx.arc(640, 152, 134, Math.PI, 0, false);
      ctx.lineTo(774, 286);
      ctx.closePath();
      ctx.stroke();
      rr(ctx, 492, 284, 296, 18, 6, '#9C704C', true, 2.8);

      // Cute subtle posters & round wall clock above side shelves
      rr(ctx, 342, 108, 126, 148, 8, '#FFF7EA', true, 2.4);
      rr(ctx, 356, 124, 98, 68, 5, '#D4E6DC', false);
      ctx.fillStyle = '#738F82';
      ctx.beginPath();
      ctx.arc(405, 158, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8C7A68';
      ctx.fillRect(364, 206, 82, 8);
      ctx.fillRect(374, 222, 62, 6);

      // Wall clock right side
      ctx.fillStyle = '#FFFDF8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(876, 148, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(876, 148);
      ctx.lineTo(876, 124);
      ctx.moveTo(876, 148);
      ctx.lineTo(896, 154);
      ctx.stroke();

      // Warm hanging pendant reading lamps
      [380, 900].forEach((lx) => {
        ctx.strokeStyle = '#6E5038';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, 62);
        ctx.stroke();
        ctx.fillStyle = '#4B826E';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(lx - 38, 92);
        ctx.quadraticCurveTo(lx, 52, lx + 38, 92);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      // Baseboard trim
      rr(ctx, 0, 502, 1280, 20, 0, '#7A5438', true, 2.2);
      break;
    }

    case 'school-doors-rain': {
      // Emotional Day 10 twist: cool rainy after-school glass exit doors!
      const wall = ctx.createLinearGradient(0, 0, 0, 515);
      wall.addColorStop(0, '#CBD6E2');
      wall.addColorStop(1, '#AEBDCE');
      ctx.fillStyle = wall;
      ctx.fillRect(0, 0, 1280, 515);

      // Cool tile floor reflecting rainy blue light from the glass doors
      const floor = ctx.createLinearGradient(0, 515, 0, 720);
      floor.addColorStop(0, '#96A6B8');
      floor.addColorStop(1, '#718296');
      ctx.fillStyle = floor;
      ctx.fillRect(0, 515, 1280, 205);
      ctx.strokeStyle = 'rgba(42,56,74,0.16)';
      ctx.lineWidth = 2;
      for (let tx = 0; tx <= 1280; tx += 128) {
        ctx.beginPath();
        ctx.moveTo(tx, 515);
        ctx.lineTo(640 + (tx - 640) * 1.45, 720);
        ctx.stroke();
      }

      // Soft blue light reflection pool on the lobby floor
      const refG = ctx.createRadialGradient(640, 540, 20, 640, 580, 420);
      refG.addColorStop(0, 'rgba(182, 214, 240, 0.36)');
      refG.addColorStop(1, 'rgba(182, 214, 240, 0)');
      ctx.fillStyle = refG;
      ctx.fillRect(180, 515, 920, 205);

      // Matching vibrant school-blue lockers (same building as hallway-lockers, softly cooled by rainy daylight)
      const drawRainLocker = (lx: number) => {
        const lg = ctx.createLinearGradient(lx, 152, lx + 68, 516);
        lg.addColorStop(0, '#4A8FE3');
        lg.addColorStop(0.55, '#3A7CD0');
        lg.addColorStop(1, '#2D67B5');
        rr(ctx, lx, 152, 68, 364, 4, lg, true, 2.4);
        // Subtle door highlight edge
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.fillRect(lx + 4, 156, 6, 356);
        // Recessed vents
        ctx.fillStyle = '#1E4A8A';
        ctx.fillRect(lx + 14, 184, 40, 5);
        ctx.fillRect(lx + 14, 196, 40, 5);
        ctx.fillRect(lx + 14, 208, 40, 5);
        // Number plate + metallic latch
        ctx.fillStyle = '#DCEBFF';
        ctx.fillRect(lx + 24, 224, 20, 9);
        ctx.fillStyle = '#1A3E73';
        ctx.fillRect(lx + 51, 326, 6, 26);
      };
      for (let i = 0; i < 3; i++) {
        drawRainLocker(34 + i * 74);
      }
      for (let i = 0; i < 3; i++) {
        drawRainLocker(1024 + i * 74);
      }

      // Center double glass exit doors showing overcast rainy street outside!
      const dx = 310;
      const dw = 660;
      const dy = 86;
      const dh = 430;
      rr(ctx, dx - 16, dy - 16, dw + 32, dh + 18, 6, '#56677D', true, 3.2);
      const rainSky = ctx.createLinearGradient(0, dy, 0, dy + dh);
      rainSky.addColorStop(0, '#6F869E');
      rainSky.addColorStop(0.6, '#8CA4BA');
      rainSky.addColorStop(1, '#58697B');
      ctx.fillStyle = rainSky;
      ctx.fillRect(dx, dy, dw, dh);

      // Soft distant misty silhouettes of school trees & streetlamp outside glass
      ctx.fillStyle = '#536A6E';
      ctx.beginPath();
      ctx.arc(415, 298, 92, 0, Math.PI * 2);
      ctx.arc(520, 326, 70, 0, Math.PI * 2);
      ctx.arc(855, 286, 102, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4B5B6B';
      ctx.fillRect(dx, 396, dw, 120);
      // Wet puddle sheen outside
      ctx.fillStyle = 'rgba(195,220,242,0.34)';
      ctx.beginPath();
      ctx.ellipse(640, 456, 152, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      // Subtle static diagonal rain reflection sheen on door glass
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(dx + 80, dy);
      ctx.lineTo(dx + 20, dy + 220);
      ctx.moveTo(dx + 490, dy);
      ctx.lineTo(dx + 420, dy + 260);
      ctx.stroke();

      // Door frames & stainless push bars
      ctx.strokeStyle = '#3E4C5E';
      ctx.lineWidth = 10;
      ctx.strokeRect(dx, dy, dw / 2, dh);
      ctx.strokeRect(dx + dw / 2, dy, dw / 2, dh);
      // Horizontal transoms & push bars
      rr(ctx, dx + 14, 306, dw / 2 - 28, 22, 6, '#C4CFD9', true, 2.4);
      rr(ctx, dx + dw / 2 + 14, 306, dw / 2 - 28, 22, 6, '#C4CFD9', true, 2.4);

      // Glowing soft EXIT sign above door frame
      rr(ctx, 590, 28, 100, 36, 6, '#2D3A47', true, 2.6);
      ctx.fillStyle = '#8FE8B5';
      ctx.font = '800 18px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('EXIT', 640, 52);

      // Rubber entry mat inside doors
      rr(ctx, 390, 524, 500, 34, 8, '#4F5C6E', true, 2.2);

      // Metal umbrella rack beside left doors
      rr(ctx, 258, 412, 46, 108, 8, '#6D7D91', true, 2.4);
      ctx.strokeStyle = '#D66D8A';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(274, 412);
      ctx.lineTo(270, 356);
      ctx.arc(277, 356, 7, Math.PI, 0, false);
      ctx.stroke();
      ctx.strokeStyle = '#E8BE5E';
      ctx.beginPath();
      ctx.moveTo(290, 412);
      ctx.lineTo(294, 364);
      ctx.arc(287, 364, 7, 0, Math.PI, true);
      ctx.stroke();
      break;
    }

    case 'school-steps-sunlit': {
      // Golden Friday morning victory finale — sunlit brick school entrance & steps!
      const sky = ctx.createLinearGradient(0, 0, 0, 380);
      sky.addColorStop(0, '#9AD0F5');
      sky.addColorStop(0.55, '#FDE9C4');
      sky.addColorStop(1, '#FFF6E0');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 1280, 380);

      // Warm fluffy clouds
      ctx.fillStyle = 'rgba(255,253,248,0.88)';
      [[220, 96, 48], [268, 92, 38], [1040, 82, 54], [1096, 86, 40]].forEach(([cx, cy, cr]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();
      });

      // Warm sandstone/brick school facade
      rr(ctx, 180, 96, 920, 392, 6, '#DFB496', true, 3);
      // Horizontal cornice trim
      rr(ctx, 152, 82, 976, 36, 8, '#F6EAD7', true, 3);
      rr(ctx, 410, 128, 460, 56, 10, '#F8F0E3', true, 2.8);
      ctx.fillStyle = '#6E4C3E';
      ctx.font = '800 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SUNNYVIEW HIGH', 640, 164);

      // Tall upper sunlit windows flanking center portico
      [230, 316, 886, 972].forEach((wx) => {
        rr(ctx, wx, 154, 68, 134, 8, '#C8E6FA', true, 2.4);
        ctx.fillStyle = 'rgba(255,244,200,0.45)';
        ctx.fillRect(wx + 6, 160, 26, 122);
        ctx.strokeStyle = '#F6EAD7';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(wx + 34, 154);
        ctx.lineTo(wx + 34, 288);
        ctx.moveTo(wx, 222);
        ctx.lineTo(wx + 68, 222);
        ctx.stroke();
      });

      // Warm double glass entrance doors glowing inside portico
      rr(ctx, 480, 222, 320, 266, 8, '#7A5442', true, 3);
      rr(ctx, 498, 238, 136, 236, 4, '#FFF2C8', true, 2.4);
      rr(ctx, 646, 238, 136, 236, 4, '#FFF2C8', true, 2.4);
      rr(ctx, 614, 342, 10, 42, 4, '#D9A52f', true, 2);
      rr(ctx, 656, 342, 10, 42, 4, '#D9A52f', true, 2);

      // Lush green school shrubs & spring pink blossoms on left/right!
      [[84, 428, 86, '#6DA86D'], [168, 456, 62, '#7EBA7A'], [1196, 428, 92, '#6DA86D'], [1106, 458, 60, '#7EBA7A']].forEach(
        ([bx, by, br, col]) => {
          ctx.fillStyle = col as string;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(bx as number, by as number, br as number, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Tiny blossom dots
          ctx.fillStyle = '#FFD1E0';
          ctx.beginPath();
          ctx.arc((bx as number) - 18, (by as number) - 18, 6, 0, Math.PI * 2);
          ctx.arc((bx as number) + 22, (by as number) - 8, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      );

      // Sunlit limestone front steps & wide sidewalk plaza
      for (let s = 0; s < 3; s++) {
        const sy = 486 + s * 34;
        const inset = s * 46;
        rr(ctx, 210 - inset, sy, 860 + inset * 2, 34, 4, s % 2 === 0 ? '#F2E5D2' : '#E7D6BE', true, 2.6);
      }
      const plaza = ctx.createLinearGradient(0, 588, 0, 720);
      plaza.addColorStop(0, '#E8DAC6');
      plaza.addColorStop(1, '#D6C4AB');
      ctx.fillStyle = plaza;
      ctx.fillRect(0, 588, 1280, 132);

      // Clean angled metal handrails framing steps
      ctx.strokeStyle = '#5C4A40';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(260, 444);
      ctx.lineTo(170, 540);
      ctx.lineTo(170, 588);
      ctx.moveTo(1020, 444);
      ctx.lineTo(1110, 540);
      ctx.lineTo(1110, 588);
      ctx.stroke();
      break;
    }

    // ── EPISODE 3: COZY NEON-LIT BOBA CAFÉ ────────────────────────────────────
    case 'boba-cafe': {
      // Warm blush-cream wall with cozy vertical wood slats along lower half
      const wg = ctx.createLinearGradient(0, 0, 0, 520);
      wg.addColorStop(0, '#3C2344');
      wg.addColorStop(0.55, '#59345A');
      wg.addColorStop(1, '#754668');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, 1280, 520);
      // Warm terrazzo floor
      const fg = ctx.createLinearGradient(0, 510, 0, 720);
      fg.addColorStop(0, '#F0DDD4');
      fg.addColorStop(1, '#D6B8AC');
      ctx.fillStyle = fg;
      ctx.fillRect(0, 510, 1280, 210);
      // Vertical wood-slat accent panel behind counter
      for (let x = 220; x < 1060; x += 26) {
        ctx.fillStyle = x % 52 === 0 ? '#A97352' : '#966144';
        ctx.fillRect(x, 220, 22, 230);
      }
      // Large glowing archway window left
      rr(ctx, 46, 86, 152, 340, 76, '#261D42', true, 4);
      ctx.fillStyle = 'rgba(255, 190, 220, 0.25)';
      ctx.fillRect(62, 130, 120, 240);
      // Glowing Neon "BOBA BAR" Sign (higher clear of wide speech bubbles!)
      ctx.save();
      ctx.shadowColor = '#FF6FAE';
      ctx.shadowBlur = 22;
      ctx.strokeStyle = '#FF9AC8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(450, 44, 380, 72, 22);
      ctx.stroke();
      ctx.fillStyle = '#FFE8F4';
      ctx.font = '800 40px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BOBA BAR', 640, 94);
      ctx.restore();
      // Cute neon boba cup icon right side
      ctx.save();
      ctx.shadowColor = '#6EF2FF';
      ctx.shadowBlur = 18;
      ctx.strokeStyle = '#8CF5FF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(1090, 122);
      ctx.lineTo(1148, 122);
      ctx.lineTo(1138, 194);
      ctx.lineTo(1100, 194);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(1119, 122);
      ctx.lineTo(1130, 86);
      ctx.stroke();
      ctx.restore();
      // Hanging menu boards (pushed cleanly wide so close-ups never overlap text!)
      rr(ctx, 196, 152, 150, 102, 10, '#2B2235', true, 3.2);
      rr(ctx, 934, 152, 150, 102, 10, '#2B2235', true, 3.2);
      ctx.fillStyle = '#FFE8B8';
      ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ['Milk Tea', 'Brown Sugar', 'Matcha', 'Taro Cream'].forEach((it, i) => ctx.fillText(it, 212, 180 + i * 20));
      ['Fruit Tea', 'Lychee Pop', 'Strawberry', 'Cheese Foam'].forEach((it, i) => ctx.fillText(it, 950, 180 + i * 20));
      // Warm hanging pendant Edison globes
      [210, 480, 800, 1070].forEach((lx) => {
        ctx.strokeStyle = '#2B1B24';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, 64);
        ctx.stroke();
        ctx.fillStyle = '#FFF4C8';
        ctx.beginPath();
        ctx.arc(lx, 74, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      // Main boba order counter behind characters
      rr(ctx, 180, 434, 920, 90, 12, '#FAF0E6', true, 3.5);
      rr(ctx, 168, 424, 944, 24, 8, '#E6C2A8', true, 3.5);
      // Display cups & potted plant on counter
      [310, 350, 930].forEach((cx, i) => {
        rr(ctx, cx, 392, 24, 34, 5, i === 1 ? '#C7F0D8' : '#FFD1E4', true, 2.5);
        ctx.strokeStyle = '#FF7FB0';
        ctx.beginPath();
        ctx.moveTo(cx + 12, 392);
        ctx.lineTo(cx + 18, 372);
        ctx.stroke();
      });
      // Cozy trailing pothos vines
      ctx.fillStyle = '#5BA376';
      [260, 440, 840, 1020].forEach((px) => {
        for (let k = 0; k < 5; k++) {
          ctx.beginPath();
          ctx.ellipse(px + (k % 2 ? 12 : -8), 26 + k * 20, 14, 8, k % 2 ? 0.4 : -0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      break;
    }

    // ── EPISODE 3: DREAMY AESTHETIC PASTEL ROLLER RINK ("SKATE & GLOW") ───────
    case 'roller-rink': {
      // Soft cotton-candy lavender -> blush peach -> pastel sky vaulted ceiling
      const bg = ctx.createLinearGradient(0, 0, 0, 470);
      bg.addColorStop(0, '#D6C4F4');
      bg.addColorStop(0.48, '#F6D6EA');
      bg.addColorStop(1, '#FFF0E6');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1280, 470);

      // Soft scalloped pastel wall paneling along lower back wall
      ctx.fillStyle = '#FFE9F2';
      ctx.fillRect(0, 340, 1280, 130);
      ctx.fillStyle = '#F5CFE2';
      for (let x = 0; x < 1280; x += 48) {
        ctx.fillRect(x, 344, 24, 126);
      }

      // Glossy pearl-cream & soft blush curved skating floor (NO harsh dark laser grid!)
      const fg = ctx.createLinearGradient(0, 465, 0, 720);
      fg.addColorStop(0, '#FFF8FA');
      fg.addColorStop(0.45, '#F8E3EE');
      fg.addColorStop(1, '#EED0E4');
      ctx.fillStyle = fg;
      ctx.fillRect(0, 465, 1280, 255);

      // Smooth aesthetic curved pastel rink lanes
      ctx.save();
      ctx.strokeStyle = 'rgba(204, 152, 224, 0.36)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.ellipse(640, 620, 760, 132, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(156, 222, 212, 0.42)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(640, 626, 610, 102, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 180, 206, 0.44)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(640, 632, 460, 74, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Half-wall pastel mint cushioned rink barrier railing
      rr(ctx, 0, 444, 1280, 26, 6, '#C8ECE6', true, 3);
      rr(ctx, 0, 438, 1280, 12, 6, '#FFFFFF', true, 2.5);

      // Big dreamy arched centerpiece window / pastel mirror backdrop
      ctx.save();
      ctx.fillStyle = '#FFEAF6';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(640, 438, 255, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#D9B6EE';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(640, 438, 232, Math.PI, 0);
      ctx.stroke();
      // Soft sunset pastel clouds inside arch
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath();
      ctx.ellipse(540, 315, 72, 24, 0, 0, Math.PI * 2);
      ctx.ellipse(735, 290, 84, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Soft pastel marquee sign "SKATE & GLOW"
      ctx.save();
      ctx.shadowColor = '#FF9ECA';
      ctx.shadowBlur = 16;
      rr(ctx, 435, 114, 410, 64, 32, '#FFF9FC', true, 3.5);
      ctx.restore();
      ctx.strokeStyle = '#F28AB6';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(443, 122, 394, 48, 24);
      ctx.stroke();
      ctx.fillStyle = '#D64F88';
      ctx.font = '800 30px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SKATE & GLOW', 640, 156);

      // Cute pastel roller-skate emblem right under sign
      ctx.save();
      ctx.translate(640, 238);
      ctx.strokeStyle = '#733B59';
      ctx.lineWidth = 3;
      ctx.fillStyle = '#FFB6D4';
      ctx.beginPath();
      ctx.roundRect(-24, -26, 30, 38, 8);
      ctx.roundRect(-24, 2, 54, 18, 9);
      ctx.fill();
      ctx.stroke();
      // Cute mint wheels
      [-14, 18].forEach((wx) => {
        ctx.fillStyle = '#9CE0D2';
        ctx.beginPath();
        ctx.arc(wx, 24, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.fillStyle = '#FFE68A';
      ctx.beginPath();
      ctx.arc(-8, -10, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Aesthetic pastel plushie claw-machine & snack booths on far sides
      [
        [38, '#FFD3E4', '#FFF6DA', '#9EE0D2'],
        [146, '#E2D4FA', '#FFE9F2', '#FFC7DC'],
        [1036, '#D0F0EA', '#FFF6E8', '#FFC6DC'],
        [1144, '#FFE5CC', '#FFF9FA', '#C9B6EE'],
      ].forEach(([ax, c1, c2, c3]) => {
        const x0 = ax as number;
        rr(ctx, x0, 246, 98, 200, 16, c1 as string, true, 3);
        rr(ctx, x0 + 10, 260, 78, 24, 8, '#FFFFFF', true, 2);
        rr(ctx, x0 + 12, 294, 74, 84, 10, c2 as string, true, 2.2);
        // Cute tiny plushies inside window
        ctx.fillStyle = c3 as string;
        ctx.beginPath();
        ctx.arc(x0 + 34, 358, 12, 0, Math.PI * 2);
        ctx.arc(x0 + 62, 360, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(x0 + 18, 392, 62, 16, 6);
        ctx.fill();
      });

      // Draped warm golden fairy string lights across ceiling!
      ctx.save();
      ctx.strokeStyle = 'rgba(130, 92, 118, 0.35)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 48);
      ctx.quadraticCurveTo(320, 108, 640, 52);
      ctx.quadraticCurveTo(960, 108, 1280, 48);
      ctx.stroke();
      for (let i = 1; i < 15; i++) {
        const fx = (i / 15) * 1280;
        const sideT = i < 8 ? i / 7.5 : (i - 7.5) / 7.5;
        const fy = 48 + Math.sin(sideT * Math.PI) * 34;
        ctx.fillStyle = 'rgba(255, 240, 178, 0.55)';
        ctx.beginPath();
        ctx.arc(fx, fy + 4, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFBE0';
        ctx.beginPath();
        ctx.arc(fx, fy + 4, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    // ── EPISODE 3: SCHOOL AUDITORIUM STAGE (RED VELVET CURTAINS & WARM LIGHTS) ─
    case 'auditorium-stage': {
      // Rich moody theater backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, 500);
      bg.addColorStop(0, '#291224');
      bg.addColorStop(1, '#5C223A');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1280, 500);
      // Warm polished maple stage floor
      const fg = ctx.createLinearGradient(0, 488, 0, 720);
      fg.addColorStop(0, '#B57B4C');
      fg.addColorStop(1, '#8C5832');
      ctx.fillStyle = fg;
      ctx.fillRect(0, 488, 1280, 232);
      // Wood plank perspective lines
      ctx.strokeStyle = 'rgba(75, 36, 53, 0.25)';
      ctx.lineWidth = 2.2;
      for (let i = -6; i <= 6; i++) {
        ctx.beginPath();
        ctx.moveTo(640 + i * 95, 488);
        ctx.lineTo(640 + i * 210, 720);
        ctx.stroke();
      }
      // Subtle pleated back curtain
      for (let x = 160; x < 1120; x += 48) {
        ctx.fillStyle = x % 96 === 0 ? '#781D38' : '#8F2443';
        ctx.fillRect(x, 0, 48, 488);
      }
      // Side grand crimson velvet curtains with gold tie-backs!
      for (const side of [0, 1]) {
        const sx = side === 0 ? 0 : 1080;
        ctx.fillStyle = '#A81E40';
        ctx.fillRect(sx, 0, 200, 530);
        for (let f = 0; f < 4; f++) {
          ctx.fillStyle = f % 2 === 0 ? 'rgba(60,8,24,0.34)' : 'rgba(255,120,148,0.16)';
          ctx.fillRect(sx + f * 50, 0, 26, 530);
        }
        // Gold tassel tie-back
        ctx.fillStyle = '#F2C14E';
        ctx.fillRect(sx + (side === 0 ? 12 : 138), 320, 50, 14);
      }
      // Top scalloped velvet valance
      ctx.fillStyle = '#8F1936';
      ctx.fillRect(0, 0, 1280, 76);
      for (let x = 0; x < 1280; x += 128) {
        ctx.beginPath();
        ctx.arc(x + 64, 76, 64, 0, Math.PI);
        ctx.fill();
      }
      // Overhead spotlight truss
      ctx.fillStyle = '#2A2230';
      ctx.fillRect(210, 26, 860, 14);
      [330, 510, 770, 950].forEach((lx) => {
        ctx.fillStyle = '#FFF0B8';
        ctx.beginPath();
        ctx.arc(lx, 46, 12, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    // ── EPISODE 3: FRIDAY NIGHT PIZZA DINER (WIDE PUBLIC DINER + ICE CREAM SHOP!) ──
    case 'pizza-diner': {
      // Warm retro cream-and-berry walls
      const wg = ctx.createLinearGradient(0, 0, 0, 470);
      wg.addColorStop(0, '#FFF4E9');
      wg.addColorStop(1, '#F8DEC8');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, 1280, 470);
      ctx.fillStyle = '#C94C5F';
      ctx.fillRect(0, 384, 1280, 86);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 378, 1280, 10);
      // Classic perspective retro checkerboard diner floor receding deep into the room!
      const floorTop = 466;
      const floorH = 254;
      for (let row = 0; row < 6; row++) {
        const t0 = Math.pow(row / 6, 1.35);
        const t1 = Math.pow((row + 1) / 6, 1.35);
        const y0 = floorTop + t0 * floorH;
        const y1 = floorTop + t1 * floorH;
        const cols = 16;
        for (let col = 0; col < cols; col++) {
          const u0 = (col / cols) * 2 - 1;
          const u1 = ((col + 1) / cols) * 2 - 1;
          const span0 = 640 + t0 * 240;
          const span1 = 640 + t1 * 240;
          ctx.fillStyle = (row + col) % 2 === 0 ? '#FFF7F0' : '#402B36';
          ctx.beginPath();
          ctx.moveTo(640 + u0 * span0, y0);
          ctx.lineTo(640 + u1 * span0, y0);
          ctx.lineTo(640 + u1 * span1, y1);
          ctx.lineTo(640 + u0 * span1, y1);
          ctx.closePath();
          ctx.fill();
        }
      }
      // Big panoramic front street window showing twilight sky + glowing ICE CREAM shop next door!
      rr(ctx, 198, 92, 884, 276, 16, '#28234C', true, 5);
      // Distant street sidewalk & warm bokeh street lamps
      ctx.fillStyle = '#3B365E';
      ctx.fillRect(204, 318, 872, 46);
      [270, 520, 740].forEach((sx) => {
        ctx.fillStyle = 'rgba(255, 224, 150, 0.24)';
        ctx.beginPath();
        ctx.arc(sx, 206, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFE8A3';
        ctx.beginPath();
        ctx.arc(sx, 206, 6, 0, Math.PI * 2);
        ctx.fill();
      });
      // Next-door mint ice cream parlor visible right through window
      rr(ctx, 796, 146, 256, 216, 10, '#3C546A', true, 3);
      ctx.fillStyle = '#9EFFE3';
      rr(ctx, 822, 166, 204, 46, 12, '#2B424E', true, 3);
      ctx.fillStyle = '#9EFFE3';
      ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ICE CREAM 🍦', 924, 197);
      // Retro warm glass tint reflection
      ctx.fillStyle = 'rgba(255, 220, 180, 0.08)';
      ctx.fillRect(226, 108, 96, 246);
      ctx.fillRect(580, 108, 60, 246);

      // Left wall menu board ("PIZZA • SODAS • FRIES")
      rr(ctx, 26, 118, 152, 198, 12, '#2D2130', true, 3.5);
      ctx.fillStyle = '#FFD166';
      ctx.font = '800 16px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MENU', 102, 148);
      ctx.fillStyle = '#FFF7F0';
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillText('SLICE  $3', 102, 184);
      ctx.fillText('PIE   $14', 102, 214);
      ctx.fillText('FRIES  $4', 102, 244);
      ctx.fillText('SODA   $2', 102, 274);

      // Right wall framed vintage poster
      rr(ctx, 1102, 126, 148, 178, 12, '#FFF9F0', true, 3.5);
      rr(ctx, 1116, 140, 120, 116, 8, '#FF8E8E', true, 2.5);
      ctx.fillStyle = '#FFDA6B';
      ctx.beginPath();
      ctx.moveTo(1176, 156);
      ctx.lineTo(1214, 238);
      ctx.lineTo(1138, 238);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3B2832';
      ctx.font = '800 12px "Bricolage Grotesque", sans-serif';
      ctx.fillText('HOT & FRESH', 1176, 286);

      // Glowing red neon "PIZZA" sign (layered glow — zero costly shadowBlur)
      rr(ctx, 224, 124, 206, 72, 18, '#3B1822', true, 4);
      ctx.fillStyle = 'rgba(255, 89, 100, 0.28)';
      ctx.beginPath();
      ctx.roundRect(216, 116, 222, 88, 22);
      ctx.fill();
      ctx.fillStyle = '#FFD1D6';
      ctx.font = '800 38px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PIZZA', 327, 173);

      // Side red vinyl booths flanking left & right for genuine public diner scale!
      const drawSideBooth = (bx: number, side: 'left' | 'right') => {
        const tableX = side === 'left' ? bx + 58 : bx - 122;
        // Red tufted bench backs
        rr(ctx, bx, 356, 52, 122, 12, '#C94C5F', true, 3);
        rr(ctx, side === 'left' ? bx + 186 : bx - 190, 356, 52, 122, 12, '#C94C5F', true, 3);
        // Side booth cream table
        rr(ctx, tableX, 412, 120, 22, 7, '#FFF7F0', true, 2.8);
        rr(ctx, tableX + 52, 434, 16, 52, 4, '#9AA6B8', true, 2.4);
        // Tiny red ketchup & yellow mustard bottles
        rr(ctx, tableX + 22, 388, 12, 24, 4, '#E24A56', true, 1.8);
        rr(ctx, tableX + 38, 392, 11, 20, 4, '#F5C445', true, 1.8);
      };
      drawSideBooth(14, 'left');
      drawSideBooth(1214, 'right');

      // Warm hanging pendant lamps across diner ceiling
      [250, 510, 770, 1030].forEach((lx) => {
        ctx.strokeStyle = '#3B2832';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, 52);
        ctx.stroke();
        ctx.fillStyle = '#F28B82';
        ctx.beginPath();
        ctx.arc(lx, 72, 32, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFF3C4';
        ctx.beginPath();
        ctx.arc(lx, 76, 10, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    // ── EPISODE 3: QUIET SCHOOL COURTYARD AFTER THIRD PERIOD ──────────────────
    case 'school-courtyard': {
      const sky = ctx.createLinearGradient(0, 0, 0, 320);
      sky.addColorStop(0, '#8AC8F5');
      sky.addColorStop(1, '#DCEEFF');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 1280, 320);
      // Crisp sunlit brick school building facade in mid-distance
      rr(ctx, 180, 96, 920, 330, 8, '#E6B8A2', true, 3.5);
      rr(ctx, 160, 82, 960, 28, 6, '#B86E5C', true, 3);
      for (let i = 0; i < 6; i++) {
        rr(ctx, 240 + i * 138, 146, 96, 120, 8, '#C8E6FA', true, 3);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(288 + i * 138, 146);
        ctx.lineTo(288 + i * 138, 266);
        ctx.moveTo(240 + i * 138, 206);
        ctx.lineTo(336 + i * 138, 206);
        ctx.stroke();
      }
      // Lush leafy courtyard trees flanking sides
      [
        [86, 220, 110, '#6AB078'],
        [152, 160, 74, '#7FC48C'],
        [1190, 210, 116, '#62A870'],
        [1124, 152, 76, '#7FC48C'],
      ].forEach(([tx, ty, r, col]) => {
        ctx.fillStyle = col as string;
        ctx.beginPath();
        ctx.arc(tx as number, ty as number, r as number, 0, Math.PI * 2);
        ctx.fill();
      });
      // Sunlit flagstone courtyard pavement
      const fg = ctx.createLinearGradient(0, 420, 0, 720);
      fg.addColorStop(0, '#F0E6DC');
      fg.addColorStop(1, '#D8C8BA');
      ctx.fillStyle = fg;
      ctx.fillRect(0, 420, 1280, 300);
      // Courtyard metal railing & stone benches
      ctx.strokeStyle = '#4B5B6E';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 392);
      ctx.lineTo(1280, 392);
      ctx.stroke();
      for (let x = 20; x < 1280; x += 68) {
        ctx.beginPath();
        ctx.moveTo(x, 392);
        ctx.lineTo(x, 444);
        ctx.stroke();
      }
      rr(ctx, 180, 466, 240, 24, 6, '#C49A74', true, 3);
      rr(ctx, 860, 466, 240, 24, 6, '#C49A74', true, 3);
      break;
    }

    // ── EPISODE 3: BUSY MONDAY SCHOOL CAFETERIA ───────────────────────────────
    case 'cafeteria-busy': {
      const wg = ctx.createLinearGradient(0, 0, 0, 470);
      wg.addColorStop(0, '#FFF6E8');
      wg.addColorStop(1, '#F5DEC8');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, 1280, 470);
      // Warm terrazzo floor
      const fg = ctx.createLinearGradient(0, 465, 0, 720);
      fg.addColorStop(0, '#EFE2D6');
      fg.addColorStop(1, '#DAC5B4');
      ctx.fillStyle = fg;
      ctx.fillRect(0, 465, 1280, 255);
      // Sunny clerestory windows across top
      for (let i = 0; i < 4; i++) {
        rr(ctx, 110 + i * 282, 54, 210, 126, 12, '#CDE8FA', true, 3.5);
        ctx.fillStyle = 'rgba(255, 250, 224, 0.45)';
        ctx.fillRect(122 + i * 282, 64, 90, 106);
      }
      // Colorful school pennant banner string!
      const pCols = ['#F48FB1', '#81D4FA', '#FFE082', '#A5D6A7', '#CE93D8'];
      ctx.strokeStyle = '#6B4958';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 198);
      ctx.quadraticCurveTo(640, 242, 1280, 198);
      ctx.stroke();
      for (let i = 0; i < 14; i++) {
        const bx = 46 + i * 90;
        const by = 204 + Math.sin((i / 13) * Math.PI) * 18;
        ctx.fillStyle = pCols[i % pCols.length];
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + 36, by);
        ctx.lineTo(bx + 18, by + 34);
        ctx.closePath();
        ctx.fill();
      }
      // Distant lunch serving counter
      rr(ctx, 320, 356, 640, 110, 10, '#E8C4A0', true, 3.5);
      rr(ctx, 310, 344, 660, 22, 8, '#FFF4E6', true, 3);
      break;
    }

    // ── EPISODE 3: MOMO'S COZY BEDROOM AT GOLDEN-PINK SUNSET ──────────────────
    case 'bedroom-desk-sunset': {
      const wg = ctx.createLinearGradient(0, 0, 0, 560);
      wg.addColorStop(0, '#A86E9E');
      wg.addColorStop(0.55, '#E89EB0');
      wg.addColorStop(1, '#FFD4B8');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, 1280, 560);
      // Warm honey-wood bedroom floor
      const fg = ctx.createLinearGradient(0, 540, 0, 720);
      fg.addColorStop(0, '#C98A68');
      fg.addColorStop(1, '#9E6248');
      ctx.fillStyle = fg;
      ctx.fillRect(0, 540, 1280, 180);
      // Glowing sunset window!
      const sg = ctx.createLinearGradient(0, 88, 0, 380);
      sg.addColorStop(0, '#7E5496');
      sg.addColorStop(0.42, '#FF8C9E');
      sg.addColorStop(0.8, '#FFD28A');
      sg.addColorStop(1, '#FFF1B8');
      rr(ctx, 410, 88, 460, 290, 20, sg, true, 5);
      // Soft glowing setting sun disc
      ctx.fillStyle = 'rgba(255, 248, 210, 0.92)';
      ctx.beginPath();
      ctx.arc(640, 294, 58, 0, Math.PI * 2);
      ctx.fill();
      // Window mullions
      ctx.strokeStyle = '#FFF7F2';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(640, 88);
      ctx.lineTo(640, 378);
      ctx.moveTo(410, 232);
      ctx.lineTo(870, 232);
      ctx.stroke();
      // Cozy bed right side & fairy light garland
      rr(ctx, 790, 420, 440, 160, 26, '#FFE8E2', true, 3.5);
      rr(ctx, 810, 396, 150, 72, 20, '#FFFFFF', true, 3);
      // Cozy desk left side
      rr(ctx, 86, 442, 340, 26, 8, '#D6A078', true, 3);
      rr(ctx, 114, 468, 24, 140, 4, '#A87450', true, 3);
      rr(ctx, 376, 468, 24, 140, 4, '#A87450', true, 3);
      break;
    }

    // ── EPISODE 3: DRAMATIC FLASHBACK MEMORY CROWD ────────────────────────────
    case 'flashback-crowd': {
      const rg = ctx.createRadialGradient(640, 340, 80, 640, 360, 760);
      rg.addColorStop(0, '#6B485E');
      rg.addColorStop(1, '#241422');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, 1280, 720);
      // Subtle radial dramatic manga speedlines
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 224, 236, 0.14)';
      ctx.lineWidth = 4;
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(640 + Math.cos(a) * 240, 360 + Math.sin(a) * 240);
        ctx.lineTo(640 + Math.cos(a) * 760, 360 + Math.sin(a) * 760);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'scrapbook-card':
    default: {
      const g = ctx.createLinearGradient(0, 0, 1280, 720);
      g.addColorStop(0, '#FFF1F6');
      g.addColorStop(0.5, '#FFF8EC');
      g.addColorStop(1, '#ECF7F1');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1280, 720);
      ctx.strokeStyle = 'rgba(185, 103, 140, 0.08)';
      ctx.lineWidth = 2;
      for (let x = 0; x < 1280; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 720);
        ctx.stroke();
      }
      for (let y = 0; y < 720; y += 48) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(1280, y);
        ctx.stroke();
      }
      drawWallStars(ctx, [
        [110, 110, '#FFE48C', 22],
        [1170, 124, '#F9B3CE', 24],
        [1140, 580, '#A8E5CF', 20],
        [135, 595, '#C4DCFA', 19],
      ]);
      break;
    }
  }
  ctx.restore();
}

// Offscreen background cache -> renders in <0.1ms per frame (ZERO LAG!)
const bgCache = new Map<BackgroundId, HTMLCanvasElement>();
const bgBlurCache = new Map<BackgroundId, HTMLCanvasElement>();

function getSharpBackground(bg: BackgroundId): HTMLCanvasElement {
  let cached = bgCache.get(bg);
  if (!cached) {
    cached = document.createElement('canvas');
    cached.width = 1280;
    cached.height = 720;
    const g = cached.getContext('2d');
    if (g) drawBackgroundRaw(g, bg);
    bgCache.set(bg, cached);
  }
  return cached;
}

export function drawBackground(ctx: CanvasRenderingContext2D, bg: BackgroundId, _t: number, blur = false) {
  if (!blur) {
    ctx.drawImage(getSharpBackground(bg), 0, 0);
    return;
  }
  let blurred = bgBlurCache.get(bg);
  if (!blurred) {
    const src = getSharpBackground(bg);
    blurred = document.createElement('canvas');
    blurred.width = 640;
    blurred.height = 360;
    const g = blurred.getContext('2d');
    if (g) {
      try {
        g.filter = 'blur(4.5px)';
      } catch {
        // graceful fallback
      }
      g.drawImage(src, -12, -12, 664, 384);
      g.filter = 'none';
      g.fillStyle = 'rgba(255, 248, 250, 0.08)';
      g.fillRect(0, 0, 640, 360);
    }
    bgBlurCache.set(bg, blurred);
  }
  ctx.drawImage(blurred, 0, 0, 1280, 720);
}

// Floating cinema dust motes / sunlit sparkles
export function drawAmbientSparkles(ctx: CanvasRenderingContext2D, t: number, bright = false) {
  ctx.save();
  const count = bright ? 22 : 14;
  for (let i = 0; i < count; i++) {
    const seed = i * 137.508;
    const x = (seed * 9.7 + t * (bright ? 20 : 9)) % 1280;
    const y = ((seed * 5.3 + Math.sin(t * 0.8 + i) * 24) % 560) + 30;
    const alpha = (bright ? 0.62 : 0.3) * (0.45 + 0.55 * Math.sin(t * 2.5 + i * 1.9));
    const r = bright ? 3.5 + (i % 3) * 2.2 : 2.1 + (i % 2) * 1.5;

    ctx.fillStyle = bright ? `rgba(255, 236, 148, ${alpha})` : `rgba(255, 252, 242, ${alpha})`;
    if (bright && i % 2 === 0) {
      ctx.beginPath();
      ctx.moveTo(x, y - r * 2.1);
      ctx.quadraticCurveTo(x, y, x + r * 2.1, y);
      ctx.quadraticCurveTo(x, y, x, y + r * 2.1);
      ctx.quadraticCurveTo(x, y, x - r * 2.1, y);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Living world motion drawn BETWEEN background and hero actors:
// - Hallways: animated classmates strolling past in both directions with atmospheric depth fade
// - Cafeteria: subtle seated student silhouettes bobbing gently behind the main table
// - Warm rooms: gently breathing morning sunbeams
// - Harsh classroom: subtle fluorescent overhead flicker
export function drawAtmosphereVeil(ctx: CanvasRenderingContext2D, bg: BackgroundId, t: number) {
  // Subtle cinematic depth veil drawn BETWEEN the background layer and the hero characters
  // so rooms & extras stay slightly lower contrast/saturation and Momo/Tori/Mom pop cleanly!
  ctx.save();
  if (bg === 'classroom-harsh') {
    ctx.fillStyle = 'rgba(218, 228, 212, 0.09)';
    ctx.fillRect(0, 0, 1280, 720);
  } else if (bg === 'bathroom-vanity') {
    ctx.fillStyle = 'rgba(235, 246, 255, 0.06)';
    ctx.fillRect(0, 0, 1280, 720);
  } else if (bg === 'lunch-table' || bg === 'hallway-perspective' || bg === 'hallway-lockers' || bg === 'hallway-angle-left' || bg === 'hallway-angle-right') {
    ctx.fillStyle = 'rgba(252, 242, 232, 0.07)';
    ctx.fillRect(0, 0, 1280, 720);
  } else if (bg === 'classroom-glow' || bg === 'classroom-angle' || bg === 'front-door' || bg === 'kitchen' || bg === 'kitchen-angle' || bg === 'bedroom-desk' || bg === 'bedroom-closet' || bg === 'library' || bg === 'school-steps-sunlit') {
    ctx.fillStyle = bg === 'school-steps-sunlit' ? 'rgba(255, 240, 200, 0.09)' : 'rgba(255, 246, 234, 0.06)';
    ctx.fillRect(0, 0, 1280, 720);
  } else if (bg === 'school-doors-rain') {
    ctx.fillStyle = 'rgba(130, 160, 195, 0.12)';
    ctx.fillRect(0, 0, 1280, 720);
  } else if (bg === 'boba-cafe') {
    ctx.fillStyle = 'rgba(255, 196, 228, 0.08)';
    ctx.fillRect(0, 0, 1280, 720);
  } else if (bg === 'roller-rink') {
    ctx.fillStyle = 'rgba(255, 214, 236, 0.08)';
    ctx.fillRect(0, 0, 1280, 720);
  } else if (bg === 'auditorium-stage') {
    ctx.fillStyle = 'rgba(255, 210, 160, 0.07)';
    ctx.fillRect(0, 0, 1280, 720);
  } else if (bg === 'pizza-diner') {
    ctx.fillStyle = 'rgba(255, 220, 190, 0.07)';
    ctx.fillRect(0, 0, 1280, 720);
  } else if (bg === 'school-courtyard' || bg === 'cafeteria-busy') {
    ctx.fillStyle = 'rgba(255, 248, 232, 0.07)';
    ctx.fillRect(0, 0, 1280, 720);
  } else if (bg === 'bedroom-desk-sunset') {
    ctx.fillStyle = 'rgba(255, 180, 148, 0.10)';
    ctx.fillRect(0, 0, 1280, 720);
  }

  // Soft sunlit floating dust motes in warm indoor spaces
  if (bg !== 'dream-confetti' && bg !== 'scrapbook-card' && !bg.startsWith('starburst-')) {
    const dustCount = 8;
    for (let i = 0; i < dustCount; i++) {
      const seed = i * 97.3;
      const dx = (seed * 13.7 + t * (6 + (i % 4) * 2.2)) % 1280;
      const dy = ((seed * 7.1 + Math.sin(t * 0.7 + i * 1.4) * 22) % 440) + 55;
      const a = (0.14 + 0.18 * (0.5 + 0.5 * Math.sin(t * 1.9 + i * 2.1)));
      ctx.fillStyle = `rgba(255, 250, 232, ${a})`;
      ctx.beginPath();
      ctx.arc(dx, dy, 1.8 + (i % 3) * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawBackgroundLife(
  ctx: CanvasRenderingContext2D,
  bg: BackgroundId,
  t: number,
  blurred = false
) {
  ctx.save();
  // Keep every background character 100% solid opaque (zero ghostly see-through bodies!)
  // Depth hierarchy comes from scale, distance, muted clothing palettes, and the light veil above.
  const baseAlpha = blurred ? 0.55 : 1.0;

  if (
    bg === 'hallway-perspective' ||
    bg === 'hallway-lockers' ||
    bg === 'hallway-angle-left' ||
    bg === 'hallway-angle-right'
  ) {
    // Subtle animated swinging locker door on far-left corridor for living architecture
    if (bg === 'hallway-perspective' || bg === 'hallway-lockers') {
      const doorSwing = Math.max(0, Math.sin(t * 0.55 + 1.1));
      if (doorSwing > 0.08) {
        const openW = doorSwing * 38;
        ctx.save();
        ctx.globalAlpha = baseAlpha;
        ctx.fillStyle = '#334866';
        ctx.fillRect(112, 240, 26, 210);
        ctx.fillStyle = '#8FB0DB';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(138, 240);
        ctx.lineTo(138 + openW, 250);
        ctx.lineTo(138 + openW, 444);
        ctx.lineTo(138, 450);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // Solid, crisp living hallway (100% opaque — ZERO ghost transparency!)
    // True 1-point perspective corridor walking: eye-lines stay aligned near vpY=292
    // as walkers travel straight forward toward the camera or away toward the EXIT doors!
    const drawDepthHallWalker = (cfg: {
      phaseOffset: number;
      speed: number;
      laneXBack: number;
      laneXFront: number;
      dir: 'forward' | 'away';
      hair: string;
      skin: string;
      shirt: string;
      pants: string;
      bag: string;
      style: 'hijab' | 'braids' | 'curly' | 'bob' | 'boy-fade' | 'ponytail';
      glasses?: boolean;
      holding?: 'book' | 'phone' | 'cup' | 'none';
      yBack?: number;
      yFront?: number;
      vpY?: number;
    }) => {
      const raw = (t * cfg.speed + cfg.phaseOffset) % 1;
      const p = cfg.dir === 'forward' ? raw : 1 - raw;
      // Exponential perspective curve so walkers move naturally slower far back and accelerate smoothly closer to camera
      const persp = Math.pow(p, 1.45);
      const yBack = cfg.yBack ?? 478;
      const yFront = cfg.yFront ?? 672;
      const vpY = cfg.vpY ?? 292;
      const wx = cfg.laneXBack + (cfg.laneXFront - cfg.laneXBack) * persp;
      const wy = yBack + (yFront - yBack) * persp;
      // Lock eye-line to horizon vpY = 292 (eyeY = y - 415 * scale) for genuine film perspective!
      const ws = Math.max(0.42, Math.min(0.86, (wy - vpY) / 415));
      const wp = t * (cfg.dir === 'forward' ? 6.2 : 5.6) + cfg.phaseOffset * 12;
      const bob = -Math.abs(Math.sin(wp)) * (2.8 + persp * 4.2);

      // Zero transparency fading! Walkers stay 100% solid opaque inside the hallway corridor.
      ctx.save();
      ctx.globalAlpha = baseAlpha;
      drawClassmate(ctx, wx, wy + bob, ws, {
        hair: cfg.hair,
        skin: cfg.skin,
        shirt: cfg.shirt,
        pants: cfg.pants,
        bag: cfg.bag,
        style: cfg.style,
        glasses: cfg.glasses,
        holding: cfg.holding,
        facing: cfg.dir === 'away' ? 'back' : 'front',
        expr: cfg.holding === 'phone' ? 'thoughtful' : 'neutral',
        walkPhase: wp,
        walkAmp: 0.92,
      });
      ctx.restore();
    };

    // Sort walkers by floor depth (back-to-front painter's order) so closer students always overlap farther ones cleanly
    const drawSortedWalkers = (
      walkers: Parameters<typeof drawDepthHallWalker>[0][]
    ) => {
      const withY = walkers.map((cfg) => {
        const raw = (t * cfg.speed + cfg.phaseOffset) % 1;
        const p = cfg.dir === 'forward' ? raw : 1 - raw;
        const persp = Math.pow(p, 1.45);
        const yBack = cfg.yBack ?? 478;
        const yFront = cfg.yFront ?? 672;
        return { cfg, wy: yBack + (yFront - yBack) * persp };
      });
      withY.sort((a, b) => a.wy - b.wy);
      withY.forEach((item) => drawDepthHallWalker(item.cfg));
    };

    ctx.save();
    ctx.globalAlpha = baseAlpha;
    if (bg === 'hallway-perspective' || bg === 'hallway-lockers') {
      // Far-back-to-near corridor aisle traffic (stays cleanly inside the tiled floor between the blue lockers!)
      drawSortedWalkers([
        {
          phaseOffset: 0.14,
          speed: 0.088,
          laneXBack: 612,
          laneXFront: 405,
          dir: 'forward',
          hair: '#3A241E',
          skin: '#D69B78',
          shirt: '#7DA8CE',
          pants: '#4A5B72',
          bag: '#E69EB5',
          style: 'ponytail',
          holding: 'book',
        },
        {
          phaseOffset: 0.58,
          speed: 0.078,
          laneXBack: 668,
          laneXFront: 880,
          dir: 'forward',
          hair: '#1E1A22',
          skin: '#F0C8AE',
          shirt: '#E8A878',
          pants: '#4F5A6E',
          bag: '#5D8768',
          style: 'boy-fade',
          glasses: true,
          holding: 'cup',
        },
        {
          phaseOffset: 0.34,
          speed: 0.072,
          laneXBack: 626,
          laneXFront: 472,
          dir: 'away',
          hair: '#2D1E1E',
          skin: '#9C684C',
          shirt: '#9D88C9',
          pants: '#465266',
          bag: '#F2C14E',
          style: 'curly',
        },
        {
          phaseOffset: 0.80,
          speed: 0.076,
          laneXBack: 656,
          laneXFront: 805,
          dir: 'away',
          hair: '#523426',
          skin: '#EBC2A4',
          shirt: '#6EB08A',
          pants: '#516278',
          bag: '#D985A7',
          style: 'bob',
        },
      ]);
      // Solid opaque students standing right at their own outer lockers (never blocking the center walkway!)
      drawBgStudents(ctx, [
        { x: 162, y: 662, s: 0.82, shirt: '#C99CE0', hair: '#3B2823', skin: '#E8B899', bag: '#5B84B8', style: 'curly', facing: 'back', expr: 'write' },
        { x: 298, y: 646, s: 0.74, shirt: '#86A4C8', hair: '#231A1D', skin: '#D49E7E', bag: '#7E9E72', style: 'boy-fade', expr: 'write', holding: 'book' },
        { x: 984, y: 646, s: 0.74, shirt: '#E5BF8A', hair: '#452E24', skin: '#C48A6A', bag: '#6B88A8', style: 'braids', facing: 'back', expr: 'strap' },
        { x: 1118, y: 664, s: 0.84, shirt: '#E5946B', hair: '#5E4B8B', skin: '#A66F52', bag: '#F2C14E', style: 'hijab', expr: 'write', holding: 'phone', glasses: true },
      ], t);
    } else if (bg === 'hallway-angle-left') {
      drawSortedWalkers([
        {
          phaseOffset: 0.2,
          speed: 0.082,
          laneXBack: 420,
          laneXFront: 245,
          dir: 'forward',
          hair: '#3B2823',
          skin: '#EBC2A4',
          shirt: '#7DA8CE',
          pants: '#4A5B72',
          bag: '#F2A2B8',
          style: 'bob',
          holding: 'book',
          yBack: 500,
          yFront: 668,
        },
        {
          phaseOffset: 0.7,
          speed: 0.074,
          laneXBack: 430,
          laneXFront: 345,
          dir: 'away',
          hair: '#241B1E',
          skin: '#B57B5D',
          shirt: '#E8A87C',
          pants: '#516278',
          bag: '#5D8768',
          style: 'boy-fade',
          yBack: 500,
          yFront: 668,
        },
      ]);
      drawBgStudents(ctx, [
        { x: 158, y: 660, s: 0.82, shirt: '#8C7EC4', hair: '#5E4B8B', skin: '#9E6B50', style: 'hijab', facing: 'back', expr: 'write' },
        { x: 318, y: 650, s: 0.76, shirt: '#7CB894', hair: '#231A1D', skin: '#D49E7E', style: 'boy-fade', expr: 'strap', holding: 'phone', glasses: true },
        { x: 1110, y: 656, s: 0.78, shirt: '#F2CC8A', hair: '#3B2822', skin: '#E8B899', style: 'ponytail', expr: 'write', holding: 'book' },
      ], t);
    } else if (bg === 'hallway-angle-right') {
      drawSortedWalkers([
        {
          phaseOffset: 0.15,
          speed: 0.08,
          laneXBack: 820,
          laneXFront: 1060,
          dir: 'forward',
          hair: '#20191C',
          skin: '#F0C8AE',
          shirt: '#8AC4A0',
          pants: '#4A5B72',
          bag: '#B8A2DC',
          style: 'curly',
          holding: 'cup',
          yBack: 500,
          yFront: 668,
        },
        {
          phaseOffset: 0.65,
          speed: 0.075,
          laneXBack: 860,
          laneXFront: 970,
          dir: 'away',
          hair: '#402B26',
          skin: '#D69B78',
          shirt: '#EFA4BC',
          pants: '#516278',
          bag: '#6B88A8',
          style: 'ponytail',
          yBack: 500,
          yFront: 668,
        },
      ]);
      drawBgStudents(ctx, [
        { x: 174, y: 656, s: 0.78, shirt: '#86A8D4', hair: '#231A1D', skin: '#C48A6A', style: 'boy-fade', expr: 'write', holding: 'book' },
        { x: 960, y: 660, s: 0.80, shirt: '#F2C14E', hair: '#1E1B24', skin: '#EBC2A6', bag: '#5C8258', style: 'bob', facing: 'back', expr: 'write' },
        { x: 1110, y: 658, s: 0.82, shirt: '#C98BB8', hair: '#3B2822', skin: '#8F5E46', style: 'curly', expr: 'write', holding: 'phone' },
      ], t);
    }
    ctx.restore();
  } else if (bg === 'lunch-table') {
    // Student walking softly across the back aisle carrying a lunch tray (natural teen scale!)
    const traySpan = 1480;
    const trayX = ((t * 50 + 380) % traySpan) - 100;
    const trayPhase = t * 5.6;
    const trayBob = -Math.abs(Math.sin(trayPhase)) * 4.0;
    ctx.save();
    ctx.globalAlpha = baseAlpha;
    drawClassmate(ctx, trayX, 608 + trayBob, 0.72, {
      hair: '#3A241E',
      skin: '#D69B78',
      shirt: '#99BFE2',
      pants: '#516278',
      bag: '#E69EB5',
      style: 'ponytail',
      expr: 'neutral',
      walkPhase: trayPhase,
      walkAmp: 0.78,
    });
    // Crisp school lunch tray & milk carton carried right in front!
    rr(ctx, trayX - 28, 492 + trayBob, 66, 12, 4, '#F5A9C4', true, 1.8);
    rr(ctx, trayX - 12, 474 + trayBob, 16, 18, 3, '#FFF5F8', true, 1.5);
    rr(ctx, trayX + 12, 480 + trayBob, 16, 12, 3, '#FFE0A3', true, 1.5);
    ctx.restore();

    // Live animated cafeteria friends sipping drinks, reading, chatting & scrolling phones!
    ctx.save();
    ctx.globalAlpha = baseAlpha;
    drawBgStudents(ctx, [
      { x: 205, y: 638, s: 0.82, shirt: '#F2A2B8', hair: '#2D1F22', skin: '#D49E7E', style: 'bob', expr: 'chat', holding: 'cup' },
      { x: 1065, y: 638, s: 0.82, shirt: '#F7C96B', hair: '#3B2823', skin: '#F0C8AE', style: 'ponytail', expr: 'chat', holding: 'phone', glasses: true },
    ], t);
    ctx.restore();
    if (!blurred) {
      const shimmer = 0.08 + Math.sin(t * 0.85) * 0.025;
      ctx.fillStyle = `rgba(255, 244, 210, ${shimmer})`;
      ctx.beginPath();
      ctx.moveTo(120, 0);
      ctx.lineTo(420, 0);
      ctx.lineTo(740, 720);
      ctx.lineTo(310, 720);
      ctx.closePath();
      ctx.fill();
    }
  } else if (bg === 'front-door' || bg === 'kitchen' || bg === 'kitchen-angle' || bg === 'bedroom-desk' || bg === 'bedroom-closet') {
    const drift = Math.sin(t * 0.65) * 28;
    const beamA = blurred ? 0.06 : 0.11;
    const lg = ctx.createLinearGradient(140 + drift, 0, 780 + drift, 720);
    lg.addColorStop(0, `rgba(255, 244, 204, ${beamA})`);
    lg.addColorStop(1, 'rgba(255, 244, 204, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(180 + drift, 0);
    ctx.lineTo(490 + drift, 0);
    ctx.lineTo(940 + drift, 720);
    ctx.lineTo(520 + drift, 720);
    ctx.closePath();
    ctx.fill();
  } else if (bg === 'classroom-harsh') {
    // Live Period 1 classmates in varied everyday outfits, busy with their OWN work/conversations (NOT staring at Momo & Becca!)
    ctx.save();
    ctx.globalAlpha = baseAlpha;
    drawBgStudents(ctx, [
      { x: 162, y: 634, s: 0.82, shirt: '#E07D73', pants: '#3B4C66', hair: '#2A1F1D', skin: '#EBC2A4', style: 'boy-fade', expr: 'write', holding: 'book', flip: false, lookDir: 'down' },
      { x: 292, y: 626, s: 0.78, shirt: '#E8B858', pants: '#4A5D4E', hair: '#402B26', skin: '#D69B78', style: 'ponytail', expr: 'whisper', holding: 'phone', flip: true, lookDir: 'left' },
      { x: 970, y: 626, s: 0.78, shirt: '#5DA6A8', pants: '#454F63', hair: '#20191C', skin: '#F0C8AE', style: 'bob', expr: 'write', holding: 'book', flip: false, lookDir: 'down' },
      { x: 1102, y: 634, s: 0.82, shirt: '#B57BA6', pants: '#6E5B4E', hair: '#3B2823', skin: '#C48A6A', style: 'braids', expr: 'write', holding: 'phone', glasses: true, flip: true, lookDir: 'down' },
    ], t);
    ctx.restore();
    const flick = Math.sin(t * 17.3) > 0.94 ? 0.055 : 0.015;
    ctx.fillStyle = `rgba(218, 232, 185, ${flick})`;
    ctx.fillRect(0, 0, 1280, 720);
  } else if (bg === 'classroom-glow') {
    ctx.save();
    ctx.globalAlpha = baseAlpha;
    drawBgStudents(ctx, [
      { x: 162, y: 638, s: 0.84, shirt: '#F7B5C8', hair: '#2D2024', skin: '#9E6B50', style: 'curly', expr: 'whisper' },
      { x: 294, y: 628, s: 0.78, shirt: '#95C7E8', hair: '#1E1A22', skin: '#F0C8AE', style: 'boy-fade', expr: 'write', holding: 'book' },
      { x: 975, y: 630, s: 0.78, shirt: '#F2CC8A', hair: '#3B2823', skin: '#D49E7E', style: 'bob', expr: 'clock' },
      { x: 1106, y: 640, s: 0.84, shirt: '#85C7B2', hair: '#4A2F26', skin: '#EBC2A4', style: 'ponytail', expr: 'smile', holding: 'book', glasses: true },
    ], t);
    ctx.restore();
    const beamA = blurred ? 0.06 : 0.13;
    const drift = Math.sin(t * 0.55) * 20;
    ctx.fillStyle = `rgba(255, 236, 178, ${beamA})`;
    ctx.beginPath();
    ctx.moveTo(760 + drift, 0);
    ctx.lineTo(1160 + drift, 0);
    ctx.lineTo(860 + drift, 720);
    ctx.lineTo(390 + drift, 720);
    ctx.closePath();
    ctx.fill();
  } else if (bg === 'classroom-angle') {
    ctx.save();
    ctx.globalAlpha = baseAlpha;
    drawBgStudents(ctx, [
      { x: 166, y: 636, s: 0.82, shirt: '#8CB8D9', hair: '#3B2823', skin: '#EBC2A4', style: 'bob', expr: 'write', holding: 'book', glasses: true },
      { x: 296, y: 628, s: 0.76, shirt: '#F5C469', hair: '#2D1E1E', skin: '#9C684C', style: 'boy-fade', expr: 'clock' },
      { x: 972, y: 628, s: 0.76, shirt: '#A4D4B0', hair: '#523426', skin: '#F0C8AE', style: 'ponytail', expr: 'whisper' },
      { x: 1104, y: 632, s: 0.8, shirt: '#EFA4BC', hair: '#241B1E', skin: '#C48A6A', style: 'hijab', expr: 'whisper' },
    ], t);
    ctx.restore();
  } else if (bg === 'library') {
    // Cozy warm diagonal sunbeam through arched library window + solid reading students!
    const g = ctx.createLinearGradient(540, 80, 760, 620);
    g.addColorStop(0, 'rgba(255, 242, 198, 0.22)');
    g.addColorStop(1, 'rgba(255, 242, 198, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(520, 100);
    ctx.lineTo(760, 100);
    ctx.lineTo(940, 720);
    ctx.lineTo(360, 720);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.globalAlpha = baseAlpha;
    drawBgStudents(ctx, [
      { x: 185, y: 640, s: 0.78, shirt: '#D97B8C', pants: '#44566E', hair: '#452E24', skin: '#E9BC9E', style: 'bob', expr: 'write', holding: 'book', glasses: true, flip: false, lookDir: 'down' },
      { x: 302, y: 598, s: 0.70, shirt: '#6BA384', pants: '#5C4D40', hair: '#231A1D', skin: '#D69B78', style: 'boy-fade', facing: 'back', bag: '#D9A75A' },
      { x: 1052, y: 642, s: 0.78, shirt: '#E0A85E', pants: '#48596B', hair: '#2B2230', skin: '#B58062', style: 'braids', expr: 'write', holding: 'book', flip: true, lookDir: 'down' },
      { x: 1146, y: 598, s: 0.70, shirt: '#8596D4', pants: '#4E4458', hair: '#3E2723', skin: '#F0C8AE', style: 'ponytail', facing: 'back', bag: '#E68FA8' },
    ], t);
    ctx.restore();
  } else if (bg === 'school-doors-rain') {
    // Live falling rain streaks clipped cleanly inside the double glass exit doors!
    ctx.save();
    ctx.beginPath();
    ctx.rect(312, 88, 656, 426);
    ctx.clip();
    ctx.strokeStyle = 'rgba(224, 240, 255, 0.52)';
    ctx.lineWidth = 2.0;
    for (let i = 0; i < 42; i++) {
      const seed = i * 71.3;
      const rx = 312 + ((seed * 19.3 - t * 48) % 660 + 660) % 660;
      const ry = 88 + ((seed * 11.7 + t * 340 + (i % 5) * 40) % 430);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 8, ry + 26);
      ctx.stroke();
    }
    // Gentle expanding ripple rings in outside puddle
    const rip = (t * 0.9) % 1;
    ctx.strokeStyle = `rgba(225, 242, 255, ${(1 - rip) * 0.45})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(580, 456, 12 + rip * 44, 3 + rip * 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    const rip2 = ((t + 0.5) * 0.9) % 1;
    ctx.strokeStyle = `rgba(225, 242, 255, ${(1 - rip2) * 0.4})`;
    ctx.beginPath();
    ctx.ellipse(710, 452, 10 + rip2 * 36, 2.5 + rip2 * 7, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Two properly scaled distant students in varied outfits minding their own business beside the doors
    ctx.save();
    ctx.globalAlpha = baseAlpha;
    drawBgStudents(ctx, [
      { x: 215, y: 644, s: 0.76, shirt: '#E08A78', pants: '#3E4E66', hair: '#2D2124', skin: '#EBC2A4', style: 'ponytail', expr: 'strap', holding: 'phone', flip: false, lookDir: 'down' },
      { x: 1062, y: 644, s: 0.76, shirt: '#6AA88B', pants: '#4A5264', hair: '#3B2820', skin: '#B57B5D', style: 'boy-fade', expr: 'write', holding: 'phone', flip: true, lookDir: 'down' },
    ], t);
    ctx.restore();
  } else if (bg === 'school-steps-sunlit') {
    // Golden Friday morning sunbeams drifting softly across the brick school steps!
    const drift = Math.sin(t * 0.35) * 24;
    const beam = ctx.createLinearGradient(220 + drift, 0, 740 + drift, 700);
    beam.addColorStop(0, 'rgba(255, 244, 185, 0.28)');
    beam.addColorStop(1, 'rgba(255, 244, 185, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(140 + drift, 0);
    ctx.lineTo(440 + drift, 0);
    ctx.lineTo(960 + drift, 720);
    ctx.lineTo(520 + drift, 720);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.globalAlpha = baseAlpha;
    drawBgStudents(ctx, [
      { x: 236, y: 638, s: 0.76, shirt: '#EFA4B8', hair: '#3D2722', skin: '#F0C6A8', style: 'bob', expr: 'chat' },
      { x: 1044, y: 640, s: 0.76, shirt: '#88AEDE', hair: '#5A3A28', skin: '#EBC2A4', style: 'boy-fade', expr: 'strap', holding: 'book' },
    ], t);
    ctx.restore();
  } else if (bg === 'boba-cafe') {
    // Cozy ambient neon sign pulse (foreground features the full-sized 5-girl teen friend group!)
    const pulse = 0.045 + 0.025 * Math.sin(t * 2.4);
    ctx.fillStyle = `rgba(255, 110, 178, ${pulse})`;
    ctx.fillRect(360, 26, 560, 108);
  } else if (bg === 'roller-rink') {
    // Soft dreamy pastel floating bokeh orbs & gentle sign shimmer (NO dark disco beams or tiny side girls!)
    ctx.save();
    [
      [290, 180, 26, 'rgba(255, 198, 224, 0.28)'],
      [480, 110, 18, 'rgba(255, 240, 186, 0.30)'],
      [790, 125, 22, 'rgba(186, 236, 228, 0.28)'],
      [980, 190, 28, 'rgba(220, 198, 255, 0.26)'],
    ].forEach(([bx, by, br, col], i) => {
      const oy = Math.sin(t * 1.1 + i * 1.7) * 9;
      ctx.fillStyle = col as string;
      ctx.beginPath();
      ctx.arc(bx as number, (by as number) + oy, br as number, 0, Math.PI * 2);
      ctx.fill();
    });
    const pulse = 0.05 + 0.03 * Math.sin(t * 2.2);
    ctx.fillStyle = `rgba(255, 148, 198, ${pulse})`;
    ctx.beginPath();
    ctx.roundRect(428, 108, 424, 76, 36);
    ctx.fill();
    ctx.restore();
  } else if (bg === 'auditorium-stage') {
    // Warm golden stage spotlight beams!
    const drift = Math.sin(t * 0.45) * 18;
    const beam = ctx.createLinearGradient(0, 40, 0, 720);
    beam.addColorStop(0, 'rgba(255, 244, 198, 0.24)');
    beam.addColorStop(1, 'rgba(255, 244, 198, 0.02)');
    ctx.fillStyle = beam;
    [390, 890].forEach((bx) => {
      ctx.beginPath();
      ctx.moveTo(bx - 30, 44);
      ctx.lineTo(bx + 30, 44);
      ctx.lineTo(bx + 190 + drift, 720);
      ctx.lineTo(bx - 190 + drift, 720);
      ctx.closePath();
      ctx.fill();
    });
    // Keep stage wings clean so all on-screen girls are full-sized teen peers (no tiny painted figures!)
  } else if (bg === 'pizza-diner') {
    // Public Friday night pizza diner: real customers eating & glancing over at side booths + passing server!
    ctx.save();
    ctx.globalAlpha = baseAlpha;
    drawBgStudents(ctx, [
      // Left booth couple eating & looking toward center table
      { x: 94, y: 586, s: 0.72, shirt: '#6C9CD4', hair: '#2D1E1E', skin: '#EBC2A4', style: 'boy-fade', expr: 'chat', holding: 'cup', lookDir: 'right' },
      { x: 186, y: 586, s: 0.72, shirt: '#F29BB2', hair: '#3B2822', skin: '#C48A6A', style: 'ponytail', expr: 'clock', lookDir: 'right', flip: true },
      // Right booth diners sipping sodas & reacting awkwardly
      { x: 1094, y: 586, s: 0.72, shirt: '#85C4A0', hair: '#241B1E', skin: '#F0C8AE', style: 'bob', expr: 'whisper', lookDir: 'left' },
      { x: 1188, y: 586, s: 0.72, shirt: '#E5A86E', hair: '#3A241E', skin: '#9E6B50', style: 'boy-fade', expr: 'chat', holding: 'cup', lookDir: 'left', flip: true },
    ], t);
    // Friendly server walking gently past the back aisle carrying a round pizza tray
    const srvSpan = 1420;
    const srvX = ((t * 36 + 220) % srvSpan) - 70;
    const srvPhase = t * 4.8;
    const srvBob = -Math.abs(Math.sin(srvPhase)) * 3.0;
    drawClassmate(ctx, srvX, 558 + srvBob, 0.62, {
      hair: '#4A2F26',
      skin: '#E8B899',
      shirt: '#C94C5F',
      pants: '#2F2633',
      bag: '#FFFFFF',
      style: 'ponytail',
      expr: 'sweet',
      walkPhase: srvPhase,
      walkAmp: 0.72,
    });
    // Round silver pizza tray balanced on server's hand
    ctx.fillStyle = '#E0E4EC';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(srvX + 18, 466 + srvBob, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFDA6B';
    ctx.beginPath();
    ctx.ellipse(srvX + 18, 464 + srvBob, 18, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Soft warm neon diner glow
    ctx.save();
    const glow = 0.06 + 0.03 * Math.sin(t * 2.0);
    ctx.fillStyle = `rgba(255, 198, 138, ${glow})`;
    ctx.fillRect(0, 0, 1280, 720);
    ctx.restore();
  } else if (bg === 'school-courtyard') {
    // Lively high school courtyard: students chatting by benches + strolling behind the railing!
    ctx.save();
    ctx.globalAlpha = baseAlpha;
    const strollX = ((t * 32 + 540) % 1460) - 90;
    const strollPhase = t * 4.6;
    drawClassmate(ctx, strollX, 548 - Math.abs(Math.sin(strollPhase)) * 2.6, 0.58, {
      hair: '#2B2230',
      skin: '#C48A6A',
      shirt: '#E08A78',
      pants: '#44566E',
      bag: '#F2C14E',
      style: 'curly',
      expr: 'neutral',
      walkPhase: strollPhase,
      walkAmp: 0.72,
    });
    const stroll2X = 1360 - ((t * 26 + 180) % 1460);
    drawClassmate(ctx, stroll2X, 546 - Math.abs(Math.sin(strollPhase + 1.5)) * 2.4, 0.56, {
      hair: '#452E24',
      skin: '#F0C8AE',
      shirt: '#7DA8CE',
      pants: '#4A5B72',
      bag: '#85C7B2',
      style: 'boy-fade',
      expr: 'thoughtful',
      holding: 'book',
      walkPhase: strollPhase + 1.5,
      walkAmp: 0.68,
    });
    drawBgStudents(ctx, [
      { x: 148, y: 604, s: 0.70, shirt: '#F2A2B8', hair: '#3D2722', skin: '#EBC2A4', style: 'bob', expr: 'chat', holding: 'cup' },
      { x: 248, y: 604, s: 0.70, shirt: '#86C4A2', hair: '#1E1A22', skin: '#9E6B50', style: 'boy-fade', expr: 'smile', glasses: true, flip: true },
      { x: 1032, y: 604, s: 0.70, shirt: '#F5C469', hair: '#2D1E1E', skin: '#D49E7E', style: 'braids', expr: 'chat', holding: 'phone' },
      { x: 1136, y: 604, s: 0.70, shirt: '#9D88C9', hair: '#3B2823', skin: '#F0C8AE', style: 'ponytail', expr: 'whisper', flip: true },
    ], t);
    ctx.restore();
    // Soft dappled afternoon sunlight drifting over courtyard railing
    const drift = Math.sin(t * 0.4) * 20;
    const beam = ctx.createLinearGradient(200 + drift, 0, 740 + drift, 700);
    beam.addColorStop(0, 'rgba(255, 248, 204, 0.22)');
    beam.addColorStop(1, 'rgba(255, 248, 204, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(160 + drift, 0);
    ctx.lineTo(520 + drift, 0);
    ctx.lineTo(940 + drift, 720);
    ctx.lineTo(480 + drift, 720);
    ctx.closePath();
    ctx.fill();
  } else if (bg === 'cafeteria-busy') {
    // Busy Monday cafeteria: students passing with trays & seated background chatter!
    ctx.save();
    ctx.globalAlpha = baseAlpha;
    const cafeSpan = 1480;
    const walkerX = ((t * 44 + 260) % cafeSpan) - 100;
    const wp = t * 5.0;
    const wb = -Math.abs(Math.sin(wp)) * 3.0;
    drawClassmate(ctx, walkerX, 558 + wb, 0.62, {
      hair: '#3A241E',
      skin: '#D69B78',
      shirt: '#99BFE2',
      pants: '#516278',
      bag: '#E69EB5',
      style: 'ponytail',
      expr: 'neutral',
      walkPhase: wp,
      walkAmp: 0.72,
    });
    rr(ctx, walkerX - 24, 462 + wb, 56, 10, 4, '#F5A9C4', true, 1.5);
    drawBgStudents(ctx, [
      { x: 140, y: 582, s: 0.68, shirt: '#F2A2B8', hair: '#2D1F22', skin: '#EBC2A4', style: 'bob', expr: 'chat', holding: 'cup' },
      { x: 356, y: 580, s: 0.66, shirt: '#85C7B2', hair: '#231A1D', skin: '#9E6B50', style: 'boy-fade', expr: 'smile', glasses: true },
      { x: 924, y: 580, s: 0.66, shirt: '#F7C96B', hair: '#3B2823', skin: '#F0C8AE', style: 'ponytail', expr: 'chat', holding: 'phone' },
      { x: 1146, y: 582, s: 0.68, shirt: '#B589D6', hair: '#241B1E', skin: '#C48A6A', style: 'hijab', expr: 'whisper', flip: true },
    ], t);
    ctx.restore();
    // Subtle sunlit cafeteria window shimmer
    ctx.save();
    const shimmer = 0.05 + 0.03 * Math.sin(t * 1.4);
    ctx.fillStyle = `rgba(255, 246, 214, ${shimmer})`;
    ctx.fillRect(0, 0, 1280, 320);
    ctx.restore();
  } else if (bg === 'bedroom-desk-sunset') {
    // Warm golden-rose sunset rays streaming into Momo's bedroom!
    const pulse = 0.22 + 0.05 * Math.sin(t * 0.8);
    const rg = ctx.createRadialGradient(640, 290, 40, 640, 320, 620);
    rg.addColorStop(0, `rgba(255, 224, 152, ${pulse})`);
    rg.addColorStop(1, 'rgba(255, 160, 148, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 1280, 720);
  } else if (bg === 'flashback-crowd') {
    // Dramatic shadowed classmates glancing sideways in flashback!
    ctx.save();
    ctx.globalAlpha = 0.42;
    drawBgStudents(ctx, [
      { x: 165, y: 650, s: 0.82, shirt: '#4B3242', hair: '#1E121B', skin: '#9E7B86', style: 'bob', expr: 'clock', lookDir: 'right' },
      { x: 1115, y: 650, s: 0.82, shirt: '#4B3242', hair: '#1E121B', skin: '#9E7B86', style: 'ponytail', expr: 'clock', lookDir: 'left', flip: true },
    ], t);
    ctx.restore();
  }

  ctx.restore();
}

// Smooth cinema lens radial vignette + gentle side framing to keep focus dead-center
export function drawVignette(
  ctx: CanvasRenderingContext2D,
  mode: 'soft' | 'warm' | 'cool' | 'dramatic' | 'glow' = 'soft'
) {
  ctx.save();
  const rg = ctx.createRadialGradient(640, 345, 245, 640, 360, 810);
  rg.addColorStop(0, 'rgba(0, 0, 0, 0)');
  if (mode === 'dramatic') {
    rg.addColorStop(0.68, 'rgba(180, 24, 82, 0.09)');
    rg.addColorStop(1, 'rgba(72, 10, 40, 0.44)');
  } else if (mode === 'cool') {
    rg.addColorStop(0.68, 'rgba(42, 58, 78, 0.09)');
    rg.addColorStop(1, 'rgba(24, 34, 52, 0.38)');
  } else if (mode === 'glow') {
    rg.addColorStop(0.7, 'rgba(255, 224, 150, 0.04)');
    rg.addColorStop(1, 'rgba(130, 74, 88, 0.24)');
  } else if (mode === 'warm') {
    rg.addColorStop(0.7, 'rgba(64, 32, 34, 0.05)');
    rg.addColorStop(1, 'rgba(46, 22, 28, 0.29)');
  } else {
    rg.addColorStop(0.72, 'rgba(32, 18, 28, 0.04)');
    rg.addColorStop(1, 'rgba(32, 18, 28, 0.24)');
  }
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 1280, 720);

  // Subtle vertical side-edge cinema softness (like modern animated storytime framing)
  const leftG = ctx.createLinearGradient(0, 0, 110, 0);
  leftG.addColorStop(0, 'rgba(26, 18, 28, 0.16)');
  leftG.addColorStop(1, 'rgba(26, 18, 28, 0)');
  ctx.fillStyle = leftG;
  ctx.fillRect(0, 0, 110, 720);

  const rightG = ctx.createLinearGradient(1170, 0, 1280, 0);
  rightG.addColorStop(0, 'rgba(26, 18, 28, 0)');
  rightG.addColorStop(1, 'rgba(26, 18, 28, 0.16)');
  ctx.fillStyle = rightG;
  ctx.fillRect(1170, 0, 110, 720);
  ctx.restore();
}

// ── Foreground Depth Layer (drawn AFTER characters for true 3-layer movie staging!) ──
export function drawForeground(
  ctx: CanvasRenderingContext2D,
  fg: ForegroundId | undefined,
  t: number
) {
  if (!fg || fg === 'none') return;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (fg === 'classroom-desk') {
    // Angled foreground student desks flanking + hero center desk with spiral notebook & pencil!
    const drawSchoolDesk = (x: number, y: number, w: number, h: number, main = false) => {
      // Soft contact shadow falling forward
      ctx.fillStyle = 'rgba(38, 28, 24, 0.22)';
      ctx.beginPath();
      ctx.roundRect(x - 10, y + 8, w + 20, h + 16, 14);
      ctx.fill();
      // Open metal desk legs + slim apron so seated legs & shoes clearly show underneath!
      rr(ctx, x + 28, y + 36, 16, h + 12, 4, '#5E6874', true, 2.6);
      rr(ctx, x + w - 44, y + 36, 16, h + 12, 4, '#5E6874', true, 2.6);
      rr(ctx, x + 22, y + 34, w - 44, 24, 5, '#6B747E', true, 2.6);
      // Warm beveled wood desk surface
      const wg = ctx.createLinearGradient(0, y, 0, y + 40);
      wg.addColorStop(0, main ? '#E2BC8E' : '#CEAA80');
      wg.addColorStop(1, main ? '#C49A6E' : '#B58D64');
      ctx.beginPath();
      ctx.moveTo(x + 28, y);
      ctx.lineTo(x + w - 28, y);
      ctx.lineTo(x + w, y + 36);
      ctx.lineTo(x, y + 36);
      ctx.closePath();
      ctx.fillStyle = wg;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.stroke();
      // Front edge bevel highlight
      rr(ctx, x, y + 32, w, 16, 6, '#B88D60', true, 2.8);
    };

    // Flanking classmate desks
    drawSchoolDesk(-90, 512, 340, 210, false);
    drawSchoolDesk(1030, 512, 340, 210, false);
    // Hero foreground desk right in front of seated Momo!
    drawSchoolDesk(356, 488, 568, 232, true);

    // Open spiral notebook on Momo's desk
    ctx.save();
    ctx.translate(546, 482);
    ctx.rotate(-0.04);
    rr(ctx, -68, -12, 136, 38, 6, '#FFFDF7', true, 2.5);
    ctx.strokeStyle = '#9DB8CF';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(0, 24);
    ctx.moveTo(-54, 0);
    ctx.lineTo(-14, 0);
    ctx.moveTo(-54, 10);
    ctx.lineTo(-14, 10);
    ctx.moveTo(14, 0);
    ctx.lineTo(54, 0);
    ctx.moveTo(14, 10);
    ctx.lineTo(44, 10);
    ctx.stroke();
    // spiral wire rings
    ctx.fillStyle = '#4B5563';
    for (let i = -3; i <= 3; i++) {
      ctx.fillRect(-3, i * 4 + 4, 6, 2.2);
    }
    ctx.restore();

    // Yellow pencil resting neatly beside notebook
    ctx.save();
    ctx.translate(716, 496);
    ctx.rotate(0.14);
    rr(ctx, -42, -5, 76, 10, 3, '#FFD447', true, 2.2);
    rr(ctx, -50, -5, 10, 10, 3, '#F58FB5', true, 2.2);
    ctx.fillStyle = '#F2D2B0';
    ctx.beginPath();
    ctx.moveTo(34, -5);
    ctx.lineTo(48, 0);
    ctx.lineTo(34, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Pastel pencil pouch
    rr(ctx, 768, 474, 96, 26, 11, '#F7BBD0', true, 2.5);
    ctx.fillStyle = '#D985A7';
    ctx.fillRect(776, 480, 80, 5);
  } else if (fg === 'cafeteria-table') {
    // Full-width warm oak lunch table spanning across bottom-middle foreground in front of seated Momo & Tori!
    const ty = 486;
    // Soft ambient shadow cast onto seated laps
    ctx.fillStyle = 'rgba(42, 24, 28, 0.22)';
    ctx.fillRect(100, ty + 8, 1080, 26);
    // Table open slim legs + thin apron beam so Momo's & Tori's seated legs & sneakers clearly show underneath!
    rr(ctx, 204, ty + 48, 28, 205, 6, '#7E8794', true, 2.8);
    rr(ctx, 1048, ty + 48, 28, 205, 6, '#7E8794', true, 2.8);
    rr(ctx, 224, ty + 188, 832, 14, 5, '#697280', true, 2.4);
    rr(ctx, 144, ty + 44, 992, 26, 8, '#C79670', true, 3);
    // Table tabletop surface (perspective trapezoid!)
    const tg = ctx.createLinearGradient(0, ty, 0, ty + 48);
    tg.addColorStop(0, '#F5CFA8');
    tg.addColorStop(1, '#E2B389');
    ctx.beginPath();
    ctx.moveTo(212, ty);
    ctx.lineTo(1068, ty);
    ctx.lineTo(1148, ty + 48);
    ctx.lineTo(132, ty + 48);
    ctx.closePath();
    ctx.fillStyle = tg;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.stroke();
    // Front rounded bevel lip
    rr(ctx, 132, ty + 42, 1016, 20, 9, '#CE9B70', true, 2.8);

    // Momo's green school lunch tray (closer center-left!)
    rr(ctx, 376, ty + 6, 176, 26, 10, '#82C78E', true, 2.5);
    // Tori's blush pink tray (closer center-right!)
    rr(ctx, 728, ty + 6, 176, 26, 10, '#F7A8C4', true, 2.5);

    // Brown paper lunch bag between best friends
    rr(ctx, 560, ty - 42, 62, 58, 7, '#E4B584', true, 2.6);
    ctx.strokeStyle = '#BA8958';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(564, ty - 28);
    ctx.lineTo(618, ty - 28);
    ctx.stroke();
    // Cute heart sticker on bag
    ctx.fillStyle = '#E86A92';
    ctx.beginPath();
    ctx.arc(586, ty - 10, 5.5, 0, Math.PI * 2);
    ctx.arc(596, ty - 10, 5.5, 0, Math.PI * 2);
    ctx.moveTo(581, ty - 8);
    ctx.lineTo(591, ty + 4);
    ctx.lineTo(601, ty - 8);
    ctx.fill();

    // Strawberry milk carton between them
    rr(ctx, 628, ty - 38, 42, 58, 5, '#FFF5F8', true, 2.5);
    ctx.fillStyle = '#F58AB0';
    ctx.fillRect(630, ty - 14, 38, 24);
    ctx.beginPath();
    ctx.moveTo(628, ty - 38);
    ctx.lineTo(649, ty - 52);
    ctx.lineTo(670, ty - 38);
    ctx.closePath();
    ctx.fillStyle = '#F7BDD2';
    ctx.fill();
    ctx.stroke();

    // Shiny red apple on Tori's side
    ctx.fillStyle = '#E8536B';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(712, ty + 2, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.58)';
    ctx.beginPath();
    ctx.ellipse(706, ty - 4, 4, 7, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6EA863';
    ctx.beginPath();
    ctx.ellipse(720, ty - 16, 8, 4.5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Juice box on right tray
    rr(ctx, 882, ty - 28, 36, 46, 5, '#FFD966', true, 2.4);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(906, ty - 28);
    ctx.lineTo(916, ty - 44);
    ctx.stroke();
  } else if (fg === 'cafeteria-two-tables') {
    // TWO clearly separated lunch tables with an open walking aisle in the middle (x: 575..735)!
    const ty = 492;
    const drawLunchTable = (x: number, w: number, trayA: string, trayB: string, badge: string, badgeColor: string) => {
      ctx.fillStyle = 'rgba(42, 24, 28, 0.20)';
      ctx.fillRect(x - 6, ty + 8, w + 12, 22);
      // Metal frame legs
      rr(ctx, x + 32, ty + 46, 22, 196, 5, '#7E8794', true, 2.6);
      rr(ctx, x + w - 54, ty + 46, 22, 196, 5, '#7E8794', true, 2.6);
      rr(ctx, x + 44, ty + 182, w - 88, 12, 4, '#697280', true, 2.2);
      rr(ctx, x + 12, ty + 40, w - 24, 24, 7, '#C79670', true, 2.8);
      // Tabletop trapezoid
      const tg = ctx.createLinearGradient(0, ty, 0, ty + 44);
      tg.addColorStop(0, '#F5CFA8');
      tg.addColorStop(1, '#E2B389');
      ctx.beginPath();
      ctx.moveTo(x + 22, ty);
      ctx.lineTo(x + w - 22, ty);
      ctx.lineTo(x + w, ty + 44);
      ctx.lineTo(x, ty + 44);
      ctx.closePath();
      ctx.fillStyle = tg;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.stroke();
      rr(ctx, x, ty + 38, w, 18, 8, '#CE9B70', true, 2.6);
      // Two trays on each table
      rr(ctx, x + 48, ty + 8, 146, 24, 9, trayA, true, 2.3);
      rr(ctx, x + w - 194, ty + 8, 146, 24, 9, trayB, true, 2.3);
      // Small subtle table number tag on front lip so separation reads instantly
      ctx.fillStyle = badgeColor;
      ctx.beginPath();
      ctx.roundRect(x + w / 2 - 44, ty + 40, 88, 14, 7);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badge, x + w / 2, ty + 47.5);
    };

    // Left Table A — Paige, Kendra & Janelle initially
    drawLunchTable(38, 536, '#E8C5F2', '#FFD6DF', 'TABLE A', '#A64D79');
    // Milk carton & apple on Table A
    rr(ctx, 274, ty - 34, 34, 48, 5, '#FFF5F8', true, 2.2);
    ctx.fillStyle = '#CE93D8';
    ctx.fillRect(276, ty - 14, 30, 18);

    // Right Table B — Momo & Tori (open seat waiting for Janelle!)
    drawLunchTable(726, 516, '#9AD9A7', '#F7A8C4', 'TABLE B', '#2F8C7E');
    // Brown bag & apple + juice box on Table B
    rr(ctx, 948, ty - 36, 50, 48, 6, '#E4B584', true, 2.3);
    ctx.fillStyle = '#E8536B';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(1022, ty + 4, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    rr(ctx, 1140, ty - 24, 30, 40, 4, '#FFD966', true, 2.2);
  } else if (fg === 'front-door-trim') {
    // Subtle dark blurred foreground doorframe + swaying indoor plant leaf silhouette for movie depth!
    const sway = Math.sin(t * 1.4) * 5;
    ctx.fillStyle = 'rgba(58, 32, 34, 0.32)';
    ctx.fillRect(0, 0, 34, 720);
    ctx.fillRect(1246, 0, 34, 720);
    // Soft foreground greenery leaves peeking bottom-right corner
    ctx.save();
    ctx.translate(1248, 636 + sway * 0.4);
    ctx.globalAlpha = 0.72;
    [
      [-34, -44, -0.6, 52, 22],
      [-58, -14, -0.25, 48, 20],
      [-28, 22, 0.2, 42, 18],
    ].forEach(([lx, ly, rot, rx, ry], i) => {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot + Math.sin(t * 1.3 + i) * 0.04);
      ctx.fillStyle = i % 2 === 0 ? '#4B774D' : '#3C623E';
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  } else if (fg === 'library-table') {
    // Cozy warm oak library study table in bottom foreground with stacked books & pastel sketchbook!
    const ty = 508;
    ctx.fillStyle = 'rgba(42, 26, 18, 0.18)';
    ctx.fillRect(100, ty + 8, 1080, 24);
    rr(ctx, 180, ty + 44, 24, 180, 6, '#704B30', true, 2.6);
    rr(ctx, 1076, ty + 44, 24, 180, 6, '#704B30', true, 2.6);
    const tg = ctx.createLinearGradient(0, ty, 0, ty + 44);
    tg.addColorStop(0, '#D4A87E');
    tg.addColorStop(1, '#B3845A');
    ctx.beginPath();
    ctx.moveTo(160, ty);
    ctx.lineTo(1120, ty);
    ctx.lineTo(1190, ty + 46);
    ctx.lineTo(90, ty + 46);
    ctx.closePath();
    ctx.fillStyle = tg;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
    rr(ctx, 90, ty + 42, 1100, 18, 8, '#9A6E47', true, 2.6);
    // Cute stack of colorful library books on right corner
    rr(ctx, 930, ty - 14, 140, 22, 5, '#5E88A8', true, 2.4);
    rr(ctx, 944, ty - 34, 118, 20, 5, '#D9A755', true, 2.4);
    rr(ctx, 960, ty - 50, 96, 16, 4, '#C97B63', true, 2.2);
  } else if (fg === 'boba-counter') {
    // Sleek marble-topped boba pickup counter with pastel cups!
    const ty = 528;
    rr(ctx, 0, ty + 20, 1280, 190, 0, '#FAF0E6', true, 3.2);
    rr(ctx, 0, ty, 1280, 28, 4, '#E8C5B0', true, 3.2);
    [220, 272, 1020].forEach((cx, i) => {
      rr(ctx, cx, ty - 38, 30, 42, 6, i === 1 ? '#C7F0D8' : '#FFD1E4', true, 2.6);
      ctx.strokeStyle = '#FF7FB0';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx + 15, ty - 38);
      ctx.lineTo(cx + 22, ty - 60);
      ctx.stroke();
    });
  } else if (fg === 'diner-booth') {
    // Classic red-and-cream retro pizza diner table with pizza tray & napkin dispenser!
    const ty = 508;
    rr(ctx, 130, ty, 1020, 38, 12, '#FFF7F0', true, 3.2);
    rr(ctx, 130, ty + 32, 1020, 18, 6, '#C94C5F', true, 3);
    // Silver pizza pan with slices
    ctx.fillStyle = '#E0E4EC';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(640, ty + 4, 108, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFDA6B';
    ctx.beginPath();
    ctx.ellipse(640, ty + 1, 90, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    // Retro chrome napkin dispenser
    rr(ctx, 880, ty - 46, 56, 52, 8, '#D8E0EB', true, 2.8);
    rr(ctx, 892, ty - 38, 32, 34, 4, '#FFFDF9', true, 2);
  } else if (fg === 'arcade-hockey') {
    // Glowing neon air-hockey table rim peeking across bottom foreground (fast layered glow — zero shadowBlur!)
    const ty = 542;
    rr(ctx, 80, ty, 1120, 180, 22, '#1D1838', true, 3.5);
    ctx.fillStyle = 'rgba(110, 242, 255, 0.22)';
    ctx.beginPath();
    ctx.roundRect(96, ty + 8, 1088, 40, 16);
    ctx.fill();
    ctx.fillStyle = 'rgba(110, 242, 255, 0.36)';
    ctx.beginPath();
    ctx.roundRect(101, ty + 12, 1078, 32, 12);
    ctx.fill();
    rr(ctx, 106, ty + 16, 1068, 24, 10, '#6EF2FF', false, 2);
    // Glowing neon puck resting
    ctx.fillStyle = 'rgba(255, 90, 168, 0.34)';
    ctx.beginPath();
    ctx.ellipse(640, ty + 28, 32, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FF5AA8';
    ctx.beginPath();
    ctx.ellipse(640, ty + 28, 24, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
