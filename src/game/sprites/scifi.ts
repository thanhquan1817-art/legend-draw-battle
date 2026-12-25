import {
  drawArm,
  drawBeastLeg,
  drawBoots,
  drawCape,
  drawCelCircle,
  drawCelRect,
  drawEyes,
  drawGlowEye,
  drawHeroTorso,
  drawStar,
  INK,
  linGrad,
  radialGlow,
  SpriteCtx,
  teamAccent,
  teamTint,
} from './helpers';

export function drawScifiUnit(s: SpriteCtx, kind: string): boolean {
  const { ctx, team, time, walkPhase, idSeed, flash, fill } = s;

  switch (kind) {
    case 'laserbot': {
      // Articulated metallic robot legs
      drawBoots(ctx, walkPhase, '#334155', 4.3, 4.1, 4.3, 7.2, flash, '#64748B');
      // Back robotic stabilizer arm
      drawArm(ctx, -6, -5.2, -9.2, -1.6, -8.4, 2.2, 3, '#64748B', '#334155', flash);
      // Tapered brushed-titanium armored torso with glowing core battery
      drawHeroTorso(ctx, 14.8, 10.6, -7.4, 3.6, teamTint(team, '#E2E8F0'), '#64748B', flash);
      if (!flash) {
        fill('#0F172A');
        ctx.fillRect(-3.8, -4.2, 7.6, 4.6);
        const lc = team === 'blue' ? '#38BDF8' : '#EF4444';
        fill(lc);
        ctx.fillRect(-2.8, -3.2, 5.6, 2.6);
        radialGlow(ctx, 0, -1.9, 6.2, team === 'blue' ? 'rgba(56,189,248,0.4)' : 'rgba(239,68,68,0.4)');
      }
      // Sleek CRT visor monitor robot head with scanning beam eye
      drawCelRect(ctx, -8.6, -19.6, 17.2, 12.2, 3.8, '#94A3B8', flash, 'rgba(15,23,42,0.34)', 'rgba(255,255,255,0.72)', 2);
      drawCelRect(ctx, -5.8, -16.8, 12.8, 6.2, 2.2, '#0F172A', flash, 'rgba(0,0,0,0.28)', 'rgba(255,255,255,0.26)', 1.3);
      const scan = Math.sin(time * 8 + idSeed) * 2.8;
      drawGlowEye(ctx, 0.8 + scan * 0.58, -13.7, 2.2, team === 'blue' ? '#38BDF8' : '#EF4444', team === 'blue' ? 'rgba(56,189,248,0.52)' : 'rgba(239,68,68,0.52)');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -19.6);
      ctx.lineTo(0, -25.4);
      ctx.stroke();
      drawGlowEye(ctx, 0, -26.2, 2.2, Math.sin(time * 12 + idSeed) > 0 ? '#EF4444' : '#FCA5A5', 'rgba(239,68,68,0.5)');
      // Articulated arm holding twin-rail precision laser blaster
      drawArm(ctx, 5.8, -5.2, 8.8, -2.2, 6.4, -2.2, 3.1, '#94A3B8', '#334155', flash);
      drawCelRect(ctx, 4.2, -4.6, 14.2, 4.8, 1.6, '#334155', flash, 'rgba(0,0,0,0.32)', 'rgba(255,255,255,0.45)', 1.7);
      drawGlowEye(ctx, 18.6, -2.2, 2, '#EF4444', 'rgba(239,68,68,0.58)');
      return true;
    }

    case 'plasma': {
      // Articulated cobalt exo-armor legs
      drawBoots(ctx, walkPhase, '#0F172A', 4.3, 4.2, 4.5, 7.2, flash, teamAccent(team, '#0369A1'));
      // Jetpack with blazing animated cyan plasma exhaust flame
      drawCelRect(ctx, -11, -6.6, 5.2, 10.2, 1.8, '#334155', flash, 'rgba(0,0,0,0.38)', 'rgba(255,255,255,0.32)', 1.6);
      if (!flash) {
        const fl = 5 + Math.sin(time * 28 + idSeed) * 2.5;
        radialGlow(ctx, -8.4, 4.4, 6.5, 'rgba(125,211,252,0.85)', 'rgba(2,132,199,0.28)');
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.moveTo(-10.4, 3.6);
        ctx.lineTo(-8.4, 4.4 + fl);
        ctx.lineTo(-6.4, 3.6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#E0F2FE';
        ctx.beginPath();
        ctx.moveTo(-9.4, 3.6);
        ctx.lineTo(-8.4, 3.6 + fl * 0.55);
        ctx.lineTo(-7.4, 3.6);
        ctx.closePath();
        ctx.fill();
      }
      // Tapered cobalt/cyan exo-armor + glowing arc reactor core
      drawHeroTorso(ctx, 15.2, 11, -7.6, 3.6, teamTint(team, '#38BDF8'), teamAccent(team, '#0369A1'), flash);
      if (!flash) {
        drawGlowEye(ctx, 1, -2.2, 2.4, '#E0F2FE', 'rgba(56,189,248,0.68)');
      }
      // Glossy trooper helmet + radiant cyan visor
      drawCelCircle(ctx, 0, -12, 6.9, '#E0F2FE', flash, 'rgba(2,132,199,0.28)', 'rgba(255,255,255,0.95)', 2);
      drawCelRect(ctx, -1.2, -14.6, 8.2, 4.7, 2.3, '#38BDF8', flash, 'rgba(3,105,161,0.35)', 'rgba(255,255,255,0.9)', 1.6);
      // Articulated arm holding heavy plasma coil blaster
      drawArm(ctx, 5.4, -5.2, 8.6, -2.2, 6.6, -2.2, 3.3, '#0284C7', '#0F172A', flash);
      drawCelRect(ctx, 2.5, -5, 15.6, 5.8, 2.1, '#0F172A', flash, 'rgba(0,0,0,0.38)', 'rgba(255,255,255,0.36)', 1.7);
      if (!flash) {
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(6.5, -4.2, 2.2, 4.2);
        ctx.fillRect(10.9, -4.2, 2.2, 4.2);
        radialGlow(ctx, 18.4, -2.1, 8, 'rgba(186,230,253,0.9)', 'rgba(56,189,248,0.35)');
      }
      drawGlowEye(ctx, 18.4, -2.1, 2.8, '#E0F2FE', 'rgba(56,189,248,0.72)');
      return true;
    }

    case 'mech': {
      const s1 = Math.sin(walkPhase);
      const s2 = -s1;
      // Reverse-jointed chicken-walker hydraulic mech legs with wide armored feet!
      drawBeastLeg(ctx, -9.5, 4.5, -16.5 + s2 * 2.5, 12.2, -9.2 + s2 * 5.2, 20.5, 6.4, '#334155', '#0F172A', flash, true);
      drawBeastLeg(ctx, 8.5, 4.5, 1.5 + s1 * 2.5, 12.2, 9.2 + s1 * 5.2, 20.5, 6.8, '#475569', '#0F172A', flash, false);
      if (!flash) {
        // Knee hydraulic joints glow amber
        drawGlowEye(ctx, -16.5 + s2 * 2.5, 12.2, 1.6, '#F59E0B', 'rgba(245,158,11,0.45)');
        drawGlowEye(ctx, 1.5 + s1 * 2.5, 12.2, 1.6, '#F59E0B', 'rgba(245,158,11,0.45)');
      }
      // Twin back exhaust reactor stacks with heat embers
      drawCelRect(ctx, -20.5, -20.5, 5.8, 14.5, 2.2, '#1E293B', flash, 'rgba(0,0,0,0.36)', 'rgba(255,255,255,0.28)', 1.7);
      if (!flash) {
        radialGlow(ctx, -17.6, -22, 7.5, 'rgba(254,240,138,0.8)', 'rgba(249,115,22,0.35)');
      }
      // Heavy tapered armored chassis with yellow-black hazard trim
      drawHeroTorso(ctx, 36, 26, -18.5, 7.5, teamTint(team, '#64748B'), '#1E293B', flash);
      if (!flash) {
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(-12, 2.2, 24, 3);
        ctx.fillStyle = '#0F172A';
        for (let sx = -10.5; sx <= 9; sx += 5.5) {
          ctx.fillRect(sx, 2.2, 2.6, 3);
        }
      }
      // Glowing volumetric amber cockpit visor
      drawCelRect(ctx, -5.8, -12.5, 19.6, 7.5, 2.6, '#F97316', flash, 'rgba(154,52,18,0.42)', 'rgba(254,240,138,0.85)', 1.9);
      // Shoulder missile pod with warheads
      drawCelRect(ctx, -13.5, -27.5, 14.5, 9.6, 2.4, '#1E293B', flash, 'rgba(0,0,0,0.38)', 'rgba(255,255,255,0.26)', 1.9);
      drawCelCircle(ctx, -9, -22.6, 2.4, '#EF4444', flash, 'rgba(127,29,29,0.35)', 'rgba(254,202,202,0.75)', 1.1);
      drawCelCircle(ctx, -3.5, -22.6, 2.4, '#EF4444', flash, 'rgba(127,29,29,0.35)', 'rgba(254,202,202,0.75)', 1.1);
      // Heavy twin rotary autocannon arm
      drawCelRect(ctx, 10, -5.8, 18.5, 4.6, 1.3, '#1E293B', flash, 'rgba(0,0,0,0.36)', 'rgba(255,255,255,0.34)', 1.7);
      drawCelRect(ctx, 10, 0.2, 16, 4.2, 1.3, '#1E293B', flash, 'rgba(0,0,0,0.36)', 'rgba(255,255,255,0.34)', 1.7);
      return true;
    }

    case 'saber': {
      drawCape(ctx, -4, -6.2, 15.5, 15.5, Math.sin(time * 10 + idSeed) * 3.2, teamAccent(team, '#334155'), '#020617', flash);
      // Agile armored boots & dark trousers
      drawBoots(ctx, walkPhase, '#0F172A', 4.3, 4.5, 4.2, 7.2, flash, '#334155');
      // Tapered space-knight tunic
      drawHeroTorso(ctx, 13.4, 9.8, -7.4, 3.6, teamTint(team, '#334155'), '#0F172A', flash);
      if (!flash) {
        fill('#94A3B8');
        ctx.fillRect(-4.8, 0.8, 9.6, 2.2);
      }
      drawCelCircle(ctx, 0, -11.6, 5.8, '#FED7AA', flash);
      ctx.fillStyle = linGrad(ctx, -6, -18, 6, -11, '#64748B', '#334155', '#0F172A', flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, -12.6, 6.8, Math.PI * 0.92, Math.PI * 0.08);
      ctx.lineTo(3.8, -11.2);
      ctx.lineTo(-4.8, -11.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawEyes(ctx, 2.5, -10.7, 1.3, true);
      // Articulated arm wielding glowing plasma lightsaber!
      drawArm(ctx, 4.6, -5.2, 7.6, -2.5, 6, -1.6, 3.1, teamTint(team, '#1E293B'), '#FED7AA', flash);
      const isRed = team === 'red';
      const glowMid = isRed ? 'rgba(239, 68, 68, 0.72)' : 'rgba(34, 211, 238, 0.72)';
      const glowSoft = isRed ? 'rgba(239, 68, 68, 0.28)' : 'rgba(34, 211, 238, 0.28)';
      if (!flash) {
        ctx.strokeStyle = glowSoft;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(6.5, -3, 18.5, -Math.PI * 0.56, -Math.PI * 0.1);
        ctx.stroke();
        radialGlow(ctx, 16.5, -11, 13, glowSoft);
      }
      drawCelRect(ctx, 3.5, -3.1, 5.5, 3.2, 1, '#94A3B8', flash, 'rgba(0,0,0,0.28)', 'rgba(255,255,255,0.75)', 1.3);
      ctx.strokeStyle = glowMid;
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(7.9, -2.5);
      ctx.lineTo(24, -19);
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      if (!flash) drawStar(ctx, 24, -19, 3.8, '#FFFFFF');
      return true;
    }

    case 'ufo': {
      if (!flash) {
        const tg = ctx.createLinearGradient(0, 4, 0, 30);
        tg.addColorStop(0, 'rgba(52, 211, 153, 0.58)');
        tg.addColorStop(0.55, 'rgba(56, 189, 248, 0.25)');
        tg.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.moveTo(-9.5, 4);
        ctx.lineTo(9.5, 4);
        ctx.lineTo(20, 30);
        ctx.lineTo(-20, 30);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(167, 243, 208, 0.85)';
        for (let m = 0; m < 3; m++) {
          const mt = (time * 0.9 + idSeed + m * 0.33) % 1;
          ctx.beginPath();
          ctx.arc(Math.sin(m * 2.1 + time * 3) * (6 + mt * 5), 27 - mt * 20, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, -3.8, 10.8, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = linGrad(ctx, -8, -14, 6, -3, '#ECFDF5', '#A7F3D0', '#34D399', flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        ctx.fillStyle = '#10B981';
        ctx.beginPath();
        ctx.arc(0, -7.5, 4.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.ellipse(-1.5, -7.5, 1.2, 1.7, -0.3, 0, Math.PI * 2);
        ctx.ellipse(1.9, -7.5, 1.2, 1.7, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.82)';
        ctx.beginPath();
        ctx.ellipse(-4.6, -9.2, 3.6, 1.7, -0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.arc(0, -3.8, 10.8, Math.PI, 0);
      ctx.stroke();
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0, 23.5, 7.8, 0, 0, Math.PI * 2);
      ctx.fillStyle = linGrad(ctx, -18, -7, 16, 8, '#CBD5E1', '#64748B', '#1E293B', flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        ctx.fillStyle = '#34D399';
        ctx.fillRect(-25, -1.7, 50, 2.4);
        ctx.fillStyle = 'rgba(255,255,255,0.58)';
        ctx.beginPath();
        ctx.ellipse(-5.5, -3.8, 13.5, 2.4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 23.5, 7.8, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const lx = -13.2 + i * 8.8;
        const lit = Math.floor(time * 8 + idSeed) % 4 === i;
        drawGlowEye(ctx, lx, 1.3, 2.25, lit ? '#E0F2FE' : '#34D399', lit ? 'rgba(56,189,248,0.68)' : undefined);
      }
      return true;
    }

    case 'drone': {
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.lineTo(-10, -8.4);
      ctx.moveTo(10, -4);
      ctx.lineTo(10, -8.4);
      ctx.stroke();
      const spin = 7 + Math.sin(time * 42 + idSeed) * 2.8;
      ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(-10, -9, spin, 2.2, 0, 0, Math.PI * 2);
      ctx.ellipse(10, -9, spin, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCelCircle(ctx, 0, 0, 9.4, '#334155', flash, 'rgba(0,0,0,0.44)', 'rgba(255,255,255,0.4)', 2);
      if (!flash) {
        fill('#F59E0B');
        ctx.fillRect(-7.8, -2.6, 4.2, 2.2);
      }
      const blink = Math.sin(time * 24 + idSeed) > 0;
      drawGlowEye(ctx, 3, 0, 4, blink ? '#EF4444' : '#FCA5A5', 'rgba(239,68,68,0.62)');
      return true;
    }

    case 'alien': {
      // Unified Starfleet Invader commander suit with real articulated legs!
      drawBoots(ctx, walkPhase, '#1E293B', 4.3, 4.2, 3.8, 7.2, flash, '#475569');
      // Tapered space suit torso
      drawHeroTorso(ctx, 11.4, 8.6, -6.8, 3.6, teamTint(team, '#64748B'), '#334155', flash);
      if (!flash) {
        fill('#34D399');
        ctx.fillRect(-4.6, -2.8, 9.2, 2.4);
        drawGlowEye(ctx, 0.5, -1.6, 1.55, '#E0F2FE', 'rgba(56,189,248,0.58)');
      }
      // Twin glowing antennae matching UFO beacon colors
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-3.8, -19.8);
      ctx.lineTo(-6.6, -25.2);
      ctx.moveTo(3.8, -19.8);
      ctx.lineTo(6.6, -25.2);
      ctx.stroke();
      drawGlowEye(ctx, -6.6, -25.8, 1.85, '#34D399', 'rgba(52,211,153,0.6)');
      drawGlowEye(ctx, 6.6, -25.8, 1.85, '#38BDF8', 'rgba(56,189,248,0.6)');
      // Glossy sculpted pear-shaped emerald alien head
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, -13, 8, 8.8, 0, 0, Math.PI * 2);
      ctx.fillStyle = linGrad(ctx, -6, -21, 6, -4, '#A7F3D0', '#34D399', '#059669', flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,0.62)';
        ctx.beginPath();
        ctx.ellipse(-3.2, -17.2, 3.5, 1.7, -0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -13, 8, 8.8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.ellipse(-1.4, -12.4, 2.5, 3.8, -0.35, 0, Math.PI * 2);
      ctx.ellipse(4.6, -12.4, 2.5, 3.8, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath();
      ctx.arc(-2.2, -14, 1.1, 0, Math.PI * 2);
      ctx.arc(3.8, -14, 1.1, 0, Math.PI * 2);
      ctx.fill();
      // Articulated arm holding glowing frost ray pistol
      drawArm(ctx, 4.2, -4.8, 7.6, -2.6, 6.2, -2.4, 2.7, '#475569', '#34D399', flash);
      drawCelRect(ctx, 4.6, -4.6, 12.6, 4.8, 1.9, '#38BDF8', flash, 'rgba(3,105,161,0.36)', 'rgba(255,255,255,0.82)', 1.6);
      drawGlowEye(ctx, 17.4, -2.2, 2.3, '#E0F2FE', 'rgba(56,189,248,0.65)');
      return true;
    }

    default:
      return false;
  }
}
