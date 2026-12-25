import {
  drawAnimeEye,
  drawAnimeLegs,
  drawArm,
  drawCelCircle,
  drawCelRect,
  drawHairSheen,
  drawHeart,
  drawHeroTorso,
  drawSoftBlush,
  drawStar,
  INK,
  linGrad,
  radialGlow,
  SpriteCtx,
  teamTint,
} from './helpers';

export function drawDoraemonUnit(s: SpriteCtx, kind: string): boolean {
  const { ctx, team, time, walkPhase, idSeed, flash, special } = s;

  switch (kind) {
    case 'doraemon': {
      const blueTop = team === 'free' ? '#5DD3FF' : teamTint(team, '#5DD3FF');
      const blueMid = team === 'free' ? '#0EA5E9' : teamTint(team, '#0EA5E9');
      const blueDeep = team === 'free' ? '#0369A1' : teamTint(team, '#0369A1');
      const outline = '#0F2540';

      // Orbiting 4D gadget sparkle ring behind body
      if (!flash) {
        ctx.save();
        ctx.globalAlpha = 0.24;
        ctx.strokeStyle = '#7DD3FC';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 4]);
        ctx.lineDashOffset = -time * 16;
        ctx.beginPath();
        ctx.ellipse(0, -1, 13.8, 12.2, -0.18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Sculpted articulated legs & round glossy white robot cat feet
      drawAnimeLegs(ctx, walkPhase, 4.4, 4.6, 6.2, 4.5, blueMid, '#FFFFFF', '#FFFFFF', '#CBD5E1', flash, outline);

      // Cute glossy red ball tail with curved spring rod
      if (!flash) {
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(-7.2, 2.5);
        ctx.quadraticCurveTo(-10.2, 2.8, -11.6, 0.8);
        ctx.stroke();
      }
      drawCelCircle(ctx, -12.4, 0.4, 2.9, '#F43F5E', flash, 'rgba(136,19,55,0.4)', 'rgba(255,255,255,0.82)', 1.45);

      // Back arm reaching dynamically with round white glove-hand
      drawArm(ctx, -6.8, -4.6, -10.8, -1.5, -11.8, 1.5, 4.0, blueDeep, '#FFFFFF', flash);

      // Plump shaded robot cat torso with crisp white belly & gleaming 4D pocket
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, -1.0, 10.1, 8.9, 0, 0, Math.PI * 2);
      ctx.fillStyle = linGrad(ctx, -6, -9, 7, 8, blueTop, blueMid, blueDeep, flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        // Belly radial sheen
        const bg = ctx.createRadialGradient(0.4, -2, 1, 1.6, 0.5, 7.6);
        bg.addColorStop(0, '#FFFFFF');
        bg.addColorStop(0.75, '#F8FAFC');
        bg.addColorStop(1, '#CBD5E1');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.ellipse(1.7, 0.3, 7.2, 6.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(15, 37, 64, 0.2)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
        // Iconic 4D pocket with golden rim glow
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        ctx.arc(1.9, 0.1, 4.6, 0.06 * Math.PI, 0.94 * Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(-2.1, 0.8);
        ctx.lineTo(5.9, 0.8);
        ctx.stroke();
        // Side cel rim light
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(-1, -1.5, 8.8, Math.PI * 0.95, Math.PI * 1.45);
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.ellipse(0, -1.0, 10.1, 8.9, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Rich ruby collar & detailed gleaming golden bell with shine
      drawCelRect(ctx, -7.4, -8.3, 14.8, 3.1, 1.5, '#EF4444', flash, 'rgba(127,29,29,0.4)', 'rgba(255,255,255,0.62)', 1.5);
      if (!flash) {
        radialGlow(ctx, 2.3, -5.6, 5.2, 'rgba(253,224,71,0.55)');
      }
      drawCelCircle(ctx, 2.3, -5.6, 3.2, '#FACC15', flash, 'rgba(161,98,7,0.4)', 'rgba(255,255,255,0.92)', 1.4);
      if (!flash) {
        ctx.fillStyle = outline;
        ctx.fillRect(0.2, -5.9, 4.2, 0.95);
        ctx.beginPath();
        ctx.arc(2.3, -4.1, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sculpted big round anime robot cat head (with gorgeous volumetric gradient)
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0.4, -14.8, 10.3, 9.8, 0, 0, Math.PI * 2);
      ctx.fillStyle = linGrad(ctx, -7, -24, 9, -6, blueTop, blueMid, blueDeep, flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        // Glossy top-left anime sheen
        drawHairSheen(ctx, -1.6, -15.5, 8.0, Math.PI * 1.12, Math.PI * 1.56, 'rgba(255,255,255,0.55)', 2.4);
        // Sculpted crisp white face mask
        const fg = ctx.createRadialGradient(1.4, -14.8, 1.5, 2.2, -12.6, 8.5);
        fg.addColorStop(0, '#FFFFFF');
        fg.addColorStop(0.8, '#F8FAFC');
        fg.addColorStop(1, '#CBD5E1');
        ctx.fillStyle = fg;
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.ellipse(2.1, -12.8, 8.1, 6.9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(0.4, -14.8, 10.3, 9.8, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Rosy anime cheeks!
      if (!flash) {
        drawSoftBlush(ctx, -2.1, -12.2, 1.9, 1.1, 'rgba(251,113,133,0.42)');
        drawSoftBlush(ctx, 7.6, -12.2, 1.9, 1.1, 'rgba(251,113,133,0.42)');
      }

      // Expressive anime oval eyes touching at center
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0.4, -18.7, 2.7, 3.3, 0, 0, Math.PI * 2);
      ctx.ellipse(5.2, -18.7, 2.7, 3.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (special) {
        // Shocked wide anime mouse-fear eyes + sweat drops!
        if (!flash) {
          ctx.fillStyle = outline;
          ctx.beginPath();
          ctx.arc(1.2, -18.7, 0.85, 0, Math.PI * 2);
          ctx.arc(4.8, -18.7, 0.85, 0, Math.PI * 2);
          ctx.fill();
          // Big screaming mouth
          ctx.fillStyle = '#991B1B';
          ctx.strokeStyle = outline;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.ellipse(3.3, -10.8, 3.0, 3.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Blue panic sweat drop
          ctx.fillStyle = '#38BDF8';
          ctx.beginPath();
          ctx.moveTo(-8.8, -21.5);
          ctx.quadraticCurveTo(-11.2, -16.8, -8.8, -16.2);
          ctx.quadraticCurveTo(-6.4, -16.8, -8.8, -21.5);
          ctx.fill();
        }
      } else if (!flash) {
        // Big lively pupils with twin sparkles
        ctx.fillStyle = outline;
        ctx.beginPath();
        ctx.ellipse(1.5, -18.6, 1.15, 1.5, 0, 0, Math.PI * 2);
        ctx.ellipse(4.4, -18.6, 1.15, 1.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(1.1, -19.2, 0.55, 0, Math.PI * 2);
        ctx.arc(4.0, -19.2, 0.55, 0, Math.PI * 2);
        ctx.fill();
        // Cute cheerful cat smile
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.moveTo(3.4, -13.6);
        ctx.lineTo(3.4, -10.0);
        ctx.moveTo(-2.1, -11.4);
        ctx.quadraticCurveTo(3.2, -7.2, 8.6, -11.4);
        ctx.stroke();
        // Happy pink tongue peek
        ctx.fillStyle = '#FB7185';
        ctx.beginPath();
        ctx.arc(3.4, -9.6, 1.4, 0, Math.PI);
        ctx.fill();
      }

      // Glossy ruby spherical nose
      drawCelCircle(ctx, 3.4, -15.1, 2.5, '#F43F5E', flash, 'rgba(136,19,55,0.42)', 'rgba(255,255,255,0.92)', 1.3);

      // Sleek tapered whiskers (3 per side)
      if (!flash) {
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.15;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-1.3, -13.5);
        ctx.quadraticCurveTo(-3.8, -14.1, -6.2, -15.0);
        ctx.moveTo(-1.5, -12.1);
        ctx.lineTo(-6.6, -12.2);
        ctx.moveTo(-1.3, -10.7);
        ctx.quadraticCurveTo(-3.8, -10.2, -5.8, -9.4);
        ctx.moveTo(7.4, -13.5);
        ctx.quadraticCurveTo(9.8, -14.0, 12.2, -14.8);
        ctx.moveTo(7.6, -12.1);
        ctx.lineTo(12.4, -12.2);
        ctx.moveTo(7.4, -10.7);
        ctx.quadraticCurveTo(9.6, -10.2, 11.6, -9.4);
        ctx.stroke();
      }

      // Futuristic metallic-cyan Air Cannon (Đại bác khí nén) with layered glowing rings!
      drawArm(ctx, 6.2, -4.4, 9.8, -3.2, 11.8, -3.0, 4.0, blueMid, '#FFFFFF', flash);
      drawCelRect(ctx, 6.6, -6.8, 12.6, 7.6, 2.8, '#38BDF8', flash, 'rgba(3,105,161,0.44)', 'rgba(255,255,255,0.85)', 1.75);
      if (!flash) {
        // Metallic grip rings
        ctx.strokeStyle = '#E0F2FE';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(10.5, -6.3);
        ctx.lineTo(10.5, 0.3);
        ctx.moveTo(14.2, -6.3);
        ctx.lineTo(14.2, 0.3);
        ctx.stroke();
        // Dark cannon bore + radiant plasma glow
        ctx.fillStyle = '#082F49';
        ctx.beginPath();
        ctx.ellipse(18.8, -3.0, 2.1, 3.4, 0, 0, Math.PI * 2);
        ctx.fill();
        radialGlow(ctx, 20.0, -3.0, 9.5, 'rgba(186,230,253,0.9)', 'rgba(56,189,248,0.28)');
        drawStar(ctx, 20.6, -3.0 + Math.sin(time * 9) * 1.2, 3.0, '#E0F2FE', false);
      }
      return true;
    }

    case 'nobita': {
      // Sculpted anime legs with skin, white socks & vibrant blue-white lace sneakers!
      drawAnimeLegs(ctx, walkPhase, 4.4, 4.8, 6.8, 3.6, '#FED7AA', '#FFFFFF', '#2563EB', '#E2E8F0', flash, INK);

      // Tailored navy cuffed shorts with stitched seam
      drawCelRect(ctx, -5.8, 0.4, 11.6, 4.6, 1.9, '#1E3A8A', flash, 'rgba(15,23,42,0.42)', 'rgba(147,197,253,0.4)', 1.6);
      if (!flash) {
        ctx.strokeStyle = 'rgba(255,255,255,0.24)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-4.8, 3.9);
        ctx.lineTo(4.8, 3.9);
        ctx.stroke();
      }

      // Back arm
      drawArm(ctx, -4.6, -5.6, -7.2, -2.5, -6.5, 0.8, 2.9, '#FACC15', '#FED7AA', flash);

      // Iconic vibrant yellow polo shirt with tailored folds & white collar
      drawHeroTorso(ctx, 13.0, 10.2, -7.6, 2.4, '#FEF08A', '#EAB308', flash);
      if (!flash) {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(-3.8, -7.5);
        ctx.lineTo(0, -4.2);
        ctx.lineTo(3.8, -7.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#94A3B8';
        ctx.beginPath();
        ctx.arc(0, -5.4, 0.65, 0, Math.PI * 2);
        ctx.fill();
      }

      // Expressive anime head + rosy cheeks
      drawCelCircle(ctx, 0.2, -12.0, 6.7, '#FFE0C2', flash, 'rgba(194,65,12,0.18)', 'rgba(255,255,255,0.62)', 1.9);
      if (!flash) {
        drawSoftBlush(ctx, -2.6, -9.4, 1.5, 0.85, 'rgba(251,113,133,0.4)');
        drawSoftBlush(ctx, 5.2, -9.4, 1.5, 0.85, 'rgba(251,113,133,0.4)');
      }

      // Layered anime bowl hair with sharp sidebangs & glossy angel-ring sheen
      ctx.fillStyle = linGrad(ctx, -7, -19, 7, -12, '#334155', '#0F172A', undefined, flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(-6.6, -11.4);
      ctx.quadraticCurveTo(-7.2, -19.2, 0.2, -19.6);
      ctx.quadraticCurveTo(7.4, -19.2, 6.8, -11.8);
      ctx.lineTo(4.2, -13.8);
      ctx.lineTo(2.4, -15.6);
      ctx.lineTo(0.2, -13.2);
      ctx.lineTo(-2.2, -15.0);
      ctx.lineTo(-4.6, -13.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        drawHairSheen(ctx, 0.2, -13.2, 5.2, Math.PI * 1.15, Math.PI * 1.68, 'rgba(148,163,184,0.52)', 1.8);
      }

      // Expressive anime eyes behind iconic gleaming round glasses!
      drawAnimeEye(ctx, 0.1, -11.0, 2.2, 2.2, '#78350F', '#1E293B', flash, false, special);
      drawAnimeEye(ctx, 4.7, -11.0, 2.2, 2.2, '#78350F', '#1E293B', flash, false, special);
      if (!flash) {
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.55;
        ctx.beginPath();
        ctx.arc(0.1, -11.0, 2.75, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(4.7, -11.0, 2.75, 0, Math.PI * 2);
        ctx.stroke();
        // Glasses bridge + diagonal specular glint!
        ctx.beginPath();
        ctx.moveTo(2.8, -11.2);
        ctx.lineTo(2.0, -11.2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.72)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(-1.3, -12.2);
        ctx.lineTo(-0.3, -13.0);
        ctx.moveTo(3.4, -12.2);
        ctx.lineTo(4.4, -13.0);
        ctx.stroke();
      }

      // Determined sharpshooter smirk
      if (!flash) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(2.5, -7.4, 1.6, 0.1, Math.PI * 0.85);
        ctx.stroke();
      }

      // Futuristic Sky-Gold Sharpshooter Air Blaster with glowing scope & core!
      drawArm(ctx, 4.6, -5.2, 8.2, -2.5, 10.6, -2.5, 3.1, '#FACC15', '#FED7AA', flash);
      drawCelRect(ctx, 5.2, -4.9, 14.5, 4.2, 1.5, '#0284C7', flash, 'rgba(12,74,110,0.4)', 'rgba(186,230,253,0.75)', 1.5);
      // Glowing scope on top
      drawCelRect(ctx, 9.0, -7.0, 6.2, 2.3, 1.0, '#334155', flash, 'rgba(0,0,0,0.4)', 'rgba(255,255,255,0.4)', 1.2);
      // Gold flared nozzle
      drawCelRect(ctx, 18.4, -5.8, 4.0, 6.0, 1.3, '#FACC15', flash, 'rgba(161,98,7,0.38)', 'rgba(254,249,195,0.8)', 1.35);
      if (!flash) {
        radialGlow(ctx, 22.8, -2.8, special ? 10 : 6.5, 'rgba(254,240,138,0.88)', 'rgba(245,158,11,0.28)');
      }
      return true;
    }

    case 'shizuka': {
      const dressInk = '#4A1230';

      // Orbiting translucent soap bubbles & floating music hearts!
      if (!flash) {
        const bx = -10 + Math.cos(time * 2.8 + idSeed) * 3;
        const by = -18 + Math.sin(time * 3.4 + idSeed) * 3;
        ctx.fillStyle = 'rgba(249, 168, 212, 0.35)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawHeart(ctx, 10 + Math.sin(time * 4 + idSeed) * 2.5, -20 + Math.cos(time * 3) * 2, 2.8, '#F472B6', true);
      }

      // Sculpted anime legs with white ruffled socks & glossy rose-pink shoes
      drawAnimeLegs(ctx, walkPhase, 4.6, 4.2, 6.4, 3.4, '#FFE0C2', '#FFFFFF', '#EC4899', '#FCE7F3', flash, dressInk);

      // Bouncy back flowing twin-tail hair + sculpted satin pink bow ribbon
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-4.8, -12.6);
      ctx.quadraticCurveTo(-11.4, -14.2, -10.8, -6.4);
      ctx.quadraticCurveTo(-7.2, -7.2, -5.2, -11.0);
      ctx.closePath();
      ctx.fillStyle = linGrad(ctx, -11, -14, -5, -6, '#92400E', '#451A03', undefined, flash);
      ctx.fill();
      ctx.strokeStyle = dressInk;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
      drawCelCircle(ctx, -5.0, -12.8, 1.9, '#F472B6', flash, 'rgba(190,24,93,0.3)', 'rgba(255,255,255,0.75)', 1.2);

      // Layered pleated pink A-line dress with sailor collar & white lace hem!
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-8.8, 6.2);
      ctx.quadraticCurveTo(-6.2, 0.2, -4.8, -6.8);
      ctx.lineTo(4.8, -6.8);
      ctx.quadraticCurveTo(6.2, 0.2, 8.8, 6.2);
      ctx.quadraticCurveTo(0, 7.6, -8.8, 6.2);
      ctx.closePath();
      ctx.fillStyle = linGrad(ctx, -6, -7, 6, 7, '#FBCFE8', '#EC4899', '#BE185D', flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        // Pleat shadow folds
        ctx.strokeStyle = 'rgba(157, 23, 77, 0.28)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-2.5, -2);
        ctx.lineTo(-4.8, 6.8);
        ctx.moveTo(2.5, -2);
        ctx.lineTo(4.8, 6.8);
        ctx.stroke();
        // Crisp white lace trim along hem
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-10, 4.4, 20, 2.5);
        // Cute white collar + crimson bow tie
        ctx.beginPath();
        ctx.moveTo(-3.6, -6.8);
        ctx.lineTo(0, -3.5);
        ctx.lineTo(3.6, -6.8);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = dressInk;
      ctx.lineWidth = 1.85;
      ctx.beginPath();
      ctx.moveTo(-8.8, 6.2);
      ctx.quadraticCurveTo(-6.2, 0.2, -4.8, -6.8);
      ctx.lineTo(4.8, -6.8);
      ctx.quadraticCurveTo(6.2, 0.2, 8.8, 6.2);
      ctx.quadraticCurveTo(0, 7.6, -8.8, 6.2);
      ctx.closePath();
      ctx.stroke();

      // Back arm
      drawArm(ctx, -4.4, -4.8, -7.8, -1.6, -8.6, 1.8, 2.6, '#F472B6', '#FFE0C2', flash);

      // Cute anime head + glossy flowing chestnut bangs
      drawCelCircle(ctx, 0.2, -12.0, 6.4, '#FFE0C2', flash, 'rgba(194,65,12,0.16)', 'rgba(255,255,255,0.62)', 1.85);
      ctx.fillStyle = linGrad(ctx, -7, -20, 7, -11, '#92400E', '#451A03', undefined, flash);
      ctx.strokeStyle = dressInk;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0.2, -13.2, 6.6, Math.PI * 0.94, Math.PI * 0.06);
      ctx.quadraticCurveTo(3.6, -13.8, 0.6, -12.6);
      ctx.quadraticCurveTo(-3.2, -13.8, -6.2, -12.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        drawHairSheen(ctx, 0.2, -13.2, 5.1, Math.PI * 1.15, Math.PI * 1.72, 'rgba(253,230,138,0.42)', 1.8);
      }

      // Front bouncing twin-tail + ribbon bow
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(4.8, -12.2);
      ctx.quadraticCurveTo(10.8, -12.8, 9.8, -5.8);
      ctx.quadraticCurveTo(6.6, -6.4, 4.8, -10.8);
      ctx.closePath();
      ctx.fillStyle = linGrad(ctx, 5, -13, 10, -5, '#92400E', '#451A03', undefined, flash);
      ctx.fill();
      ctx.strokeStyle = dressInk;
      ctx.lineWidth = 1.55;
      ctx.stroke();
      ctx.restore();
      drawCelCircle(ctx, 5.2, -12.4, 1.8, '#F472B6', flash, 'rgba(190,24,93,0.3)', 'rgba(255,255,255,0.75)', 1.15);

      // Soft rosy blush & big sparkling anime eyes!
      if (!flash) {
        drawSoftBlush(ctx, -1.6, -9.2, 1.6, 0.9, 'rgba(244,114,182,0.52)');
        drawSoftBlush(ctx, 4.4, -9.2, 1.6, 0.9, 'rgba(244,114,182,0.52)');
      }
      drawAnimeEye(ctx, 0.4, -11.0, 1.9, 2.35, '#A16207', '#451A03', flash, special, false, dressInk);
      drawAnimeEye(ctx, 4.2, -11.0, 1.9, 2.35, '#A16207', '#451A03', flash, special, false, dressInk);

      // Sweet smile
      if (!flash) {
        ctx.strokeStyle = dressInk;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.arc(2.3, -8.2, 1.2, 0.15, Math.PI * 0.85);
        ctx.stroke();
      }

      // Sparkling Crystal Heart-Star Wand!
      drawArm(ctx, 4.4, -4.8, 8.2, -2.5, 11.4, -3.5, 2.7, '#EC4899', '#FFE0C2', flash);
      ctx.strokeStyle = dressInk;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(10.6, 1.8);
      ctx.lineTo(13.6, -12.8);
      ctx.stroke();
      ctx.strokeStyle = flash ? '#FFFFFF' : '#F472B6';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      if (!flash) {
        radialGlow(ctx, 13.8, -14.0, special ? 12 : 9, 'rgba(251,207,232,0.95)', 'rgba(236,72,153,0.34)');
        drawStar(ctx, 13.8, -14.0, 5.4, '#FDE047', true);
        drawHeart(ctx, 13.8, -14.0, 2.1, '#EC4899', false);
      }
      return true;
    }

    case 'jaian': {
      // Sturdy articulated athletic legs & thick work boots
      drawAnimeLegs(ctx, walkPhase, 4.4, 4.8, 7.6, 4.6, '#1E293B', '#E2E8F0', '#92400E', '#451A03', flash, INK);

      // Back muscular brawler arm
      drawArm(ctx, -8.0, -6.4, -12.4, -1.8, -11.4, 3.2, 4.6, '#EA580C', '#FED7AA', flash);

      // Broad heroic orange sweater with BOLD black zigzag lightning band & fabric depth!
      drawHeroTorso(ctx, 19.2, 14.8, -8.8, 4.6, '#FDBA74', '#EA580C', flash);
      if (!flash) {
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2.8;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-7.8, -2.0);
        ctx.lineTo(-4.8, 1.0);
        ctx.lineTo(-1.6, -2.4);
        ctx.lineTo(1.8, 1.0);
        ctx.lineTo(5.0, -2.4);
        ctx.lineTo(7.8, 0.8);
        ctx.stroke();
        // Collar rim
        ctx.strokeStyle = '#C2410C';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, -8.2, 4.4, 0.12, Math.PI - 0.12);
        ctx.stroke();
      }

      // Strong expressive head + spiky glossy hair + fierce determined anime brows!
      drawCelCircle(ctx, 0.4, -13.8, 7.8, '#FDBA74', flash, 'rgba(154,52,18,0.24)', 'rgba(255,255,255,0.48)', 2.1);
      ctx.fillStyle = linGrad(ctx, -8, -22, 8, -14, '#334155', '#0F172A', undefined, flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-7.5, -14.8);
      ctx.quadraticCurveTo(-8.2, -22.2, 0.4, -22.6);
      ctx.quadraticCurveTo(9.0, -22.2, 8.2, -14.8);
      ctx.lineTo(5.2, -16.4);
      ctx.lineTo(1.2, -15.6);
      ctx.lineTo(-3.4, -16.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        drawHairSheen(ctx, 0.4, -15.4, 5.8, Math.PI * 1.15, Math.PI * 1.72, 'rgba(148,163,184,0.45)', 2.0);
      }

      drawAnimeEye(ctx, -1.2, -13.0, 2.0, 2.1, '#451A03', '#0F172A', flash, false, true);
      drawAnimeEye(ctx, 3.4, -13.0, 2.0, 2.1, '#451A03', '#0F172A', flash, false, true);

      // Dynamic singing/shouting anime mouth with glowing 3-layer sonic wave rings!
      if (!flash) {
        ctx.fillStyle = '#991B1B';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(2.2, -8.8, special ? 4.2 : 3.4, special ? 3.8 : 2.1, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Teeth highlight bar
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0.2, -10.8, 4.0, 1.1);
        if (special) {
          const wave = Math.sin(time * 28) * 3;
          ctx.strokeStyle = '#FB923C';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.arc(2.4, -8.8, 12 + wave, -0.95, 0.95);
          ctx.stroke();
          ctx.strokeStyle = '#FDE047';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(2.4, -8.8, 19 + wave * 1.2, -0.95, 0.95);
          ctx.stroke();
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(2.4, -8.8, 26 + wave * 1.4, -0.9, 0.9);
          ctx.stroke();
        }
      }

      // Muscular front arm hoisting giant gleaming stage microphone!
      drawArm(ctx, 7.6, -6.0, 12.0, -3.4, 13.0, -7.6, 4.6, '#FB923C', '#FDBA74', flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(12.6, -4.4);
      ctx.lineTo(14.2, -11.6);
      ctx.stroke();
      drawCelCircle(ctx, 14.6, -12.8, 3.3, '#94A3B8', flash, 'rgba(15,23,42,0.45)', 'rgba(255,255,255,0.85)', 1.55);
      if (!flash) {
        ctx.strokeStyle = 'rgba(15,23,42,0.35)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(12.2, -12.8);
        ctx.lineTo(17.0, -12.8);
        ctx.moveTo(14.6, -15.2);
        ctx.lineTo(14.6, -10.4);
        ctx.stroke();
      }
      return true;
    }

    case 'suneo': {
      // Agile athletic legs with crisp white socks & crimson-white sneakers
      drawAnimeLegs(ctx, walkPhase, 4.4, 4.8, 6.6, 3.5, '#FFE0C2', '#FFFFFF', '#EF4444', '#F8FAFC', flash, INK);

      // Tailored caramel-brown shorts
      drawCelRect(ctx, -5.4, 0.6, 10.8, 4.3, 1.8, '#92400E', flash, 'rgba(0,0,0,0.38)', 'rgba(253,230,138,0.3)', 1.55);

      // Stylish teal polo shirt with crisp collar & white placket
      drawHeroTorso(ctx, 12.6, 9.6, -7.4, 2.4, '#5EEAD4', '#0F766E', flash);
      if (!flash) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-1.5, -7.2, 3.0, 4.2);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.1;
        ctx.strokeRect(-1.5, -7.2, 3.0, 4.2);
      }

      // Expressive anime head + iconic swept-forward 3-SPIKE Suneo hair with glossy sheen!
      drawCelCircle(ctx, 0.2, -11.8, 6.2, '#FFE0C2', flash, 'rgba(194,65,12,0.18)', 'rgba(255,255,255,0.58)', 1.85);
      ctx.fillStyle = linGrad(ctx, -6, -21, 13, -12, '#334155', '#0F172A', undefined, flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-6.2, -11.5);
      ctx.quadraticCurveTo(-4.8, -20.2, 4.2, -19.2);
      ctx.lineTo(12.2, -21.0);
      ctx.lineTo(6.8, -16.6);
      ctx.lineTo(13.0, -15.8);
      ctx.lineTo(6.2, -13.2);
      ctx.lineTo(9.8, -11.4);
      ctx.lineTo(-1.0, -13.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        drawHairSheen(ctx, 0.6, -13.5, 5.2, Math.PI * 1.15, Math.PI * 1.65, 'rgba(148,163,184,0.55)', 1.8);
      }

      // Sharp iconic pointed fox-smirk cheek profile!
      ctx.fillStyle = flash ? '#FFFFFF' : '#FFE0C2';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(4.0, -10.4);
      ctx.lineTo(9.6, -8.8);
      ctx.lineTo(4.0, -7.0);
      ctx.fill();
      ctx.stroke();

      drawAnimeEye(ctx, 2.2, -11.2, 2.0, 2.1, '#334155', '#0F172A', flash, false, special);

      // Futuristic RC tablet controller with glowing cyan screen & blinking antenna
      drawArm(ctx, 4.2, -5.2, 8.2, -2.5, 10.8, -2.2, 3.0, '#14B8A6', '#FFE0C2', flash);
      drawCelRect(ctx, 8.6, -4.8, 6.8, 4.8, 1.3, '#1E293B', flash, 'rgba(0,0,0,0.4)', 'rgba(255,255,255,0.4)', 1.4);
      if (!flash) {
        ctx.fillStyle = '#22D3EE';
        ctx.fillRect(9.7, -3.7, 4.6, 2.6);
      }
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(12.2, -4.8);
      ctx.lineTo(15.2, -11.4);
      ctx.stroke();
      if (!flash) {
        radialGlow(ctx, 15.4, -11.8, 5, 'rgba(239,68,68,0.65)');
        ctx.fillStyle = Math.sin(time * 16 + idSeed) > 0 ? '#EF4444' : '#FCA5A5';
        ctx.beginPath();
        ctx.arc(15.4, -11.8, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Detailed orbiting crimson jet RC plane with white speed contrail!
      if (!flash) {
        const ang = time * 4.8 + idSeed;
        const rx = -3 + Math.cos(ang) * 12;
        const ry = -23 + Math.sin(ang) * 3.8;
        ctx.strokeStyle = 'rgba(255,255,255,0.68)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(-3, -23, 12, ang - 1.1, ang);
        ctx.stroke();
        ctx.fillStyle = '#EF4444';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(rx + 6.0, ry);
        ctx.lineTo(rx - 4.4, ry - 3.4);
        ctx.lineTo(rx - 2.6, ry);
        ctx.lineTo(rx - 4.4, ry + 3.4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.arc(rx + 1.8, ry, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }

    case 'dorami': {
      const outline = '#451A03';
      // Radiant golden spinning bamboo-copter (chong chóng tre) with motion blur disc!
      const bladeW = 12.0 + Math.sin(time * 38 + idSeed) * 4.5;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(0.4, -23.2);
      ctx.lineTo(0.4, -28.0);
      ctx.stroke();
      if (!flash) {
        radialGlow(ctx, 0.4, -28.2, 13, 'rgba(254,240,138,0.55)', 'rgba(250,204,21,0.12)');
        ctx.fillStyle = 'rgba(254, 240, 138, 0.42)';
        ctx.beginPath();
        ctx.ellipse(0.4, -28.2, 14.5, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FDE047';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.ellipse(0.4, -28.2, bladeW, 2.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Articulated golden-yellow robot cat legs & glossy white feet
      drawAnimeLegs(ctx, walkPhase, 4.4, 4.0, 5.8, 4.2, '#FACC15', '#FFFFFF', '#FFFFFF', '#E2E8F0', flash, outline);

      // Cute ruby tulip flower tail!
      if (!flash) {
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-6.8, 2.4);
        ctx.quadraticCurveTo(-9.8, 2.2, -11.0, 0.4);
        ctx.stroke();
      }
      drawCelCircle(ctx, -12.0, 0, 3.0, '#F43F5E', flash, 'rgba(136,19,55,0.38)', 'rgba(255,255,255,0.82)', 1.35);

      // Giant velvety crimson bow-ears with glossy silk fold highlights!
      ctx.fillStyle = linGrad(ctx, -12, -26, 12, -14, '#FB7185', '#EF4444', '#991B1B', flash);
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.moveTo(-4, -19.8);
      ctx.quadraticCurveTo(-13.8, -27.5, -12.4, -16.8);
      ctx.quadraticCurveTo(-9.0, -14.8, -4, -19.8);
      ctx.moveTo(4.8, -19.8);
      ctx.quadraticCurveTo(14.2, -27.5, 13.0, -16.8);
      ctx.quadraticCurveTo(9.4, -14.8, 4.8, -19.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        ctx.strokeStyle = 'rgba(255,255,255,0.48)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-9.8, -22.2);
        ctx.lineTo(-7.2, -20.6);
        ctx.moveTo(10.6, -22.2);
        ctx.lineTo(8.0, -20.6);
        ctx.stroke();
      }

      // Plump golden-yellow robot cat torso with checkered pink-white 4D pocket!
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, -1.0, 9.4, 8.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = linGrad(ctx, -6, -9, 7, 8, '#FEF9C3', '#FACC15', '#CA8A04', flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(1.6, 0.2, 6.6, 6.2, 0, 0, Math.PI * 2);
        ctx.fill();
        // Checkered pink 4D pocket
        ctx.save();
        ctx.beginPath();
        ctx.arc(1.7, 0.3, 4.3, 0.06 * Math.PI, 0.94 * Math.PI);
        ctx.closePath();
        ctx.fillStyle = '#FBCFE8';
        ctx.fill();
        ctx.clip();
        ctx.fillStyle = '#EC4899';
        ctx.fillRect(-3, 0.2, 2.2, 2.2);
        ctx.fillRect(1.5, 0.2, 2.2, 2.2);
        ctx.fillRect(-0.8, 2.4, 2.2, 2.2);
        ctx.fillRect(3.6, 2.4, 2.2, 2.2);
        ctx.restore();
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(1.7, 0.3, 4.3, 0.06 * Math.PI, 0.94 * Math.PI);
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.95;
      ctx.beginPath();
      ctx.ellipse(0, -1.0, 9.4, 8.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Sky-blue ribbon collar & gleaming golden bell
      drawCelRect(ctx, -6.5, -7.8, 13.0, 2.8, 1.3, '#38BDF8', flash, 'rgba(3,105,161,0.35)', 'rgba(255,255,255,0.65)', 1.4);
      drawCelCircle(ctx, 2.0, -5.6, 2.9, '#FDE047', flash, 'rgba(161,98,7,0.38)', 'rgba(255,255,255,0.92)', 1.35);

      // Big adorable sunny yellow anime cat head + silky sheen + white mask
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0.4, -14.4, 9.8, 9.3, 0, 0, Math.PI * 2);
      ctx.fillStyle = linGrad(ctx, -7, -23, 8, -5, '#FEF9C3', '#FACC15', '#CA8A04', flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        drawHairSheen(ctx, -1.2, -15.2, 7.6, Math.PI * 1.15, Math.PI * 1.62, 'rgba(255,255,255,0.62)', 2.4);
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.ellipse(1.9, -12.6, 7.6, 6.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(0.4, -14.4, 9.8, 9.3, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Rosy blush & big sparkling anime eyes with lashes!
      if (!flash) {
        drawSoftBlush(ctx, -1.8, -11.8, 1.8, 1.0, 'rgba(244,114,182,0.5)');
        drawSoftBlush(ctx, 7.0, -11.8, 1.8, 1.0, 'rgba(244,114,182,0.5)');
      }
      drawAnimeEye(ctx, 0.5, -18.0, 2.3, 2.9, '#0D9488', '#0F172A', flash, special, false, outline);
      drawAnimeEye(ctx, 5.0, -18.0, 2.3, 2.9, '#0D9488', '#0F172A', flash, special, false, outline);

      // Glossy pink button nose & warm cat smile
      drawCelCircle(ctx, 3.2, -14.6, 2.1, '#F472B6', flash, 'rgba(190,24,93,0.34)', 'rgba(255,255,255,0.92)', 1.25);
      if (!flash) {
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(3.2, -12.5);
        ctx.lineTo(3.2, -10.2);
        ctx.moveTo(-1.2, -11.4);
        ctx.quadraticCurveTo(3.0, -8.0, 7.4, -11.4);
        ctx.stroke();
      }

      // Floating glowing golden star-melon magic orb near hand!
      drawArm(ctx, 6.2, -4.4, 9.8, -2.2, 11.6, -3.6, 3.4, '#FACC15', '#FFFFFF', flash);
      if (!flash) {
        radialGlow(ctx, 13.0, -4.8, 9.5, 'rgba(254,240,138,0.92)', 'rgba(250,204,21,0.28)');
        drawStar(ctx, 13.0, -4.8, 4.6 + Math.sin(time * 8 + idSeed) * 0.6, '#FEF08A', true);
      }
      return true;
    }

    default:
      return false;
  }
}
