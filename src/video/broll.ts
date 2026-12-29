import { drawBackground } from './backgrounds';
import { drawCharacter, INK } from './characters';
import { BrollFrameSpec, SelfiePreviewSpec } from './types';

function easeOutBack(x: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const t = Math.max(0, Math.min(1, x));
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function drawWashiTape(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string, angle: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawFloatingHearts(ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number, count = 4) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const p = ((t * 0.9 + i / count) % 1);
    const hx = cx + Math.sin(t * 2.4 + i * 1.9) * 34 + (i - 1.5) * 26;
    const hy = cy - p * 95;
    const s = (0.7 + 0.35 * Math.sin(p * Math.PI)) * (i % 2 === 0 ? 1 : 0.78);
    ctx.globalAlpha = Math.sin(p * Math.PI) * 0.95;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(s, s);
    ctx.fillStyle = i % 2 === 0 ? '#FF5E8E' : '#FFA6C2';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-14, -6, -16, -20, 0, -10);
    ctx.bezierCurveTo(16, -20, 14, -6, 0, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawConfetti(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const cols = ['#FF7BA8', '#FFD166', '#6FE3C8', '#B89EFF', '#FFFFFF'];
  ctx.save();
  for (let i = 0; i < 18; i++) {
    const px = ((i * 73 + t * (28 + (i % 5) * 8)) % (w + 40)) - 20;
    const py = ((i * 51 + t * (62 + (i % 4) * 14)) % (h + 40)) - 20;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(t * 2.6 + i);
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(-5, -3, 10, 6);
    ctx.restore();
  }
  ctx.restore();
}

function drawMiniBrollScene(
  ctx: CanvasRenderingContext2D,
  id: BrollFrameSpec['id'],
  elapsed: number,
  t: number
) {
  // Base coordinate system: 1280 x 720 mini-stage scaled cleanly into the B-roll viewport
  const bob = Math.sin(t * 5.2) * 5;
  switch (id) {
    case 'rink-takeover': {
      drawBackground(ctx, 'roller-rink', t);
      const slide = Math.min(1, elapsed / 0.8);
      drawCharacter(ctx, 'claire', 210, 725, 1.0, { expr: 'sweet', claireOutfit: 'claire-blonde', lookX: 0.8, time: t });
      drawCharacter(ctx, 'janelle', 1075, 725, 0.98, { expr: 'neutral', janelleOutfit: 'janelle-rink', flipX: true, lookX: -0.85, time: t });
      drawCharacter(ctx, 'kendra', 480 + slide * 18, 730, 1.06, { expr: 'smirk', kendraOutfit: 'kendra-rink', prop: 'phone', pose: 'hold-up', lookX: 0.75, time: t });
      drawCharacter(ctx, 'momo', 860, 735, 1.08, { expr: 'confident', outfit: 'rink-neon', flipX: true, lookX: -0.85, floatingStars: true, time: t });
      break;
    }
    case 'stage-push-out': {
      drawBackground(ctx, 'auditorium-stage', t);
      const p = Math.min(1, Math.max(0, (elapsed - 0.15) / 1.1));
      const ease = 1 - Math.pow(1 - p, 3);
      const kendraX = 360 + ease * 260;
      const momoX = 650 + ease * 270;
      // Dance team girls watching from wings!
      drawCharacter(ctx, 'claire', 145, 735, 0.94, { expr: 'shock', claireOutfit: 'claire-yellow', lookX: 0.9, time: t });
      drawCharacter(ctx, 'janelle', 1125, 735, 0.94, { expr: 'worried', janelleOutfit: 'janelle-stage', flipX: true, lookX: -0.9, time: t });
      drawCharacter(ctx, 'tori', 300, 735, 0.98, { expr: 'worried', toriOutfit: 'stage-tori', lookX: 0.85, time: t });
      drawCharacter(ctx, 'momo', momoX, 735, 1.03, { expr: p > 0.3 ? 'shock' : 'neutral', outfit: 'stage-dance', flipX: true, lookX: -0.9, sweatDrops: p > 0.4, time: t });
      drawCharacter(ctx, 'kendra', kendraX, 735, 1.07, { expr: 'smirk', kendraOutfit: 'kendra-stage', pose: 'hold-up', motionLines: p > 0.08 && p < 0.9, time: t });
      break;
    }
    case 'roast-backfire': {
      drawBackground(ctx, 'roller-rink', t);
      drawCharacter(ctx, 'kendra', 370, 735, 1.08, { expr: 'laugh', kendraOutfit: 'kendra-rink', time: t });
      drawCharacter(ctx, 'claire', 180, 735, 0.98, { expr: 'laugh', claireOutfit: 'claire-blonde', lookX: 0.85, time: t });
      drawCharacter(ctx, 'momo', 860, 740, 1.08, { expr: 'flustered', outfit: 'rink-neon', pose: 'point-right', flipX: true, sweatDrops: true, bobOffset: Math.abs(Math.sin(t * 9)) * 6, time: t });
      break;
    }
    case 'kissing-up': {
      drawBackground(ctx, 'auditorium-stage', t);
      const lean = Math.sin(t * 6.0) * 14;
      drawCharacter(ctx, 'kendra', 390, 735, 1.08, { expr: 'unimpressed', kendraOutfit: 'kendra-stage', lookX: 0.9, time: t });
      drawCharacter(ctx, 'momo', 770 + lean, 742, 1.08, {
        expr: 'sweet',
        outfit: 'stage-dance',
        pose: 'reach-out',
        flipX: true,
        sweatDrops: true,
        blushGlow: true,
        lookX: -0.95,
        bobOffset: Math.abs(Math.sin(t * 8)) * 7,
        time: t,
      });
      drawFloatingHearts(ctx, 730, 290, t, 5);
      break;
    }
    case 'calm-lead': {
      drawBackground(ctx, 'auditorium-stage', t);
      drawCharacter(ctx, 'claire', 155, 735, 0.94, { expr: 'sweet', claireOutfit: 'claire-yellow', lookX: 0.9, time: t });
      drawCharacter(ctx, 'janelle', 1125, 735, 0.94, { expr: 'shy-smile', janelleOutfit: 'janelle-stage', flipX: true, lookX: -0.9, time: t });
      drawCharacter(ctx, 'kendra', 410, 735, 1.04, { expr: 'thoughtful', kendraOutfit: 'kendra-stage', lookX: 0.85, time: t });
      drawCharacter(ctx, 'momo', 800, 735, 1.08, { expr: 'confident', outfit: 'stage-dance', pose: 'hold-up', floatingStars: true, flipX: true, lookX: -0.8, time: t });
      break;
    }
    case 'spotlight-plan': {
      drawBackground(ctx, 'auditorium-stage', t);
      const cone = ctx.createLinearGradient(0, 0, 0, 720);
      cone.addColorStop(0, 'rgba(255, 240, 175, 0.55)');
      cone.addColorStop(1, 'rgba(255, 240, 175, 0.06)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(410, 0);
      ctx.lineTo(540, 0);
      ctx.lineTo(760, 720);
      ctx.lineTo(190, 720);
      ctx.closePath();
      ctx.fill();
      drawCharacter(ctx, 'claire', 155, 735, 0.92, { expr: 'laugh', claireOutfit: 'claire-yellow', pose: 'celebrate', lookX: 0.9, time: t });
      drawCharacter(ctx, 'janelle', 1125, 735, 0.92, { expr: 'sweet', janelleOutfit: 'janelle-stage', pose: 'wave', flipX: true, lookX: -0.9, time: t });
      drawCharacter(ctx, 'kendra', 475, 735, 1.07, { expr: 'confident', kendraOutfit: 'kendra-stage', pose: 'celebrate', floatingStars: true, time: t });
      drawCharacter(ctx, 'momo', 875, 735, 1.04, { expr: 'confident', outfit: 'stage-dance', flipX: true, lookX: -0.9, pose: 'hold-up', time: t });
      break;
    }
    case 'three-takes-dance': {
      drawBackground(ctx, 'auditorium-stage', t);
      const step = Math.floor(t * 2.8) % 2;
      drawCharacter(ctx, 'claire', 155, 735, 0.92, { expr: 'laugh', claireOutfit: 'claire-yellow', pose: step === 1 ? 'celebrate' : 'wave', bobOffset: -Math.abs(bob) * 1.8, time: t });
      drawCharacter(ctx, 'momo', 380, 735, 1.05, { expr: 'laugh', outfit: 'stage-dance', pose: step === 0 ? 'celebrate' : 'wave', bobOffset: -Math.abs(bob) * 2.2, floatingStars: true, time: t });
      drawCharacter(ctx, 'tori', 640, 735, 1.03, { expr: 'laugh', toriOutfit: 'stage-tori', pose: step === 1 ? 'celebrate' : 'wave', bobOffset: -Math.abs(Math.cos(t * 5.2) * 10), time: t });
      drawCharacter(ctx, 'kendra', 900, 735, 1.05, { expr: 'confident', kendraOutfit: 'kendra-stage', pose: step === 0 ? 'celebrate' : 'hold-up', bobOffset: -Math.abs(bob) * 2.0, flipX: true, time: t });
      drawCharacter(ctx, 'janelle', 1125, 735, 0.92, { expr: 'laugh', janelleOutfit: 'janelle-stage', pose: step === 0 ? 'wave' : 'celebrate', bobOffset: -Math.abs(bob) * 1.8, flipX: true, time: t });
      drawConfetti(ctx, 1280, 720, t);
      break;
    }
    case 'diner-sting': {
      drawBackground(ctx, 'pizza-diner', t);
      drawCharacter(ctx, 'claire', 165, 735, 0.94, { expr: 'shock', claireOutfit: 'claire-yellow', lookX: 0.9, time: t });
      drawCharacter(ctx, 'kendra', 390, 735, 1.05, { expr: 'smirk', kendraOutfit: 'kendra-diner', pose: 'cross-arms', lookX: 0.85, time: t });
      drawCharacter(ctx, 'tori', 640, 735, 1.01, { expr: 'worried', toriOutfit: 'diner-tori', lookX: 0.7, time: t });
      drawCharacter(ctx, 'momo', 890, 735, 1.05, { expr: 'stung', outfit: 'diner-chic', prop: 'pizza-slice', pose: 'eat-pizza', flipX: true, lookX: -0.9, time: t });
      drawCharacter(ctx, 'janelle', 1110, 735, 0.94, { expr: 'worried', janelleOutfit: 'janelle-boba', flipX: true, lookX: -0.9, time: t });
      break;
    }
    case 'diner-walkout': {
      drawBackground(ctx, 'pizza-diner', t);
      const p = ((elapsed * 0.38) % 1);
      drawCharacter(ctx, 'kendra', 240, 735, 1.05, { expr: 'unimpressed', kendraOutfit: 'kendra-diner', pose: 'cross-arms', lookX: 0.95, time: t });
      drawCharacter(ctx, 'claire', 520 + p * 230, 735, 0.96, { expr: 'confident', claireOutfit: 'claire-yellow', pose: 'walk', time: t });
      drawCharacter(ctx, 'tori', 690 + p * 230, 735, 1.02, { expr: 'sweet', toriOutfit: 'diner-tori', pose: 'walk', motionLines: true, time: t });
      drawCharacter(ctx, 'momo', 860 + p * 230, 735, 1.06, { expr: 'confident', outfit: 'diner-chic', pose: 'walk', floatingStars: true, time: t });
      break;
    }
    case 'courtyard-curious': {
      drawBackground(ctx, 'school-courtyard', t);
      drawCharacter(ctx, 'kendra', 330, 735, 1.05, { expr: 'worried', kendraOutfit: 'kendra-courtyard', sweatDrops: true, lookX: 0.9, time: t });
      drawCharacter(ctx, 'marcus', 610, 735, 1.05, { expr: 'confident', marcusOutfit: 'marcus-courtyard', lookX: 0.7, time: t });
      drawCharacter(ctx, 'momo', 890, 735, 1.07, { expr: 'confident', outfit: 'courtyard-preppy', flipX: true, lookX: -0.85, headTilt: -0.08, time: t });
      break;
    }
    case 'cafeteria-standup': {
      drawBackground(ctx, 'cafeteria-busy', t);
      // Distinct honey-blonde Paige right beside Black Janelle (Table A vibe), Momo & Tori separate!
      drawCharacter(ctx, 'paige', 220, 735, 1.02, { expr: 'shock', paigeOutfit: 'paige-cafeteria', lookX: 0.85, time: t });
      drawCharacter(ctx, 'janelle', 415, 735, 1.02, { expr: 'shy-smile', janelleOutfit: 'janelle-thrift', lookX: 0.85, time: t });
      drawCharacter(ctx, 'momo', 835, 735, 1.07, { expr: 'confident', outfit: 'cafeteria-cool', floatingStars: true, pose: 'hold-up', flipX: true, lookX: -0.9, time: t });
      drawCharacter(ctx, 'tori', 1055, 735, 1.02, { expr: 'sweet', toriOutfit: 'cafeteria-tori', flipX: true, lookX: -0.9, time: t });
      break;
    }

    // ── 19 NEW FUNNY ANIMATED MOVIE-STYLE B-ROLLS ────────────────────────────
    case 'ruined-week': {
      // Dramatic storm cloud + giant red X stamped on a tumbling calendar week!
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#3C284E');
      bgG.addColorStop(1, '#7D4E72');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      // Falling torn calendar pages spinning hilariously
      for (let i = 0; i < 6; i++) {
        const px = 140 + i * 190 + Math.sin(t * 2 + i) * 30;
        const py = ((t * 140 + i * 130) % 780) - 60;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * 2.1 + i * 1.4);
        ctx.fillStyle = '#FFF9F2';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(-48, -56, 96, 112, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#D63868';
        ctx.fillRect(-48, -56, 96, 26);
        ctx.fillStyle = '#2E1826';
        ctx.font = '800 30px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(['MON', 'TUE', 'WED', 'THU', 'FRI', 'WK'][i], 0, 22);
        ctx.restore();
      }
      // Cartoon raincloud above Momo dramatically sighing
      drawCharacter(ctx, 'momo', 640, 760, 1.15, { expr: 'tired', outfit: 'sunset-cozy', sweatDrops: true, bobOffset: Math.sin(t * 3) * 4, time: t });
      ctx.fillStyle = '#554A6C';
      ctx.beginPath();
      ctx.arc(580, 115, 62, 0, Math.PI * 2);
      ctx.arc(645, 95, 76, 0, Math.PI * 2);
      ctx.arc(715, 118, 56, 0, Math.PI * 2);
      ctx.fill();
      // Cartoon rain drops
      ctx.strokeStyle = '#A8E0FF';
      ctx.lineWidth = 6;
      for (let i = 0; i < 6; i++) {
        const rx = 560 + i * 32;
        const ry = 175 + ((t * 260 + i * 45) % 150);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 8, ry + 26);
        ctx.stroke();
      }
      break;
    }
    case 'soft-pillow': {
      // Cute fluffy pastel pillow bounce — insults flopping harmlessly into feathers!
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#FFE8F2');
      bgG.addColorStop(1, '#E6ECFF');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      // Giant fluffy cloud pillow center
      const sq = 1 + Math.sin(t * 6.5) * 0.08;
      ctx.save();
      ctx.translate(640, 440);
      ctx.scale(sq, 2 - sq);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E088AD';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.roundRect(-290, -140, 580, 280, 88);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#D63868';
      ctx.font = '800 54px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('POOF!', 0, 18);
      ctx.restore();
      // Drifting cartoon feathers
      for (let i = 0; i < 8; i++) {
        const fx = 220 + i * 120 + Math.sin(t * 2.5 + i) * 44;
        const fy = 120 + Math.abs(Math.cos(t * 1.9 + i * 0.9)) * 220;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(Math.sin(t * 3 + i) * 0.6);
        ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#FFD1E4';
        ctx.beginPath();
        ctx.ellipse(0, 0, 28, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      drawCharacter(ctx, 'momo', 950, 745, 1.0, { expr: 'confident', outfit: 'sunset-cozy', pose: 'shrug', flipX: true, floatingStars: true, time: t });
      break;
    }
    case 'not-talking-to-me': {
      // Comic speech bubble literally curving over Momo's head while she sips boba unbothered!
      drawBackground(ctx, 'boba-cafe', t);
      drawCharacter(ctx, 'kendra', 290, 745, 1.06, { expr: 'smirk', kendraOutfit: 'kendra-boba', lookX: 0.9, time: t });
      drawCharacter(ctx, 'momo', 880, 745, 1.08, { expr: 'unimpressed', outfit: 'boba-street', prop: 'boba-cup', flipX: true, lookX: -0.9, time: t });
      // Bouncing speech arrow zooming harmlessly over Momo's head!
      const ap = (elapsed * 0.9) % 1;
      const ax = 410 + ap * 760;
      const ay = 240 - Math.sin(ap * Math.PI) * 145;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate((ap - 0.5) * 0.45);
      ctx.fillStyle = '#FF5C8A';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(-86, -34, 172, 68, 34);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 28px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('“BLAH!”', 0, 10);
      ctx.restore();
      break;
    }
    case 'unbothered-bounce': {
      // Insult arrows literally bouncing off a glowing sparkling calm shield around Momo!
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#E8F7F3');
      bgG.addColorStop(1, '#FCE7F3');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      drawCharacter(ctx, 'momo', 640, 750, 1.12, { expr: 'confident', outfit: 'sunset-cozy', pose: 'cross-arms', floatingStars: true, time: t });
      // Glowing shield bubble
      ctx.strokeStyle = '#2F8C7E';
      ctx.lineWidth = 10;
      ctx.fillStyle = 'rgba(111, 227, 200, 0.22)';
      ctx.beginPath();
      ctx.arc(640, 410, 220 + Math.sin(t * 4) * 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Bouncing jab word "SNARK" ricocheting away left!
      const bp = (t * 0.9) % 1;
      const bx = bp < 0.45 ? 120 + (bp / 0.45) * 300 : 420 - ((bp - 0.45) / 0.55) * 340;
      const by = bp < 0.45 ? 360 : 360 - ((bp - 0.45) / 0.55) * 200;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(bp < 0.45 ? 0 : (bp - 0.45) * -5);
      ctx.fillStyle = '#D63868';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(-84, -30, 168, 60, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 28px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BOING!', 0, 10);
      ctx.restore();
      break;
    }
    case 'lazy-jab-deflate': {
      // A dramatic spiky "INSULT" balloon literally deflating like a sad rubber balloon with air hiss!
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#F5EEFF');
      bgG.addColorStop(1, '#FFE6EC');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      const shrink = Math.max(0.28, 1 - ((elapsed * 0.48) % 0.85));
      drawCharacter(ctx, 'kendra', 330, 745, 1.06, { expr: 'flustered', kendraOutfit: 'kendra-boba', sweatDrops: true, time: t });
      drawCharacter(ctx, 'momo', 950, 745, 1.06, { expr: 'confident', outfit: 'boba-street', flipX: true, lookX: -0.9, time: t });
      ctx.save();
      ctx.translate(640, 340 + (1 - shrink) * 140);
      ctx.scale(shrink, shrink * 0.9);
      ctx.fillStyle = '#D63868';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 160, 125, Math.sin(t * 18) * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 48px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PFFFTT', 0, 16);
      ctx.restore();
      break;
    }
    case 'ninety-percent-lose': {
      // Comic game-show buzzer meter crashing straight down to 90% LOST!
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#2B1630');
      bgG.addColorStop(1, '#612548');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      // Giant red buzzer bar
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.roundRect(140, 140, 1000, 120, 60);
      ctx.fill();
      const fillP = Math.min(0.9, 0.1 + elapsed * 0.55);
      ctx.fillStyle = '#FF4D6D';
      ctx.beginPath();
      ctx.roundRect(140, 140, 1000 * fillP, 120, 60);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 72px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.round(fillP * 100)}% FALL FOR IT`, 640, 368);
      drawCharacter(ctx, 'momo', 350, 780, 0.96, { expr: 'worried', outfit: 'rink-neon', sweatDrops: true, time: t });
      drawCharacter(ctx, 'kendra', 920, 780, 0.98, { expr: 'laugh', kendraOutfit: 'kendra-rink', flipX: true, time: t });
      break;
    }
    case 'scramble-comeback': {
      // Hilarious frantic cartoon panic scrambling papers/brain gears looking for a comeback!
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#FFF1D6');
      bgG.addColorStop(1, '#FFD4E5');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      const jitter = Math.sin(t * 28) * 14;
      drawCharacter(ctx, 'momo', 640 + jitter, 760, 1.15, { expr: 'flustered', outfit: 'rink-neon', pose: 'panic', sweatDrops: true, motionLines: true, time: t });
      // Spinning cartoon thought bubbles: "UH...", "WAIT—", "ERR 404"
      ['UH...?', 'WAIT—!', '404!'].forEach((word, i) => {
        const ang = t * 2.2 + i * 2.09;
        const wx = 640 + Math.cos(ang) * 330;
        const wy = 240 + Math.sin(ang) * 110;
        ctx.fillStyle = i === 2 ? '#FF4D6D' : '#FFFFFF';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.roundRect(wx - 92, wy - 36, 184, 72, 24);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = i === 2 ? '#FFFFFF' : '#2E1826';
        ctx.font = '800 32px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(word, wx, wy + 11);
      });
      break;
    }
    case 'orange-fake-tan': {
      // HILARIOUS MOVIE GAG: Bright neon carrot-orange Kendra + spray-tan cloud + giant floating carrot!
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#FFF3D1');
      bgG.addColorStop(1, '#FFCA99');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);

      // Sunburst comic stripes behind the gag!
      ctx.save();
      ctx.translate(640, 360);
      ctx.rotate(t * 0.45);
      for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 119, 0, 0.20)' : 'rgba(255, 255, 255, 0.25)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-100, -760);
        ctx.lineTo(100, -760);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Kendra center-left with comical neon orange spray-tan face glow!
      drawCharacter(ctx, 'kendra', 530, 750, 1.15, { expr: 'shock', kendraOutfit: 'kendra-rink', sweatDrops: true, time: t });
      // Neon carrot-orange tint circle painted squarely over Kendra's face area!
      ctx.save();
      const tanPulse = 0.56 + Math.sin(t * 7) * 0.12;
      ctx.globalAlpha = tanPulse;
      ctx.fillStyle = '#FF6A00';
      ctx.beginPath();
      ctx.ellipse(530, 314, 108, 120, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Animated spray-tan aerosol bottle spraying orange puff clouds!
      const puff = (t * 2.2) % 1;
      ctx.save();
      ctx.translate(250, 290);
      ctx.rotate(0.2 + Math.sin(t * 14) * 0.08);
      ctx.fillStyle = '#FF7B00';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(-44, -90, 88, 190, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-34, -40, 68, 72);
      ctx.fillStyle = '#FF5500';
      ctx.font = '800 18px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TANG', 0, -4);
      ctx.fillText('TAN!', 0, 20);
      ctx.restore();
      // Orange spray mist puffs floating toward Kendra
      for (let i = 0; i < 4; i++) {
        const mp = (puff + i * 0.25) % 1;
        ctx.fillStyle = `rgba(255, 110, 0, ${(1 - mp) * 0.72})`;
        ctx.beginPath();
        ctx.arc(310 + mp * 190, 230 + Math.sin(mp * 9 + i) * 34, 24 + mp * 34, 0, Math.PI * 2);
        ctx.fill();
      }

      // Giant bouncy cartoon CARROT next to her for instant comparison!
      ctx.save();
      ctx.translate(930, 360 + Math.sin(t * 6) * 18);
      ctx.rotate(0.25);
      // Leafy green carrot top
      ctx.fillStyle = '#38B000';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(-28, -145, 22, 56, -0.4, 0, Math.PI * 2);
      ctx.ellipse(28, -145, 22, 56, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Bright orange carrot body
      ctx.fillStyle = '#FF6A00';
      ctx.beginPath();
      ctx.moveTo(-84, -100);
      ctx.quadraticCurveTo(0, -125, 84, -100);
      ctx.lineTo(0, 170);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 30px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TWIN?', 0, -24);
      ctx.restore();
      break;
    }
    case 'nerve-alarm': {
      // Flashing red cartoon siren + shocked sweat-drops showing "hit a nerve"!
      const flash = Math.sin(t * 14) > 0;
      ctx.fillStyle = flash ? '#FFE1E8' : '#FFD0DA';
      ctx.fillRect(0, 0, 1280, 720);
      // Big spinning red alarm siren light on top!
      ctx.fillStyle = '#FF1E4D';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(640, 210, 92, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#33202E';
      ctx.beginPath();
      ctx.roundRect(520, 200, 240, 48, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 44px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('NERVE HIT! 🚨', 640, 326);
      drawCharacter(ctx, 'momo', 350, 760, 1.05, { expr: 'flustered', outfit: 'rink-neon', pose: 'panic', sweatDrops: true, time: t });
      drawCharacter(ctx, 'kendra', 920, 760, 1.05, { expr: 'smirk', kendraOutfit: 'kendra-rink', flipX: true, lookX: -0.9, time: t });
      break;
    }
    case 'awkward-stare-statue': {
      // Tumbleweed & crickets rolling across quiet frozen room during the 4-second calm pause!
      drawBackground(ctx, 'roller-rink', t);
      ctx.fillStyle = 'rgba(20, 16, 40, 0.25)';
      ctx.fillRect(0, 0, 1280, 720);
      drawCharacter(ctx, 'kendra', 330, 745, 1.05, { expr: 'shock', kendraOutfit: 'kendra-rink', sweatDrops: true, time: 0 });
      drawCharacter(ctx, 'momo', 920, 745, 1.08, { expr: 'unimpressed', outfit: 'rink-neon', pose: 'cross-arms', flipX: true, lookX: -0.9, time: t });
      // Rolling cartoon tumbleweed!
      const tx = ((t * 240) % 1460) - 90;
      ctx.save();
      ctx.translate(tx, 520 - Math.abs(Math.sin(t * 7)) * 45);
      ctx.rotate(t * 5);
      ctx.strokeStyle = '#C99B63';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(0, 0, 52, 0, Math.PI * 2);
      ctx.moveTo(-42, -18);
      ctx.lineTo(42, 18);
      ctx.moveTo(-18, 42);
      ctx.lineTo(18, -42);
      ctx.stroke();
      ctx.restore();
      // Floating comic chirp text
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.font = '800 44px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText('*CRICKETS*', 640, 180 + Math.sin(t * 5) * 10);
      ctx.fillText('*CRICKETS*', 640, 180 + Math.sin(t * 5) * 10);
      break;
    }
    case 'mic-drop-calm': {
      // Smooth slow-mo microphone dropping with sparkles while Momo smirks calmly!
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#2F1942');
      bgG.addColorStop(1, '#754182');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      drawCharacter(ctx, 'momo', 460, 755, 1.12, { expr: 'confident', outfit: 'sunset-cozy', pose: 'hold-up', floatingStars: true, time: t });
      // Falling shiny mic bouncing right beside her
      const mp = (elapsed * 0.9) % 1;
      const my = 180 + Math.min(1, mp * 1.4) * 320 - Math.abs(Math.sin(mp * 9)) * (1 - mp) * 40;
      ctx.save();
      ctx.translate(820, my);
      ctx.rotate(mp * 1.2);
      ctx.fillStyle = '#4A5568';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(-18, -20, 36, 130, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#CBD5E0';
      ctx.beginPath();
      ctx.arc(0, -38, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawConfetti(ctx, 1280, 720, t);
      break;
    }
    case 'not-my-house': {
      // Comic "NOT MY HOUSE!" cartoon roof with tiny bouncing sign — public diner reminder!
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#E0F2FE');
      bgG.addColorStop(1, '#FEF3C7');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      // Cute tilted house silhouette with giant red X
      ctx.save();
      ctx.translate(410, 380);
      ctx.fillStyle = '#F9A8D4';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.fillRect(-150, -60, 300, 220);
      ctx.strokeRect(-150, -60, 300, 220);
      ctx.fillStyle = '#C94C5F';
      ctx.beginPath();
      ctx.moveTo(-185, -60);
      ctx.lineTo(0, -210);
      ctx.lineTo(185, -60);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Giant bold red NO slash
      ctx.strokeStyle = '#E63946';
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.arc(0, 20, 130, 0, Math.PI * 2);
      ctx.moveTo(-92, 112);
      ctx.lineTo(92, -72);
      ctx.stroke();
      ctx.restore();
      drawCharacter(ctx, 'momo', 910, 750, 1.08, { expr: 'unimpressed', outfit: 'diner-chic', pose: 'shrug', flipX: true, lookX: -0.8, time: t });
      break;
    }
    case 'chased-out-imagination': {
      // Hilarious cartoon exaggeration: dramatic yelling mean girl chasing tiny panicked Momo out the door!
      drawBackground(ctx, 'pizza-diner', t);
      const run = ((t * 0.7) % 1) * 420;
      drawCharacter(ctx, 'kendra', 230 + run, 745, 1.08, { expr: 'glare', kendraOutfit: 'kendra-diner', pose: 'run', motionLines: true, time: t });
      drawCharacter(ctx, 'momo', 680 + run, 745, 1.06, { expr: 'shock', outfit: 'diner-chic', pose: 'run', sweatDrops: true, motionLines: true, time: t });
      break;
    }
    case 'table-off': {
      // Comedic "OFF THE TABLE" swipe pushing drama & insults right off the edge of a diner table!
      drawBackground(ctx, 'pizza-diner', t);
      const push = Math.min(1, elapsed / 0.85);
      // Giant cream tabletop
      ctx.fillStyle = '#FFF7F0';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.fillRect(100, 420, 880, 60);
      ctx.strokeRect(100, 420, 880, 60);
      // Drama block tumbling dramatically off the right edge!
      ctx.save();
      ctx.translate(640 + push * 440, 340 + Math.pow(push, 2) * 260);
      ctx.rotate(push * 1.4);
      ctx.fillStyle = '#D63868';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(-140, -56, 280, 112, 22);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 34px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DRAMA', 0, 12);
      ctx.restore();
      drawCharacter(ctx, 'momo', 300, 745, 1.05, { expr: 'confident', outfit: 'diner-chic', pose: 'point-right', floatingStars: true, time: t });
      break;
    }
    case 'admit-stress': {
      // Comic speech bubble revealing "YEP, I'M PRESSED" neon sign popping right out of Kendra!
      drawBackground(ctx, 'school-courtyard', t);
      drawCharacter(ctx, 'kendra', 410, 745, 1.08, { expr: 'eyeroll', kendraOutfit: 'kendra-courtyard', pose: 'eyeroll', sweatDrops: true, time: t });
      drawCharacter(ctx, 'momo', 910, 745, 1.06, { expr: 'smirk', outfit: 'courtyard-preppy', flipX: true, lookX: -0.9, time: t });
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#D63868';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(520, 130, 400, 120, 30);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#D63868';
      ctx.font = '800 36px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('“NO, I’M FINE!”', 720, 204);
      break;
    }
    case 'spotlight-interrogation': {
      // Dramatic interrogation spotlight beam straight onto sweating Kendra in front of calm Momo!
      ctx.fillStyle = '#1E1A2E';
      ctx.fillRect(0, 0, 1280, 720);
      const beam = ctx.createLinearGradient(0, 0, 0, 720);
      beam.addColorStop(0, 'rgba(255, 250, 196, 0.72)');
      beam.addColorStop(1, 'rgba(255, 250, 196, 0.14)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(350, 0);
      ctx.lineTo(470, 0);
      ctx.lineTo(680, 720);
      ctx.lineTo(140, 720);
      ctx.closePath();
      ctx.fill();
      drawCharacter(ctx, 'kendra', 410, 745, 1.08, { expr: 'shock', kendraOutfit: 'kendra-courtyard', sweatDrops: true, bobOffset: Math.sin(t * 14) * 3, time: t });
      drawCharacter(ctx, 'momo', 910, 745, 1.06, { expr: 'confident', outfit: 'courtyard-preppy', flipX: true, lookX: -0.9, pose: 'hold-up', time: t });
      break;
    }
    case 'zero-reason-clipboard': {
      // Giant empty checklist clipboard labeled "ACTUAL REASONS: 0"!
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#E4F7F4');
      bgG.addColorStop(1, '#FFF6DE');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      ctx.save();
      ctx.translate(640, 360);
      ctx.rotate(Math.sin(t * 2.2) * 0.04);
      ctx.fillStyle = '#B88B5D';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(-220, -250, 440, 500, 28);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-188, -206, 376, 418);
      ctx.fillStyle = '#2F8C7E';
      ctx.font = '800 30px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HER REASONS:', 0, -142);
      ctx.fillStyle = '#D63868';
      ctx.font = '800 180px "Bricolage Grotesque", sans-serif';
      ctx.fillText('0', 0, 62);
      ctx.fillStyle = '#6A4757';
      ctx.font = '800 28px "JetBrains Mono", monospace';
      ctx.fillText('[ EMPTY ]', 0, 152);
      ctx.restore();
      break;
    }
    case 'her-problem-mirror': {
      // Reflective cartoon mirror bouncing Kendra's attitude straight back at herself!
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#F3E8FF');
      bgG.addColorStop(1, '#DBEAFE');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      // Giant oval mirror right center
      ctx.fillStyle = '#E0F2FE';
      ctx.strokeStyle = '#6B48B8';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.ellipse(640, 360, 130, 250, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCharacter(ctx, 'kendra', 300, 745, 1.06, { expr: 'flustered', kendraOutfit: 'kendra-courtyard', sweatDrops: true, lookX: 0.9, time: t });
      drawCharacter(ctx, 'momo', 980, 745, 1.06, { expr: 'confident', outfit: 'courtyard-preppy', flipX: true, lookX: -0.9, floatingStars: true, time: t });
      break;
    }
    case 'respect-crown': {
      // Golden crown descending onto calm confident Momo while mean girl steps back!
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#FFF5D6');
      bgG.addColorStop(1, '#FFE2F0');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      drawCharacter(ctx, 'momo', 640, 760, 1.14, { expr: 'confident', outfit: 'cafeteria-cool', floatingStars: true, pose: 'hold-up', time: t });
      const cy = 120 + Math.min(1, elapsed / 0.7) * 44 + Math.sin(t * 4) * 6;
      ctx.save();
      ctx.translate(640, cy);
      ctx.fillStyle = '#FFD166';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-90, 40);
      ctx.lineTo(-105, -45);
      ctx.lineTo(-42, 0);
      ctx.lineTo(0, -68);
      ctx.lineTo(42, 0);
      ctx.lineTo(105, -45);
      ctx.lineTo(90, 40);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawConfetti(ctx, 1280, 720, t);
      break;
    }

    // ════════════════════════════════════════════════════════════════
    // 41 COMEDY B-ROLL SHEET GAGS (Clip 1 – Clip 8)
    // ════════════════════════════════════════════════════════════════

    case 'doomed-week-calendar': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#FCE4EC');
      bgG.addColorStop(1, '#E8EAF6');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
      // Pink comment bubble poking Monday!
      const pokeX = 110 + Math.min(1, elapsed / 0.45) * 90;
      ctx.fillStyle = '#FF5E8E';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(pokeX - 75, 290, 150, 72, 26);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('“7th grade?”', pokeX, 334);
      // Domino calendar tiles knocking down one by one!
      days.forEach((d, i) => {
        const hitAt = 0.4 + i * 0.22;
        const p = Math.max(0, Math.min(1, (elapsed - hitAt) / 0.22));
        const tx = 270 + i * 116;
        const ty = 560;
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(p * 1.18);
        ctx.fillStyle = i === 0 ? '#FF8FAB' : i === 6 ? '#D63868' : '#FFFFFF';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.roundRect(-42, -210, 84, 210, 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = i === 6 || i === 0 ? '#FFFFFF' : '#D63868';
        ctx.fillRect(-38, -206, 76, 44);
        ctx.fillStyle = i === 6 || i === 0 ? '#3E1A2B' : '#FFFFFF';
        ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(d, 0, -176);
        ctx.restore();
      });
      // Younger Momo getting squished at the end with one hand sticking out!
      const flat = Math.max(0, Math.min(1, (elapsed - 1.75) / 0.25));
      ctx.save();
      ctx.translate(1070, 560);
      ctx.scale(1 + flat * 0.35, 1 - flat * 0.58);
      drawCharacter(ctx, 'momo', 0, 210, 0.92, { expr: 'worried', outfit: 'hoodie', pose: 'wave', time: t });
      ctx.restore();
      break;
    }

    case 'human-marshmallow': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#E3F2FD');
      bgG.addColorStop(1, '#FFF3E0');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      const puff = Math.min(1, elapsed / 0.55);
      const squish = Math.max(0, Math.sin(Math.max(0, elapsed - 0.7) * 9) * 18);
      // Giant puffy white marshmallow with Momo's deadpan face!
      ctx.save();
      ctx.translate(490, 440);
      ctx.scale(1 + puff * 0.22 + squish * 0.008, 1 + puff * 0.1 - squish * 0.008);
      ctx.fillStyle = '#FFFDF9';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(-155, -180, 310, 340, 120);
      ctx.fill();
      ctx.stroke();
      // Cute marshmallow blush & deadpan eyes
      ctx.fillStyle = '#FFADC6';
      ctx.beginPath();
      ctx.ellipse(-78, -10, 22, 11, 0, 0, Math.PI * 2);
      ctx.ellipse(78, -10, 22, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(-50, -45, 11, 0, Math.PI * 2);
      ctx.arc(50, -45, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-26, -8);
      ctx.lineTo(26, -8);
      ctx.stroke();
      // Toothpick "SOFT" flag planted right on top!
      if (elapsed > 0.9) {
        const fp = easeOutBack(Math.min(1, (elapsed - 0.9) / 0.25));
        ctx.save();
        ctx.translate(0, -180);
        ctx.scale(fp, fp);
        ctx.strokeStyle = '#9E6E46';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(0, 10);
        ctx.lineTo(0, -135);
        ctx.stroke();
        ctx.fillStyle = '#FF4D6D';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(0, -135);
        ctx.lineTo(138, -102);
        ctx.lineTo(0, -68);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 28px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('SOFT', 16, -92);
        ctx.restore();
      }
      ctx.restore();
      drawCharacter(ctx, 'kendra', 950, 745, 1.08, { expr: 'smirk', kendraOutfit: 'kendra-boba', pose: 'point-right', flipX: true, lookX: -0.9, time: t });
      break;
    }

    case 'pressed-panini': {
      // FULL-SCREEN signature comedy gag for "But if you snap back and get emotional, you look pressed—and the mean girl wins either way!"
      const bgG = ctx.createLinearGradient(0, 0, 1280, 720);
      bgG.addColorStop(0, '#3C1B3D');
      bgG.addColorStop(1, '#73294A');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      // Dynamic radial comic burst lines
      ctx.save();
      ctx.translate(410, 390);
      for (let i = 0; i < 16; i++) {
        ctx.rotate((Math.PI * 2) / 16);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,214,102,0.12)' : 'rgba(255,94,142,0.1)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(680, -34);
        ctx.lineTo(680, 34);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      // Beat 1: Momo erupts (0–1.5s) -> Beat 2: Giant PRESSED panini lids slam (1.5–2.6s) -> Beat 3: Flattened Momo still yelling!
      const slam = elapsed < 1.35 ? 0 : elapsed < 2.25 ? Math.min(1, (elapsed - 1.35) / 0.2) : Math.max(0.15, 1 - (elapsed - 2.25) / 0.35);
      const isFlat = elapsed > 1.55;
      // Bottom panini grill plate
      ctx.fillStyle = '#333642';
      ctx.strokeStyle = '#181A22';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(120, 560, 520, 62, 18);
      ctx.fill();
      ctx.stroke();
      // Grill ridges
      ctx.fillStyle = '#4B5060';
      for (let i = 0; i < 7; i++) ctx.fillRect(156 + i * 68, 548, 42, 14);
      // Momo getting flattened into a panini!
      ctx.save();
      ctx.translate(380, isFlat ? 545 : 700);
      ctx.scale(isFlat ? 1.38 : 1.0, isFlat ? 0.36 : 1.0);
      drawCharacter(ctx, 'momo', 0, 20, 1.06, { expr: isFlat ? 'shock' : 'flustered', outfit: 'boba-street', pose: isFlat ? 'panic' : 'point-right', sweatDrops: true, time: t });
      ctx.restore();
      // Steam puffs shooting out her ears before the slam
      if (elapsed < 1.55) {
        for (const dir of [-1, 1]) {
          for (let i = 0; i < 3; i++) {
            const sp = (t * 2.2 + i * 0.33) % 1;
            ctx.fillStyle = `rgba(255,255,255,${(1 - sp) * 0.85})`;
            ctx.beginPath();
            ctx.arc(380 + dir * (110 + sp * 110), 260 - sp * 80, 18 + sp * 26, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      // Top panini lid slamming down with "PRESSED" label!
      const lidY = -20 + slam * 430;
      ctx.fillStyle = '#333642';
      ctx.strokeStyle = '#FFD166';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(110, lidY, 540, 118, 28);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFD166';
      ctx.font = '800 58px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PRESSED!', 380, lidY + 78);

      // Right side: Game-show flip board switching "KENDRA WINS" -> "ALSO KENDRA WINS"!
      const flip2 = elapsed > 2.8;
      ctx.save();
      ctx.translate(970, 205);
      ctx.fillStyle = flip2 ? '#FF4D6D' : '#2E8B6E';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.roundRect(-220, -82, 440, 164, 24);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF5D6';
      ctx.font = '800 22px "JetBrains Mono", monospace';
      ctx.fillText(flip2 ? 'IF YOU SNAP BACK:' : 'IF YOU STAY QUIET:', 0, -32);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 40px "Bricolage Grotesque", sans-serif';
      ctx.fillText(flip2 ? 'ALSO KENDRA WINS' : 'KENDRA WINS', 0, 28);
      ctx.restore();
      // Smug Kendra waving in a golden crown!
      drawCharacter(ctx, 'kendra', 970, 745, 0.98, { expr: 'laugh', kendraOutfit: 'kendra-boba', pose: 'wave', flipX: true, time: t });
      ctx.fillStyle = '#FFD166';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(920, 326);
      ctx.lineTo(912, 278);
      ctx.lineTo(946, 304);
      ctx.lineTo(970, 268);
      ctx.lineTo(994, 304);
      ctx.lineTo(1028, 278);
      ctx.lineTo(1020, 326);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawConfetti(ctx, 1280, 720, t);
      break;
    }

    case 'floor-eviction': {
      // Split screen: Left Older Sister sipping tea peacefully | Right yelling Momo drops through trapdoor!
      ctx.fillStyle = '#FFF4E8';
      ctx.fillRect(0, 0, 640, 720);
      ctx.fillStyle = '#F3E5F5';
      ctx.fillRect(640, 0, 640, 720);
      ctx.fillStyle = INK;
      ctx.fillRect(634, 0, 12, 720);
      // Left: Wise calm sister + teacup + sage steam
      drawCharacter(ctx, 'sister', 320, 750, 1.06, { expr: 'confident', sisterOutfit: 'sister-cozy', prop: 'boba-cup', time: t });
      ctx.fillStyle = '#2F8C7E';
      ctx.beginPath();
      ctx.roundRect(120, 88, 400, 66, 20);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 30px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('STAY CALM = KEEP ROOM', 320, 130);
      // Right: Trapdoor opens under yelling Momo & sofa scoots away!
      const drop = Math.max(0, Math.min(1, (elapsed - 0.65) / 0.55));
      ctx.fillStyle = '#201022';
      ctx.beginPath();
      ctx.ellipse(960, 560, 180 * Math.max(0.1, drop), 54, 0, 0, Math.PI * 2);
      ctx.fill();
      // Sofa scooting right away from hole
      const scoot = drop * 110;
      ctx.fillStyle = '#D85A8B';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(1020 + scoot, 380, 160, 100, 18);
      ctx.fill();
      ctx.stroke();
      // Momo dropping down into hole!
      ctx.save();
      ctx.translate(960, drop * 280);
      drawCharacter(ctx, 'momo', 0, 720, 0.94, { expr: 'shock', outfit: 'hoodie', pose: 'panic', sweatDrops: true, time: t });
      ctx.restore();
      ctx.fillStyle = '#D63868';
      ctx.beginPath();
      ctx.roundRect(760, 88, 400, 66, 20);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('GET MAD = EVICTED', 960, 130);
      break;
    }

    case 'welcome-mat-momo': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#E8DFD1');
      bgG.addColorStop(1, '#CBB79D');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      // Giant doormat printed "WELCOME, BE RUDE"
      ctx.fillStyle = '#D4A373';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(220, 390, 720, 200, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4A2B18';
      ctx.font = '800 54px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('WELCOME, BE RUDE', 580, 505);
      // Flat deadpan Momo face peeking at edge of mat!
      drawCharacter(ctx, 'momo', 260, 665, 0.72, { expr: 'unimpressed', outfit: 'pajamas', time: t });
      // Kendra gleefully wiping her heel right on it!
      const wipe = Math.sin(t * 9) * 32;
      drawCharacter(ctx, 'kendra', 860 + wipe, 660, 1.05, { expr: 'laugh', kendraOutfit: 'kendra-boba', flipX: true, pose: 'walk', time: t });
      // Muddy footprint marks
      ctx.fillStyle = 'rgba(74, 43, 24, 0.45)';
      ctx.beginPath();
      ctx.ellipse(540, 445, 36, 18, -0.3, 0, Math.PI * 2);
      ctx.ellipse(660, 535, 34, 16, 0.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'hostile-takeover-map': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#FFF1D6');
      bgG.addColorStop(1, '#FFD4E5');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      // Day counter flipboard!
      const dayNum = Math.min(5, Math.floor(elapsed / 0.48) + 1);
      ctx.fillStyle = '#2B1633';
      ctx.strokeStyle = '#FFD166';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(450, 48, 380, 108, 22);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFD166';
      ctx.font = '800 58px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`DAY ${dayNum} OF 5`, 640, 122);
      // Moving box with Tori peeking nervously behind!
      ctx.fillStyle = '#C9986B';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
      ctx.fillRect(100, 360, 290, 240);
      ctx.strokeRect(100, 360, 290, 240);
      drawCharacter(ctx, 'tori', 245, 575, 0.85, { expr: 'worried', toriOutfit: 'boba-tori', sweatDrops: true, time: t });
      // Friend-group photo pinned on right getting slapped with "MINE" flags!
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
      ctx.fillRect(540, 210, 620, 380);
      ctx.strokeRect(540, 210, 620, 380);
      drawCharacter(ctx, 'momo', 660, 560, 0.56, { expr: 'shock', outfit: 'boba-street', time: t });
      drawCharacter(ctx, 'claire', 820, 560, 0.56, { expr: 'worried', claireOutfit: 'claire-blonde', time: t });
      drawCharacter(ctx, 'janelle', 980, 560, 0.56, { expr: 'worried', janelleOutfit: 'janelle-boba', time: t });
      for (let i = 0; i < Math.min(3, dayNum); i++) {
        ctx.fillStyle = '#FF4D6D';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.fillRect(620 + i * 160, 270, 96, 46);
        ctx.strokeRect(620 + i * 160, 270, 96, 46);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
        ctx.fillText('MINE', 668 + i * 160, 301);
      }
      // Kendra grinning in general cap!
      drawCharacter(ctx, 'kendra', 430, 740, 1.0, { expr: 'smirk', kendraOutfit: 'kendra-boba', pose: 'point-right', time: t });
      break;
    }

    case 'crown-repo': {
      drawBackground(ctx, 'cafeteria-busy', t);
      const lift = Math.max(0, Math.min(1, (elapsed - 0.55) / 0.8));
      // Claw machine crane swooping down and lifting Kendra's crown!
      const clawY = 60 + Math.sin(lift * Math.PI) * 180;
      ctx.strokeStyle = '#333642';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(430, 0);
      ctx.lineTo(430, clawY);
      ctx.stroke();
      ctx.fillStyle = '#8D99AE';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(430, clawY, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Golden crown getting lifted straight off Kendra's head!
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.moveTo(370, clawY + 75);
      ctx.lineTo(360, clawY + 25);
      ctx.lineTo(400, clawY + 52);
      ctx.lineTo(430, clawY + 12);
      ctx.lineTo(460, clawY + 52);
      ctx.lineTo(500, clawY + 25);
      ctx.lineTo(490, clawY + 75);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawCharacter(ctx, 'kendra', 430, 725 - (elapsed > 1.2 ? (elapsed - 1.2) * -80 : 0), 1.04, { expr: 'shock', kendraOutfit: 'kendra-cafeteria', sweatDrops: true, time: t });
      drawCharacter(ctx, 'momo', 900, 750, 1.08, { expr: 'confident', outfit: 'cafeteria-cool', prop: 'pizza-slice', pose: 'eat-pizza', flipX: true, floatingStars: true, time: t });
      break;
    }

    case 'periscope-eyes': {
      drawBackground(ctx, 'boba-cafe', t);
      drawCharacter(ctx, 'kendra', 290, 745, 1.06, { expr: 'smirk', kendraOutfit: 'kendra-boba', lookX: 0.95, time: t });
      // Stretched cartoon periscope radar beams sweeping toward Claire & Janelle!
      const sweep = (Math.sin(t * 3.5) + 1) / 2;
      const targetX = 680 + sweep * 320;
      ctx.strokeStyle = 'rgba(255, 64, 112, 0.72)';
      ctx.lineWidth = 8;
      ctx.setLineDash([16, 10]);
      ctx.beginPath();
      ctx.moveTo(340, 320);
      ctx.quadraticCurveTo(510, 140, targetX, 340);
      ctx.stroke();
      ctx.setLineDash([]);
      // Radar target ring!
      ctx.strokeStyle = '#FF2D55';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(targetX, 340, 56, 0, Math.PI * 2);
      ctx.stroke();
      drawCharacter(ctx, 'claire', 710, 745, 0.98, { expr: 'worried', claireOutfit: 'claire-blonde', flipX: true, time: t });
      drawCharacter(ctx, 'janelle', 990, 745, 0.98, { expr: 'worried', janelleOutfit: 'janelle-boba', flipX: true, time: t });
      // Unbothered Momo waving right in front ignored!
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(120, 110, 360, 62, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#D63868';
      ctx.font = '800 26px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SCANNING FOR LAUGHS', 300, 150);
      break;
    }

    case 'reaction-vending-machine': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#FFE4EC');
      bgG.addColorStop(1, '#E0F2FE');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      // Giant vending machine housing calm Momo!
      ctx.fillStyle = '#D85A8B';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(450, 70, 540, 590, 26);
      ctx.fill();
      ctx.stroke();
      // Glass window with calm shrugging Momo inside
      ctx.fillStyle = '#FFF7FC';
      ctx.beginPath();
      ctx.roundRect(486, 110, 340, 380, 16);
      ctx.fill();
      ctx.stroke();
      drawCharacter(ctx, 'momo', 655, 650, 0.85, { expr: 'unimpressed', outfit: 'boba-street', pose: 'shrug', time: t });
      // Reaction buttons: GASP / CRY / RAGE
      ['GASP', 'CRY', 'RAGE'].forEach((lbl, i) => {
        ctx.fillStyle = i === 1 ? '#FFD166' : '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(846, 145 + i * 88, 116, 62, 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(lbl, 904, 184 + i * 88);
      });
      // Rejected coin clinking back out!
      const coinY = 510 + ((t * 180) % 120);
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(890, coinY, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCharacter(ctx, 'kendra', 235, 745, 1.08, { expr: 'flustered', kendraOutfit: 'kendra-boba', pose: 'point-right', sweatDrops: true, time: t });
      break;
    }

    case 'joke-flatline': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#F3E5F5');
      bgG.addColorStop(1, '#FCE4EC');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      // Heart monitor flatline across top!
      ctx.strokeStyle = '#FF2D55';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(80, 130);
      ctx.lineTo(360, 130);
      ctx.lineTo(400, 70);
      ctx.lineTo(440, 190);
      ctx.lineTo(480, 130);
      ctx.lineTo(1200, 130);
      ctx.stroke();
      // Winged speech bubble crashed halfway on floor with X eyes!
      const drop = Math.min(1, elapsed / 0.7);
      ctx.save();
      ctx.translate(640, 290 + drop * 210);
      ctx.rotate(drop * 0.25);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(-140, -64, 280, 128, 36);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = '800 36px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('JOKE  X_X', 0, 12);
      ctx.restore();
      drawCharacter(ctx, 'kendra', 360, 750, 1.04, { expr: 'shock', kendraOutfit: 'kendra-boba', sweatDrops: true, time: t });
      drawCharacter(ctx, 'momo', 950, 750, 1.08, { expr: 'confident', outfit: 'boba-street', prop: 'boba-cup', flipX: true, time: t });
      break;
    }

    case 'tomato-cannon-bounce': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#FFF1D6');
      bgG.addColorStop(1, '#FFD4E5');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      const p = (elapsed * 0.85) % 1;
      const bx = p < 0.5 ? 360 + p * 2 * 480 : 840 - (p - 0.5) * 2 * 480;
      const by = 320 - Math.sin(p * Math.PI) * 140;
      drawCharacter(ctx, 'kendra', 250, 745, 1.06, { expr: p > 0.82 ? 'beet' : 'smirk', kendraOutfit: 'kendra-boba', time: t });
      drawCharacter(ctx, 'momo', 970, 745, 1.08, { expr: 'confident', outfit: 'boba-street', pose: 'cross-arms', flipX: true, floatingStars: true, time: t });
      // Calm shiny shield aura on Momo
      ctx.strokeStyle = '#6FE3C8';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(970, 380, 140, Math.PI * 0.65, Math.PI * 1.35);
      ctx.stroke();
      // Giant tomato blush cannonball bouncing straight back!
      ctx.fillStyle = '#FF3B5C';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(bx, by, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 18px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BLUSH', bx, by + 6);
      break;
    }

    case 'bigger-stage-villain': {
      // Dramatic stadium spotlight slams on as Kendra wheels out a canoe-sized dart!
      ctx.fillStyle = '#1B102E';
      ctx.fillRect(0, 0, 1280, 720);
      // Giant bright spotlight cone!
      ctx.fillStyle = 'rgba(255, 240, 175, 0.24)';
      ctx.beginPath();
      ctx.moveTo(640, 0);
      ctx.lineTo(140, 720);
      ctx.lineTo(1140, 720);
      ctx.closePath();
      ctx.fill();
      // Giant canoe-sized paper dart marked "BIGGER TARGET"
      const slide = Math.min(1, elapsed / 0.65);
      ctx.save();
      ctx.translate(120 + slide * 360, 290);
      ctx.fillStyle = '#FF4D6D';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-180, 0);
      ctx.lineTo(220, -90);
      ctx.lineTo(160, 0);
      ctx.lineTo(220, 90);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 30px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BIGGER STAGE!', 30, 10);
      ctx.restore();
      drawCharacter(ctx, 'kendra', 330, 750, 1.04, { expr: 'smirk', kendraOutfit: 'kendra-rink', pose: 'point-right', time: t });
      drawCharacter(ctx, 'momo', 990, 755, 0.92, { expr: 'sideeye', outfit: 'rink-neon', flipX: true, time: t });
      break;
    }

    case 'comeback-dumpster-dive': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#FFF1D6');
      bgG.addColorStop(1, '#FFD4E5');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      // Giant recycling bin labelled "COMEBACKS"
      ctx.fillStyle = '#4A5568';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(380, 270, 520, 360, 24);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFD166';
      ctx.font = '800 44px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('COMEBACKS', 640, 440);
      // Crumpled paper balls flying out!
      for (let i = 0; i < 6; i++) {
        const fp = (t * 2 + i * 0.17) % 1;
        const px = 640 + Math.cos(i * 1.1) * fp * 320;
        const py = 260 - Math.sin(fp * Math.PI) * 190;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(px, py, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Frantic Momo popping up holding soggy note!
      const popY = Math.sin(Math.min(1, elapsed / 0.5) * Math.PI * 0.5) * 140;
      drawCharacter(ctx, 'momo', 640, 560 - popY * 0.2, 0.96, { expr: 'flustered', outfit: 'rink-neon', pose: 'hold-up', sweatDrops: true, time: t });
      break;
    }

    case 'comeback-boomerang': {
      // Hilarious orange boomerang swings back & bonks Momo + "SHE'S HURT" sign drops!
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#FFF1D6');
      bgG.addColorStop(1, '#FFD4C2');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      const bp = (elapsed * 0.72) % 1;
      const bx = 260 + Math.sin(bp * Math.PI) * 690;
      const by = 280 - Math.sin(bp * Math.PI * 2) * 120;
      drawCharacter(ctx, 'momo', 260, 750, 1.06, { expr: bp > 0.75 ? 'shock' : 'firm', outfit: 'rink-neon', sweatDrops: bp > 0.75, time: t });
      drawCharacter(ctx, 'kendra', 980, 755, 1.06, { expr: 'laugh', kendraOutfit: 'kendra-rink', flipX: true, time: t });
      // Spinning neon orange boomerang!
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(t * 14);
      ctx.strokeStyle = '#FF7A18';
      ctx.lineWidth = 24;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-48, 22);
      ctx.quadraticCurveTo(0, -40, 48, 22);
      ctx.stroke();
      ctx.restore();
      if (elapsed > 1.05) {
        ctx.fillStyle = '#FF4D6D';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.roundRect(100, 78, 320, 78, 18);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 32px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('BONK! SHE’S HURT', 260, 128);
      }
      break;
    }

    case 'nerve-jackpot': {
      // Carnival strength tester labelled "NERVE" hits the bell while Claire & Janelle howl!
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#FFF1D6');
      bgG.addColorStop(1, '#FFE4EC');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      // Tall strength tester tower
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(570, 90, 140, 520, 22);
      ctx.fill();
      ctx.stroke();
      const puck = Math.min(1, elapsed / 0.6);
      ctx.fillStyle = '#FF2D55';
      ctx.beginPath();
      ctx.roundRect(584, 570 - puck * 410, 112, puck * 410, 12);
      ctx.fill();
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(640, 88, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DING!', 640, 96);
      drawCharacter(ctx, 'kendra', 230, 745, 1.04, { expr: 'smirk', kendraOutfit: 'kendra-rink', time: t });
      drawCharacter(ctx, 'claire', 880, 745, 0.96, { expr: 'laugh', claireOutfit: 'claire-blonde', flipX: true, time: t });
      drawCharacter(ctx, 'janelle', 1090, 745, 0.96, { expr: 'laugh', janelleOutfit: 'janelle-rink', flipX: true, time: t });
      drawCharacter(ctx, 'momo', 410, 770, 0.88, { expr: 'worried', outfit: 'rink-neon', sweatDrops: true, time: t });
      break;
    }

    case 'face-control-panel': {
      // Three levers cycling Momo's face smoothly back to calm neutral!
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#E8EAF6');
      bgG.addColorStop(1, '#FCE4EC');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      drawCharacter(ctx, 'momo', 390, 750, 1.15, { expr: elapsed < 0.7 ? 'flustered' : elapsed < 1.3 ? 'glare' : 'unimpressed', outfit: 'rink-neon', time: t });
      // Three toggle lever switches on right!
      ['GRIN: OFF', 'FROWN: OFF', 'SNAP: NOPE'].forEach((lbl, i) => {
        const y = 170 + i * 145;
        ctx.fillStyle = i === 2 ? '#2F8C7E' : '#4A5568';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.roundRect(700, y, 470, 94, 46);
        ctx.fill();
        ctx.stroke();
        const done = elapsed > i * 0.5 + 0.25;
        ctx.fillStyle = done ? '#6FE3C8' : '#FF5E8E';
        ctx.beginPath();
        ctx.arc(done ? 752 : 1118, y + 47, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 30px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(lbl, 945, y + 58);
      });
      break;
    }

    case 'laugh-balloon-leak': {
      // Giant "HA HA" balloon shrivels down and flops onto awkward Janelle's head!
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#E3F2FD');
      bgG.addColorStop(1, '#F3E5F5');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      const shrink = Math.max(0.28, 1 - elapsed * 0.28);
      ctx.save();
      ctx.translate(640, 270 + (1 - shrink) * 210);
      ctx.scale(shrink, shrink);
      ctx.fillStyle = '#FF8FAB';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.ellipse(0, 0, 260, 160, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 72px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HA HA', 0, 22);
      ctx.restore();
      const count = Math.min(3, Math.floor(elapsed / 0.65) + 1);
      ctx.fillStyle = '#6B48B8';
      ctx.font = '800 58px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${count}...`, 260, 145);
      drawCharacter(ctx, 'momo', 290, 750, 1.06, { expr: 'unimpressed', outfit: 'rink-neon', pose: 'cross-arms', time: t });
      drawCharacter(ctx, 'janelle', 960, 750, 1.02, { expr: 'worried', janelleOutfit: 'janelle-rink', sweatDrops: true, flipX: true, time: t });
      break;
    }

    case 'tiny-mic-drop': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#2F1942');
      bgG.addColorStop(1, '#5B2C6F');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      // Giant dramatic floor crack underneath a thimble-sized microphone!
      ctx.strokeStyle = '#180B24';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(640, 560);
      ctx.lineTo(500, 620);
      ctx.moveTo(640, 560);
      ctx.lineTo(790, 610);
      ctx.moveTo(640, 560);
      ctx.lineTo(660, 680);
      ctx.stroke();
      // Tiny mic with sparkles
      ctx.fillStyle = '#CBD5E0';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.fillRect(628, 520, 24, 34);
      ctx.beginPath();
      ctx.arc(640, 514, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCharacter(ctx, 'momo', 300, 745, 1.06, { expr: 'unimpressed', outfit: 'rink-neon', floatingStars: true, time: t });
      drawCharacter(ctx, 'kendra', 980, 745, 1.06, { expr: 'shock', kendraOutfit: 'kendra-rink', flipX: true, sweatDrops: true, time: t });
      ctx.fillStyle = '#FFD166';
      ctx.font = '800 54px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BOOM.', 640, 150);
      break;
    }

    case 'baby-kendra': {
      // Kendra shrinks into a toddler high chair while Momo & Tori calmly play air hockey!
      drawBackground(ctx, 'roller-rink', t);
      ctx.fillStyle = 'rgba(20, 16, 40, 0.25)';
      ctx.fillRect(0, 0, 1280, 720);
      // High chair frame
      ctx.fillStyle = '#F7CAD0';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
      ctx.fillRect(190, 440, 220, 175);
      ctx.strokeRect(190, 440, 220, 175);
      drawCharacter(ctx, 'kendra', 300, 620, 0.68, { expr: 'glare', kendraOutfit: 'kendra-rink', pose: 'panic', sweatDrops: true, time: t });
      // White baby rattle shaking!
      ctx.fillStyle = '#6FE3C8';
      ctx.beginPath();
      ctx.arc(410, 415 + Math.sin(t * 22) * 14, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Calm Momo & Tori hanging out on right!
      drawCharacter(ctx, 'momo', 800, 750, 1.02, { expr: 'confident', outfit: 'rink-neon', pose: 'celebrate', floatingStars: true, time: t });
      drawCharacter(ctx, 'tori', 1050, 750, 1.02, { expr: 'laugh', toriOutfit: 'rink-tori', flipX: true, time: t });
      break;
    }

    case 'two-bad-doors': {
      ctx.fillStyle = '#FCE4EC';
      ctx.fillRect(0, 0, 640, 720);
      ctx.fillStyle = '#E8EAF6';
      ctx.fillRect(640, 0, 640, 720);
      ctx.fillStyle = INK;
      ctx.fillRect(634, 0, 12, 720);
      ctx.fillStyle = '#D63868';
      ctx.font = '800 32px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('OPTION A: QUIT', 320, 96);
      ctx.fillText('OPTION B: FIGHT', 960, 96);
      // Left: Momo stuck in mop closet
      drawCharacter(ctx, 'momo', 320, 750, 0.96, { expr: 'worried', outfit: 'stage-dance', sweatDrops: true, time: t });
      // Right: Momo & Kendra tug-of-war over golden center star!
      drawCharacter(ctx, 'momo', 780, 750, 0.92, { expr: 'glare', outfit: 'stage-dance', time: t });
      drawCharacter(ctx, 'kendra', 1120, 750, 0.92, { expr: 'glare', kendraOutfit: 'kendra-stage', flipX: true, time: t });
      ctx.fillStyle = '#FFD166';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(950 + Math.sin(t * 14) * 18, 360, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'boxing-the-conductor': {
      drawBackground(ctx, 'auditorium-stage', t);
      drawCharacter(ctx, 'kendra', 330, 750, 1.06, { expr: elapsed < 0.8 ? 'glare' : 'shock', kendraOutfit: 'kendra-stage', time: t });
      drawCharacter(ctx, 'momo', 920, 750, 1.08, { expr: 'confident', outfit: 'stage-dance', pose: 'hold-up', flipX: true, floatingStars: true, time: t });
      // Giant floating gold star floating smoothly onto Kendra's shoulder!
      const gx = 790 - Math.min(1, elapsed / 0.9) * 340;
      ctx.fillStyle = '#FFD166';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(gx, 320, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = '800 32px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★', gx, 332);
      break;
    }

    case 'desperate-fan-momo': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#FFF1F5');
      bgG.addColorStop(1, '#FFD4E5');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      drawFloatingHearts(ctx, 410, 260, t, 5);
      drawCharacter(ctx, 'momo', 350, 755, 1.04, { expr: 'flustered', outfit: 'stage-dance', pose: 'hold-up', sweatDrops: true, time: t });
      drawCharacter(ctx, 'kendra', 950, 750, 1.04, { expr: 'unimpressed', kendraOutfit: 'kendra-stage', flipX: true, time: t });
      // Giant glitter sign "KENDRA IS MY OXYGEN" stamped NOPE!
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#FF5E8E';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(140, 120, 540, 92, 22);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#D63868';
      ctx.font = '800 28px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('“KENDRA IS MY OXYGEN!”', 410, 178);
      if (elapsed > 0.7) {
        ctx.save();
        ctx.translate(640, 360);
        ctx.rotate(-0.18);
        ctx.fillStyle = '#E63946';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.roundRect(-180, -68, 360, 136, 20);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 64px "Bricolage Grotesque", sans-serif';
        ctx.fillText('NOPE!', 0, 22);
        ctx.restore();
      }
      break;
    }

    case 'detective-strength-hunt': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#E0F2FE');
      bgG.addColorStop(1, '#F3E8FF');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      drawCharacter(ctx, 'momo', 300, 750, 1.06, { expr: 'confident', outfit: 'stage-dance', pose: 'hold-up', time: t });
      drawCharacter(ctx, 'kendra', 950, 750, 1.02, { expr: 'sideeye', kendraOutfit: 'kendra-stage', flipX: true, time: t });
      // Giant shiny diamond magnifying glass spotting "FAST COUNTS" gem!
      const mx = 620 + Math.sin(t * 2.5) * 40;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.strokeStyle = '#2B56C6';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(mx, 310, 120, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2F8C7E';
      ctx.font = '800 28px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FAST COUNTS', mx, 318);
      break;
    }

    case 'three-take-clapper': {
      drawBackground(ctx, 'auditorium-stage', t);
      const take = elapsed < 0.8 ? 1 : elapsed < 1.6 ? 2 : 3;
      // Big movie clapperboard badge!
      ctx.fillStyle = '#1E1428';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(420, 56, 440, 120, 20);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFD166';
      ctx.font = '800 54px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`TAKE ${take} OF 3`, 640, 134);
      drawCharacter(ctx, 'kendra', 300, 750, 0.98, { expr: take === 3 ? 'confident' : 'shock', kendraOutfit: 'kendra-stage', pose: take === 3 ? 'celebrate' : 'panic', time: t });
      drawCharacter(ctx, 'momo', 640, 750, 1.02, { expr: take === 3 ? 'laugh' : 'worried', outfit: 'stage-dance', pose: take === 3 ? 'celebrate' : 'shrug', time: t });
      drawCharacter(ctx, 'tori', 980, 750, 0.98, { expr: take === 3 ? 'laugh' : 'flustered', toriOutfit: 'stage-tori', pose: take === 3 ? 'celebrate' : 'panic', time: t });
      if (take === 3) drawConfetti(ctx, 1280, 720, t);
      break;
    }

    case 'victory-banner-collapse': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#FFF5D6');
      bgG.addColorStop(1, '#2D1938');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      const snap = Math.max(0, elapsed - 0.65);
      // "PROBLEM SOLVED" banner tilting & dropping when rope snaps!
      ctx.save();
      ctx.translate(640, 170 + Math.min(200, snap * 220));
      ctx.rotate(Math.min(0.45, snap * 0.6));
      ctx.fillStyle = '#2F8C7E';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(-270, -56, 540, 112, 20);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 42px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PROBLEM SOLVED!', 0, 14);
      ctx.restore();
      drawCharacter(ctx, 'momo', 440, 750, 1.06, { expr: elapsed > 0.7 ? 'sideeye' : 'confident', outfit: 'stage-dance', time: t });
      drawCharacter(ctx, 'kendra', 950, 750, 1.04, { expr: 'smirk', kendraOutfit: 'kendra-diner', flipX: true, time: t });
      break;
    }

    case 'eviction-denied': {
      drawBackground(ctx, 'pizza-diner', t);
      drawCharacter(ctx, 'momo', 300, 750, 1.04, { expr: 'flustered', outfit: 'diner-chic', pose: 'point-right', sweatDrops: true, time: t });
      drawCharacter(ctx, 'kendra', 980, 750, 1.04, { expr: 'smirk', kendraOutfit: 'kendra-diner', prop: 'pizza-slice', pose: 'eat-pizza', flipX: true, time: t });
      // Giant floating deed sign: "MY BUILDING"
      ctx.fillStyle = '#FFF7EB';
      ctx.strokeStyle = '#C94C5F';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.roundRect(450, 130, 380, 180, 22);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#C94C5F';
      ctx.font = '800 38px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DEED:', 640, 198);
      ctx.fillStyle = INK;
      ctx.fillText('NOT MY HOUSE', 640, 260);
      break;
    }

    case 'brain-courtroom-chase': {
      drawBackground(ctx, 'pizza-diner', t);
      const run = ((t * 0.85) % 1) * 420;
      // Scoreboard at top!
      ctx.fillStyle = '#1E1428';
      ctx.strokeStyle = '#FFD166';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(420, 44, 440, 96, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFD166';
      ctx.font = '800 36px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('CHASED OUT: 1', 640, 105);
      drawCharacter(ctx, 'kendra', 230 + run, 750, 1.06, { expr: 'laugh', kendraOutfit: 'kendra-diner', pose: 'run', motionLines: true, time: t });
      drawCharacter(ctx, 'momo', 680 + run, 750, 1.04, { expr: 'shock', outfit: 'diner-chic', pose: 'run', sweatDrops: true, motionLines: true, time: t });
      break;
    }

    case 'lift-myself-off-menu': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#FFF1D6');
      bgG.addColorStop(1, '#FCE4EC');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      // Giant empty plate with bold "SOLD OUT" red stamp!
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.ellipse(420, 450, 220, 110, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E63946';
      ctx.font = '800 54px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SOLD OUT', 420, 468);
      drawCharacter(ctx, 'kendra', 910, 750, 1.08, { expr: 'shock', kendraOutfit: 'kendra-diner', flipX: true, sweatDrops: true, time: t });
      break;
    }

    case 'doorstep-parcel': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#E3F2FD');
      bgG.addColorStop(1, '#FFF3E0');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      // Closed porch door on right
      ctx.fillStyle = '#C94C5F';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.fillRect(720, 120, 320, 520);
      ctx.strokeRect(720, 120, 320, 520);
      drawCharacter(ctx, 'kendra', 410, 750, 1.06, { expr: 'stung', kendraOutfit: 'kendra-diner', pose: 'cross-arms', time: t });
      // Giant shipping label: "RETURN TO SENDER"
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E63946';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(140, 100, 490, 86, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E63946';
      ctx.font = '800 34px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('RETURN TO SENDER', 385, 155);
      break;
    }

    case 'lonely-queen-booth': {
      drawBackground(ctx, 'pizza-diner', t);
      ctx.fillStyle = 'rgba(18, 12, 32, 0.34)';
      ctx.fillRect(0, 0, 1280, 720);
      drawCharacter(ctx, 'kendra', 640, 750, 1.08, { expr: 'stung', kendraOutfit: 'kendra-diner', sweatDrops: true, time: t });
      // Rolling cartoon tumbleweed!
      const tx = ((t * 210) % 1480) - 100;
      ctx.save();
      ctx.translate(tx, 540 - Math.abs(Math.sin(t * 7)) * 36);
      ctx.rotate(t * 5);
      ctx.strokeStyle = '#D4A373';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.moveTo(-36, -16);
      ctx.lineTo(36, 16);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#FFD166';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(380, 82, 520, 84, 22);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = '800 34px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('“ROOM WINNER” OF 0', 640, 136);
      break;
    }

    case 'secret-third-button': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#1D1A3B');
      bgG.addColorStop(1, '#3A2E5C');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      // Two classic buttons + glowing secret third button!
      [['FIGHT', '#E63946', 240], ['SWALLOW IT', '#5C677D', 640], ['ASK?', '#2F9E66', 1040]].forEach(([lbl, col, bx], i) => {
        const show = i < 2 || elapsed > 0.65;
        if (!show) return;
        ctx.fillStyle = col as string;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = i === 2 ? 11 : 7;
        ctx.beginPath();
        ctx.roundRect((bx as number) - 165, 290, 330, 140, 36);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 38px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(lbl as string, bx as number, 372);
      });
      break;
    }

    case 'armor-zipper': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#E3F2FD');
      bgG.addColorStop(1, '#FCE4EC');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      // Cute soft rain cloud over Kendra
      ctx.fillStyle = '#90A4AE';
      ctx.beginPath();
      ctx.arc(360, 150, 56, 0, Math.PI * 2);
      ctx.arc(430, 140, 68, 0, Math.PI * 2);
      ctx.arc(500, 154, 50, 0, Math.PI * 2);
      ctx.fill();
      drawCharacter(ctx, 'kendra', 430, 750, 1.0, { expr: 'worried', kendraOutfit: 'kendra-courtyard', sweatDrops: true, time: t });
      drawCharacter(ctx, 'momo', 910, 750, 1.06, { expr: 'sweet', outfit: 'courtyard-preppy', flipX: true, time: t });
      // Cozy pastel umbrella tilted over Kendra!
      ctx.fillStyle = '#F09BB9';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(620, 260, 130, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'slot-machine-eyeroll': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#2B1633');
      bgG.addColorStop(1, '#682644');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      // Giant slot machine reel header: FINE | FINE | FINE!
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#FFD166';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.roundRect(220 + i * 290, 96, 250, 140, 20);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#D63868';
        ctx.font = '800 54px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('FINE', 345 + i * 290, 184);
      }
      drawCharacter(ctx, 'kendra', 640, 765, 1.08, { expr: 'eyeroll', kendraOutfit: 'kendra-courtyard', pose: 'eyeroll', time: t });
      break;
    }

    case 'empty-reason-box': {
      ctx.fillStyle = '#1E1428';
      ctx.fillRect(0, 0, 1280, 720);
      // Giant spotlight cone onto empty box!
      ctx.fillStyle = 'rgba(255,244,196,0.22)';
      ctx.beginPath();
      ctx.moveTo(640, 0);
      ctx.lineTo(260, 720);
      ctx.lineTo(1020, 720);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#C9986B';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.fillRect(460, 340, 360, 240);
      ctx.strokeRect(460, 340, 360, 240);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 32px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MY REASONS', 640, 470);
      // Little fluttering cartoon moth flying out!
      const mx = 640 + Math.sin(t * 6) * 160;
      const my = 260 - ((t * 60) % 160);
      ctx.fillStyle = '#FFF5D6';
      ctx.beginPath();
      ctx.ellipse(mx - 14, my, 18, 10, -0.3, 0, Math.PI * 2);
      ctx.ellipse(mx + 14, my, 18, 10, 0.3, 0, Math.PI * 2);
      ctx.fill();
      drawCharacter(ctx, 'kendra', 230, 750, 1.0, { expr: 'flustered', kendraOutfit: 'kendra-courtyard', sweatDrops: true, time: t });
      drawCharacter(ctx, 'momo', 1050, 750, 1.04, { expr: 'confident', outfit: 'courtyard-preppy', flipX: true, time: t });
      break;
    }

    case 'insult-card-declined': {
      // Hilarious "DECLINED" card-reader gag for "Kendra's comments didn't even register anymore"!
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#E3F2FD');
      bgG.addColorStop(1, '#FCE4EC');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      // Giant red DECLINED card-reader terminal!
      ctx.fillStyle = '#2B2D42';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(450, 96, 380, 260, 26);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FF3B5C';
      ctx.beginPath();
      ctx.roundRect(486, 132, 308, 118, 14);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 44px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DECLINED', 640, 206);
      ctx.fillStyle = '#FFD166';
      ctx.font = '800 22px "JetBrains Mono", monospace';
      ctx.fillText('RECEIPT: “WHO?”', 640, 312);
      drawCharacter(ctx, 'kendra', 235, 750, 1.06, { expr: 'flustered', kendraOutfit: 'kendra-courtyard', pose: 'panic', sweatDrops: true, time: t });
      drawCharacter(ctx, 'momo', 1025, 750, 1.08, { expr: 'confident', outfit: 'courtyard-preppy', prop: 'sketchbook', flipX: true, floatingStars: true, time: t });
      break;
    }

    case 'lunch-scholars': {
      drawBackground(ctx, 'cafeteria-busy', t);
      drawCharacter(ctx, 'paige', 260, 750, 1.02, { expr: 'smirk', paigeOutfit: 'paige-cafeteria', pose: 'point-right', time: t });
      drawCharacter(ctx, 'janelle', 590, 750, 1.02, { expr: 'worried', janelleOutfit: 'janelle-thrift', time: t });
      // Claire intently looking straight down avoiding drama!
      drawCharacter(ctx, 'claire', 990, 750, 1.0, { expr: 'worried', claireOutfit: 'claire-blonde', prop: 'lunch-tray', lookY: 0.9, sweatDrops: true, time: t });
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(790, 110, 390, 72, 20);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4F7A5D';
      ctx.font = '800 26px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('“WOW, INTERESTING PEA...”', 985, 155);
      break;
    }

    case 'shield-to-umbrella': {
      drawBackground(ctx, 'cafeteria-busy', t);
      drawCharacter(ctx, 'paige', 220, 750, 1.0, { expr: 'shock', paigeOutfit: 'paige-cafeteria', time: t });
      drawCharacter(ctx, 'momo', 760, 750, 1.06, { expr: 'confident', outfit: 'cafeteria-cool', floatingStars: true, time: t });
      drawCharacter(ctx, 'janelle', 1020, 750, 1.02, { expr: 'shy-smile', janelleOutfit: 'janelle-thrift', flipX: true, time: t });
      // Big warm emerald umbrella shielding both Momo & Janelle!
      ctx.fillStyle = '#4F7A5D';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(890, 290, 240, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'bubble-force-field': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#E3F2FD');
      bgG.addColorStop(1, '#FCE4EC');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      drawCharacter(ctx, 'momo', 880, 750, 1.08, { expr: 'confident', outfit: 'sunset-cozy', floatingStars: true, time: t });
      // Shimmering iridescent bubble dome around Momo!
      ctx.fillStyle = 'rgba(130, 220, 255, 0.22)';
      ctx.strokeStyle = '#6FE3C8';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(880, 400, 225, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Foam dart bouncing back onto Kendra!
      const p = (elapsed * 0.9) % 1;
      const dx = p < 0.5 ? 360 + p * 2 * 290 : 650 - (p - 0.5) * 2 * 290;
      ctx.fillStyle = '#FF4D6D';
      ctx.fillRect(dx - 28, 360, 56, 20);
      drawCharacter(ctx, 'kendra', 270, 750, 1.04, { expr: 'shock', kendraOutfit: 'kendra-cafeteria', sweatDrops: true, time: t });
      break;
    }

    case 'mood-remote': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#FCE4EC');
      bgG.addColorStop(1, '#E8EAF6');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      drawCharacter(ctx, 'kendra', 260, 750, 1.06, { expr: 'beet', kendraOutfit: 'kendra-cafeteria', pose: 'point-right', sweatDrops: true, time: t });
      // Momo calmly holding up two AA batteries!
      drawCharacter(ctx, 'momo', 950, 750, 1.08, { expr: 'smirk', outfit: 'sunset-cozy', pose: 'hold-up', flipX: true, time: t });
      [755, 815].forEach((bx) => {
        ctx.fillStyle = '#FFD166';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 6;
        ctx.fillRect(bx, 220, 42, 86);
        ctx.strokeRect(bx, 220, 42, 86);
        ctx.fillStyle = '#2F8C7E';
        ctx.fillRect(bx + 12, 206, 18, 14);
      });
      ctx.fillStyle = '#2B1633';
      ctx.font = '800 32px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('NO BATTERIES, BESTIE', 795, 165);
      break;
    }

    case 'recap-sticker-slam': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#FFF7F0');
      bgG.addColorStop(1, '#FFE2EC');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      drawCharacter(ctx, 'momo', 640, 760, 1.08, { expr: 'laugh', outfit: 'sunset-cozy', pose: 'celebrate', floatingStars: true, time: t });
      const stickers = ['1 OWN', '2 PAUSE', '3 CREDIT', '4 LEAVE', '5 ASK', '6 DEFEND'];
      stickers.forEach((lbl, i) => {
        const show = elapsed > i * 0.25;
        if (!show) return;
        const x = i < 3 ? 210 : 1070;
        const y = 175 + (i % 3) * 165;
        ctx.fillStyle = '#D85A8B';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.roundRect(x - 135, y - 48, 270, 96, 22);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 32px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(lbl, x, y + 10);
      });
      break;
    }

    case 'momo-balance-poll': {
      const bgG = ctx.createLinearGradient(0, 0, 0, 720);
      bgG.addColorStop(0, '#F3E8FF');
      bgG.addColorStop(1, '#FFE2F0');
      ctx.fillStyle = bgG;
      ctx.fillRect(0, 0, 1280, 720);
      const tilt = Math.sin(t * 3.8) * 0.14;
      drawCharacter(ctx, 'momo', 640, 765, 1.08, { expr: 'laugh', outfit: 'sunset-cozy', pose: 'shrug', time: t });
      // Giant floating "2" & "4" balloons bobbing like a balance scale!
      ctx.save();
      ctx.translate(640, 260);
      ctx.rotate(tilt);
      ctx.fillStyle = '#6B48B8';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(-320, 0, 96, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2B56C6';
      ctx.beginPath();
      ctx.arc(320, 0, 96, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 84px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('2', -320, 28);
      ctx.fillText('4', 320, 28);
      ctx.restore();
      break;
    }
  }
}

export function drawBrollFrame(
  ctx: CanvasRenderingContext2D,
  spec: BrollFrameSpec,
  shotElapsed: number,
  globalTimeSec: number
) {
  const startAt = spec.at ?? 0.14;
  const dt = shotElapsed - startAt;
  if (dt < 0) return;

  // Full-screen animated movie cutaway mode (e.g., pressed-panini!)
  if (spec.fullScreen) {
    ctx.save();
    drawMiniBrollScene(ctx, spec.id, dt, globalTimeSec);
    ctx.restore();
    return;
  }

  const enter = easeOutBack(Math.min(1, dt / 0.36));
  const side = spec.side ?? 'right';
  const accent = spec.accent ?? '#D63868';
  const fw = 414;
  const fh = 282;
  const vw = fw - 20;
  const vh = 226;
  const targetX = side === 'left' ? 32 : 1280 - fw - 32;
  const targetY = 136 + Math.sin(globalTimeSec * 2.1) * 3.5;
  const tilt = side === 'left' ? -0.032 : 0.032;

  ctx.save();
  ctx.translate(targetX + fw / 2, targetY + fh / 2);
  ctx.rotate(tilt);
  ctx.scale(0.84 + 0.16 * enter, 0.84 + 0.16 * enter);
  ctx.translate(-fw / 2, -fh / 2);

  // Drop shadow
  ctx.fillStyle = 'rgba(20, 12, 28, 0.28)';
  ctx.beginPath();
  ctx.roundRect(8, 12, fw, fh, 18);
  ctx.fill();

  // Crisp glossy cream Polaroid / tablet B-roll bezel
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = 'rgba(46, 26, 40, 0.16)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(0, 0, fw, fh, 18);
  ctx.fill();
  ctx.stroke();

  // Clipped live mini-movie viewport
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(10, 10, vw, vh, 12);
  ctx.clip();

  // Scale 1280x720 world cleanly to fill 348x200 viewport!
  const scaleX = vw / 1280;
  const scaleY = vh / 720;
  const s = Math.max(scaleX, scaleY) * (1.03 + Math.min(0.05, dt * 0.012));
  const offX = (vw - 1280 * s) / 2;
  const offY = (vh - 720 * s) / 2 + 12;
  ctx.save();
  ctx.translate(10 + offX, 10 + offY);
  ctx.scale(s, s);
  drawMiniBrollScene(ctx, spec.id, dt, globalTimeSec);
  ctx.restore();

  // Subtle top video vignette + blinking "CLIP" pill inside frame
  const dotPulse = 0.55 + 0.45 * Math.sin(globalTimeSec * 6.0);
  ctx.fillStyle = 'rgba(26, 16, 32, 0.62)';
  ctx.beginPath();
  ctx.roundRect(20, 18, 68, 22, 11);
  ctx.fill();
  ctx.fillStyle = `rgba(255, 76, 118, ${dotPulse})`;
  ctx.beginPath();
  ctx.arc(32, 29, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('B-ROLL', 42, 29.5);

  // Optional crossed-out red circle across the mini-video (e.g., "NOT THIS!")
  if (spec.crossed && dt > 0.35) {
    const cp = easeOutBack(Math.min(1, (dt - 0.35) / 0.28));
    ctx.save();
    ctx.translate(10 + vw / 2, 10 + vh / 2);
    ctx.scale(cp, cp);
    ctx.strokeStyle = 'rgba(232, 48, 78, 0.92)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.moveTo(-44, 44);
    ctx.lineTo(44, -44);
    ctx.stroke();
    ctx.restore();
  }

  // Optional punchy stamp inside B-roll corner
  if (spec.stamp && dt >= (spec.stampAt ?? 0.55)) {
    const sp = easeOutBack(Math.min(1, (dt - (spec.stampAt ?? 0.55)) / 0.26));
    ctx.save();
    ctx.translate(fw - 88, 44);
    ctx.rotate(0.11);
    ctx.scale(sp, sp);
    ctx.fillStyle = accent;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-64, -17, 128, 34, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 14px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spec.stamp, 0, 0.5);
    ctx.restore();
  }
  ctx.restore();

  // Caption strip at bottom of Polaroid frame
  if (spec.label) {
    ctx.fillStyle = '#261C2E';
    ctx.font = '800 16px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spec.label, fw / 2, vh + 31);
  }

  // Cute pastel washi tape strip holding the frame to Momo's screen!
  drawWashiTape(ctx, fw / 2, -2, 86, 20, side === 'left' ? '#FFD6E6' : '#DCEEFF', side === 'left' ? 0.06 : -0.06);

  ctx.restore();
}

export function drawSelfiePreview(
  ctx: CanvasRenderingContext2D,
  spec: SelfiePreviewSpec,
  shotElapsed: number,
  globalTimeSec: number
) {
  const startAt = spec.at ?? 0.08;
  const dt = shotElapsed - startAt;
  if (dt < 0) return;

  const enter = easeOutBack(Math.min(1, dt / 0.32));
  const side = spec.side ?? 'right';
  const pw = 290;
  const ph = 358;
  const targetX = side === 'left' ? 42 : 1280 - pw - 42;
  const targetY = 122 + Math.sin(globalTimeSec * 2.2) * 3;

  ctx.save();
  ctx.translate(targetX + pw / 2, targetY + ph / 2);
  ctx.rotate(side === 'left' ? -0.05 : 0.05);
  ctx.scale(0.8 + 0.2 * enter, 0.8 + 0.2 * enter);
  ctx.translate(-pw / 2, -ph / 2);

  // Phone drop shadow
  ctx.fillStyle = 'rgba(18, 10, 26, 0.34)';
  ctx.beginPath();
  ctx.roundRect(10, 14, pw, ph, 32);
  ctx.fill();

  // Sleek glossy rose-gold phone body
  ctx.fillStyle = '#2B1F30';
  ctx.strokeStyle = '#FFD4E6';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(0, 0, pw, ph, 32);
  ctx.fill();
  ctx.stroke();

  // Inner camera gallery viewport
  const sx = 12;
  const sy = 36;
  const sw = pw - 24;
  const sh = ph - 78;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(sx, sy, sw, sh, 18);
  ctx.clip();

  // Draw the live pastel rink selfie inside the phone!
  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(sw / 1280, sh / 720);
  // Zoomed upward selfie crop so all 4 girls fill the frame clearly
  ctx.translate(-120, -40);
  ctx.scale(1.22, 1.22);
  drawBackground(ctx, 'roller-rink', globalTimeSec);
  // Group selfie pose: Kendra grinning front-left, Tori & Claire peeking, Momo caught at awkward wide-angle!
  drawCharacter(ctx, 'claire', 235, 765, 1.02, { expr: 'laugh', claireOutfit: 'claire-blonde', time: globalTimeSec });
  drawCharacter(ctx, 'kendra', 465, 780, 1.18, { expr: 'smirk', kendraOutfit: 'kendra-rink', pose: 'wave', time: globalTimeSec });
  drawCharacter(ctx, 'tori', 735, 775, 1.04, { expr: 'sweet', toriOutfit: 'rink-tori', time: globalTimeSec });
  drawCharacter(ctx, 'momo', 955, 795, 1.15, { expr: 'shock', outfit: 'rink-neon', flipX: true, time: globalTimeSec });
  ctx.restore();

  // Quick white shutter flash right when photo pops up
  if (dt < 0.25) {
    ctx.fillStyle = `rgba(255, 255, 255, ${(1 - dt / 0.25) * 0.9})`;
    ctx.fillRect(sx, sy, sw, sh);
  }

  // Highlight Momo with a pulsing red circle + cheeky zoom arrow!
  if (spec.highlightMomo && dt >= (spec.highlightAt ?? 0.35)) {
    const hp = easeOutBack(Math.min(1, (dt - (spec.highlightAt ?? 0.35)) / 0.28));
    const pulse = 1 + Math.sin(globalTimeSec * 8) * 0.06;
    const cx = sx + sw * 0.77;
    const cy = sy + sh * 0.39;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(hp * pulse, hp * pulse);
    ctx.strokeStyle = '#FF2D55';
    ctx.lineWidth = 4.5;
    ctx.setLineDash([8, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Cheeky label pill pointing at Momo's selfie angle
    ctx.fillStyle = '#FF2D55';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(sx + sw * 0.44, sy + sh * 0.08, 128, 26, 13);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 11px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('“DELETE THIS?”', sx + sw * 0.44 + 64, sy + sh * 0.08 + 13.5);
  }

  // Top gallery counter pill inside phone
  ctx.fillStyle = 'rgba(20, 14, 28, 0.65)';
  ctx.beginPath();
  ctx.roundRect(sx + 8, sy + 8, 86, 22, 11);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('IMG_042', sx + 20, sy + 19.5);
  ctx.restore();

  // Phone speaker notch
  ctx.fillStyle = '#120B16';
  ctx.beginPath();
  ctx.roundRect(pw / 2 - 36, 13, 72, 10, 5);
  ctx.fill();

  // Bottom gallery caption / trash icon bar
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(spec.caption ?? 'Rink Selfie • Trash?', pw / 2, ph - 21);

  // Subtle glow edge highlight
  ctx.strokeStyle = INK;
  ctx.globalAlpha = 0.08;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(0, 0, pw, ph, 32);
  ctx.stroke();

  ctx.restore();
}
