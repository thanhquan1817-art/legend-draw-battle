import {
  drawArm,
  drawBeastLeg,
  drawBoots,
  drawCape,
  drawCelCircle,
  drawCelRect,
  drawEyes,
  drawFlame,
  drawGlowEye,
  drawHeroTorso,
  drawMuscleArm,
  drawStar,
  INK,
  linGrad,
  radialGlow,
  SpriteCtx,
  teamTint,
} from './helpers';

export function drawBossUnit(s: SpriteCtx, kind: string): boolean {
  const { ctx, team, time, walkPhase, idSeed, flash, special, fill } = s;

  switch (kind) {
    case 'saitama': {
      const capeWave = Math.sin(time * (special ? 28 : 9) + idSeed) * (special ? 9 : 4.2);
      if (special && !flash) {
        radialGlow(ctx, 0, -4, 34, 'rgba(250, 204, 21, 0.35)', 'rgba(239, 68, 68, 0.16)');
      }
      drawCape(ctx, -4, -7.5, special ? 30 : 23, special ? 19.5 : 16, capeWave, '#FFFFFF', '#94A3B8', flash);
      if (special && !flash) {
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.88)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-8, -4);
        ctx.quadraticCurveTo(-20, -2 + capeWave * 0.4, -31, 3 + capeWave * 0.7);
        ctx.moveTo(-7, 3);
        ctx.quadraticCurveTo(-18, 7 + capeWave * 0.3, -28, 11 + capeWave * 0.55);
        ctx.stroke();
      }
      // Athletic yellow-suited legs with tall crimson hero boots!
      drawBoots(ctx, walkPhase, '#DC2626', 4.4, 5.2, 4.9, 8.2, flash, '#FACC15');
      // Back arm
      drawArm(ctx, -6.2, -5.8, -9.8, -1.8, -8.8, 2.2, 3.8, '#EAB308', '#B91C1C', flash);
      // Tapered muscular heroic torso
      drawHeroTorso(ctx, 16.4, 11.4, -7.8, 3.6, '#FEF08A', '#EAB308', flash);
      if (!flash) {
        ctx.strokeStyle = 'rgba(161, 98, 7, 0.65)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0.8, -7.4);
        ctx.lineTo(0.8, 1.2);
        ctx.moveTo(-5, -3);
        ctx.quadraticCurveTo(-1.5, -1, 0.5, -2.6);
        ctx.moveTo(1.2, -2.6);
        ctx.quadraticCurveTo(3.8, -1, 6.2, -3);
        ctx.stroke();
        fill('#0F172A');
        ctx.beginPath();
        ctx.arc(-4.8, -5.9, 1.7, 0, Math.PI * 2);
        ctx.arc(4.8, -5.9, 1.7, 0, Math.PI * 2);
        ctx.fill();
        fill('#FFFFFF');
        ctx.fillRect(-3.4, -8, 6.8, 2);
        fill('#0F172A');
        ctx.fillRect(-5.8, 1.1, 11.6, 2.7);
        drawCelRect(ctx, -2.6, 0.3, 5.2, 4, 1.3, '#FEF08A', false, 'rgba(161,98,7,0.34)', 'rgba(255,255,255,0.85)', 1.25);
      }
      // Blazing articulated punching arm & crimson glove
      const gloveX = special ? 16.5 : 10.6;
      const gloveY = special ? -3.4 : -0.6;
      const gloveR = special ? 7.4 : 4.8;
      drawArm(ctx, 6.2, -5.6, special ? 11.4 : 8.8, special ? -4.8 : -2.6, gloveX, gloveY, 3.8, '#FACC15', '#DC2626', flash);
      if (special && !flash) {
        radialGlow(ctx, gloveX, gloveY, gloveR * 2.8, 'rgba(254,240,138,0.9)', 'rgba(239,68,68,0.48)');
        ctx.strokeStyle = 'rgba(254,240,138,0.9)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + time * 16;
          ctx.beginPath();
          ctx.moveTo(gloveX + Math.cos(a) * gloveR * 1.15, gloveY + Math.sin(a) * gloveR * 1.15);
          ctx.lineTo(gloveX + Math.cos(a) * gloveR * 2.25, gloveY + Math.sin(a) * gloveR * 2.25);
          ctx.stroke();
        }
      }
      drawCelCircle(ctx, gloveX, gloveY, gloveR, '#DC2626', flash, 'rgba(127,29,29,0.38)', 'rgba(254,202,202,0.75)', 2.1);
      // Iconic shiny bald head
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, -13.4, 7, 8.1, 0, 0, Math.PI * 2);
      ctx.fillStyle = linGrad(ctx, -5, -21, 5, -6, '#FFEDD5', '#FED7AA', '#FDBA74', flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
        ctx.beginPath();
        ctx.ellipse(-2.6, -17.6, 3, 1.65, -0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-0.3, -19.4, 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.ellipse(0, -13.4, 7, 8.1, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (special) {
        if (!flash) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
          ctx.beginPath();
          ctx.ellipse(1.5, -15.6, 6, 3.8, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-1, -14);
        ctx.lineTo(6.3, -12.4);
        ctx.stroke();
        drawEyes(ctx, 3, -11.9, 1.6, true);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-0.3, -8.2);
        ctx.lineTo(5.6, -8.8);
        ctx.stroke();
        if (!flash) drawStar(ctx, -3.2, -18, 4.6, '#FFFFFF');
      } else {
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(0.4, -12.4, 1.15, 0, Math.PI * 2);
        ctx.arc(4.6, -12.4, 1.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.moveTo(1.2, -8.5);
        ctx.lineTo(4.4, -8.5);
        ctx.stroke();
      }
      return true;
    }

    case 'kong': {
      const s1 = Math.sin(walkPhase);
      const s2 = -s1;
      const punch = s1 * 5;
      const steamT = (time * 1.4 + idSeed) % 1;
      // Colossal muscular hind ape legs & feet (previously missing!)
      drawBeastLeg(ctx, -10.5, 6.5, -15.2 + s2 * 3, 17, -12.5 + s2 * 6.5, 25.5, 11.4, '#18181B', '#3F3F46', flash, true);
      drawBeastLeg(ctx, 9.5, 6.5, 13.8 + s1 * 3, 17, 12.2 + s1 * 6.5, 26, 11.8, '#27272A', '#3F3F46', flash, false);
      // Colossal muscular sculpted back knuckle arm
      drawMuscleArm(
        ctx,
        -17.5,
        -14.2,
        -28.5,
        2 + punch * 0.5,
        -24.2 + punch * 0.8,
        20.5,
        13.6,
        14.2,
        '#27272A',
        '#09090B',
        '#3F3F46',
        flash,
        { isBack: true, furTufts: true, fistScale: 1.12, fistAngle: 0.45 }
      );
      // Broad jagged silverback torso
      drawHeroTorso(ctx, 41, 27, -23, 10, '#52525B', '#09090B', flash);
      if (!flash) {
        ctx.fillStyle = linGrad(ctx, -18, -24, 12, -11, '#E2E8F0', '#94A3B8', '#475569', false);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(-18, -15);
        ctx.lineTo(-13, -24);
        ctx.lineTo(-5, -20.5);
        ctx.lineTo(4, -24);
        ctx.lineTo(13, -19);
        ctx.quadraticCurveTo(0, -10, -18, -15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = linGrad(ctx, -8, -12, 12, 4, '#A1A1AA', '#52525B', undefined, false);
        ctx.beginPath();
        ctx.ellipse(2, -5.5, 13, 9.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#18181B';
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(-7.5, -5);
        ctx.quadraticCurveTo(2, -1.5, 11.5, -5);
        ctx.stroke();
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-5.5, -12);
        ctx.lineTo(5.2, -2.8);
        ctx.moveTo(-1, -13);
        ctx.lineTo(8, -5.4);
        ctx.stroke();
        // Broken royal bronze collar chain
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 3.4;
        ctx.setLineDash([4.5, 3]);
        ctx.beginPath();
        ctx.arc(0, -15.5, 13, 0.22 * Math.PI, 0.78 * Math.PI);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      // Massive sculpted front knuckle arm with golden shackle bracer!
      drawMuscleArm(
        ctx,
        17.5,
        -13.8,
        28.6,
        2.5 - punch * 0.5,
        24.6 - punch * 0.8,
        21,
        14.2,
        14.8,
        '#3F3F46',
        '#18181B',
        '#52525B',
        flash,
        { furTufts: true, bracerColor: '#D97706', fistScale: 1.16, fistAngle: 0.55 }
      );
      // Towering roaring titan skull
      drawCelCircle(ctx, 1, -27.5, 13.2, '#18181B', flash, 'rgba(0,0,0,0.46)', 'rgba(148,163,184,0.32)', 2.5);
      fill('#A1A1AA');
      ctx.beginPath();
      ctx.ellipse(4.6, -24.8, 8.6, 6.8, 0, 0, Math.PI * 2);
      ctx.fill();
      fill('#450A0A');
      ctx.beginPath();
      ctx.ellipse(6.2, -21.4, 5.2, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
      fill('#FFFFFF');
      ctx.beginPath();
      ctx.moveTo(3, -23.8);
      ctx.lineTo(4.2, -21);
      ctx.lineTo(5.4, -23.8);
      ctx.moveTo(6.8, -23.8);
      ctx.lineTo(8, -21);
      ctx.lineTo(9.2, -23.8);
      ctx.fill();
      if (!flash) {
        ctx.fillStyle = `rgba(241, 245, 249, ${(1 - steamT) * 0.55})`;
        ctx.beginPath();
        ctx.arc(13 + steamT * 10, -20.5 - steamT * 8, 2.5 + steamT * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      drawGlowEye(ctx, 7.2, -27.2, 2.4, '#FDE047', 'rgba(245,158,11,0.58)');
      return true;
    }

    case 'godzilla': {
      const s1 = Math.sin(walkPhase);
      const s2 = -s1;
      const glow = 0.78 + Math.sin(time * 9 + idSeed) * 0.22;
      // Colossal crystalline atomic dorsal plates
      for (const [fx, fy, sc] of [[-11, -24, 1], [-15.5, -12, 1.32], [-18.5, 0.5, 1.2], [-17, 12.5, 0.92]]) {
        if (!flash) {
          radialGlow(ctx, fx - 4 * sc, fy, 13 * sc, `rgba(125,211,252,${glow * 0.55})`, `rgba(56,189,248,${glow * 0.2})`);
        }
        ctx.fillStyle = linGrad(ctx, fx + 5, fy + 6, fx - 12 * sc, fy - 7 * sc, '#0284C7', '#38BDF8', '#E0F2FE', flash);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(fx + 5.5, fy);
        ctx.lineTo(fx - 12 * sc, fy - 8 * sc);
        ctx.lineTo(fx - 3.5 * sc, fy - 0.5 * sc);
        ctx.lineTo(fx - 9.2 * sc, fy + 2.8 * sc);
        ctx.lineTo(fx + 2.5, fy + 9 * sc);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Massive sweeping armored kaiju tail
      ctx.fillStyle = linGrad(ctx, -8, 2, -40, 14, '#2D5A47', '#1E3A2F', '#0F241C', flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-8, 10);
      ctx.quadraticCurveTo(-31, 24, -42, 6);
      ctx.quadraticCurveTo(-28, 9, -14, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Back colossal kaiju pillar leg & 3-clawed foot (previously missing!)
      drawBeastLeg(ctx, -7, 10, -10.5 + s2 * 2.5, 19, -8.5 + s2 * 5, 27, 11.8, '#0F241C', '#1E3A2F', flash, true);
      // Colossal muscular torso
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, -2, 20.5, 23, -0.1, 0, Math.PI * 2);
      ctx.fillStyle = linGrad(ctx, -16, -24, 16, 20, '#2D5A47', '#1E3A2F', '#0D1F18', flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        ctx.fillStyle = '#365345';
        ctx.beginPath();
        ctx.ellipse(7, 2, 11.5, 15.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
        ctx.lineWidth = 1.9;
        for (const ry of [-7, -1, 5, 11]) {
          ctx.beginPath();
          ctx.moveTo(-2, ry);
          ctx.lineTo(17, ry);
          ctx.stroke();
        }
        ctx.strokeStyle = `rgba(125, 211, 252, ${glow * 0.8})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-9, -13);
        ctx.lineTo(-3, -4.5);
        ctx.lineTo(-8, 5);
        ctx.moveTo(-3, -4.5);
        ctx.lineTo(3, -1);
        ctx.stroke();
        radialGlow(ctx, -5, -3, 14, `rgba(56,189,248,${glow * 0.42})`);
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, -2, 20.5, 23, -0.1, 0, Math.PI * 2);
      ctx.stroke();
      // Front colossal kaiju pillar leg & gleaming bone claws
      drawBeastLeg(ctx, 5.5, 10, 9.2 + s1 * 2.5, 19.5, 8.2 + s1 * 5.2, 27.5, 12.6, '#1E3A2F', '#2D5A47', flash, false);
      if (!flash) {
        ctx.fillStyle = '#E2E8F0';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        const cx = 8.2 + s1 * 5.2;
        for (const ox of [4, 7.5, 10.5]) {
          ctx.beginPath();
          ctx.moveTo(cx + ox - 1.5, 27);
          ctx.lineTo(cx + ox + 2.8, 29.2);
          ctx.lineTo(cx + ox - 1.2, 29.8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
      // Articulated clawed kaiju fore-arm
      drawArm(ctx, 13, -10, 22.5, -5.5, 25, 0.5, 6.4, '#1E3A2F', '#E2E8F0', flash);
      // Sculpted roaring kaiju head with charging atomic breath
      ctx.fillStyle = linGrad(ctx, -2, -34, 20, -16, '#166534', '#14532D', '#052E16', flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(-1, -23);
      ctx.quadraticCurveTo(2, -35, 12, -34);
      ctx.lineTo(22.5, -28.5);
      ctx.quadraticCurveTo(25, -24, 22, -20.5);
      ctx.lineTo(10, -19.5);
      ctx.quadraticCurveTo(2, -17, -1, -23);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        radialGlow(ctx, 19.5, -22.5, 11.5 * glow, 'rgba(186,230,253,0.9)', 'rgba(56,189,248,0.45)');
      }
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(10.5, -24.2, 11.5, 4.2);
      fill('#FFFFFF');
      ctx.fillRect(12.2, -24.2, 1.9, 2);
      ctx.fillRect(16.6, -24.2, 1.9, 2);
      ctx.fillRect(19.6, -22.2, 1.8, 2);
      drawGlowEye(ctx, 12.8, -29.2, 2.5, '#E0F2FE', 'rgba(56,189,248,0.68)');
      return true;
    }

    case 'reaper': {
      const sway = Math.sin(time * 5 + idSeed) * 3;
      if (!flash) {
        for (let i = 0; i < 2; i++) {
          const wa = time * 2.8 + idSeed + i * Math.PI;
          const wx = Math.cos(wa) * 21.5;
          const wy = -4 + Math.sin(wa * 1.4) * 10;
          radialGlow(ctx, wx, wy, 9, 'rgba(232,121,249,0.72)', 'rgba(168,85,247,0.22)');
          drawGlowEye(ctx, wx, wy, 2.5, '#F5D0FE', 'rgba(168,85,247,0.48)');
        }
      }
      // Shadowed spectral boots peeking below mist hem
      drawBoots(ctx, walkPhase, '#020617', 12, 3, 4.8, 6.2, flash, '#3B0764');
      // Billowing gradient abyssal cloak
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-14.5, 17.5);
      ctx.quadraticCurveTo(-10.5, -9.5, 0, -17);
      ctx.quadraticCurveTo(11.5, -9.5, 14.5, 17.5);
      ctx.quadraticCurveTo(9, 11 + sway * 0.5, 6, 14 + sway * 0.4);
      ctx.quadraticCurveTo(0, 21 - sway * 0.5, -6, 14 + sway * 0.4);
      ctx.quadraticCurveTo(-9, 11 + sway * 0.5, -14.5, 17.5);
      ctx.closePath();
      ctx.fillStyle = linGrad(ctx, 0, -16, 0, 21, teamTint(team, '#0F172A'), '#3B0764', '#9333EA', flash);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-14.5, 17.5);
      ctx.quadraticCurveTo(-10.5, -9.5, 0, -17);
      ctx.quadraticCurveTo(11.5, -9.5, 14.5, 17.5);
      ctx.quadraticCurveTo(9, 11 + sway * 0.5, 6, 14 + sway * 0.4);
      ctx.quadraticCurveTo(0, 21 - sway * 0.5, -6, 14 + sway * 0.4);
      ctx.quadraticCurveTo(-9, 11 + sway * 0.5, -14.5, 17.5);
      ctx.closePath();
      ctx.stroke();
      // Deep shadow cowl, gilded shoulder clasp & gleaming skull mask
      drawCelCircle(ctx, 0.8, -11.8, 7.6, '#020617', flash, 'rgba(0,0,0,0.48)', 'rgba(196,181,253,0.28)', 2);
      drawCelCircle(ctx, 1.4, -11.2, 5.5, '#F1F5F9', flash, 'rgba(100,116,139,0.28)', 'rgba(255,255,255,0.85)', 1.5);
      drawCelCircle(ctx, -6, -6, 3.2, '#F59E0B', flash, 'rgba(146,64,14,0.38)', 'rgba(254,249,195,0.75)', 1.3);
      drawGlowEye(ctx, 0.1, -11.6, 1.9, '#E879F9', 'rgba(168,85,247,0.72)');
      drawGlowEye(ctx, 4.5, -11.6, 1.9, '#E879F9', 'rgba(168,85,247,0.72)');
      // Articulated skeletal arm wielding colossal crescent death-scythe
      drawArm(ctx, 6, -6, 10.5, -1.8, 12.2, -3.5, 3.6, '#1E1B4B', '#F1F5F9', flash);
      ctx.save();
      ctx.translate(12, -4);
      ctx.rotate(Math.sin(time * 5 + idSeed) * 0.25);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5.4;
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.lineTo(4.5, -26);
      ctx.stroke();
      ctx.strokeStyle = flash ? '#FFFFFF' : '#78350F';
      ctx.lineWidth = 3;
      ctx.stroke();
      if (!flash) {
        ctx.strokeStyle = 'rgba(216, 180, 254, 0.72)';
        ctx.lineWidth = 7.5;
        ctx.beginPath();
        ctx.moveTo(4.5, -26);
        ctx.quadraticCurveTo(-22, -31, -24.5, -8.5);
        ctx.stroke();
      }
      ctx.fillStyle = linGrad(ctx, 4, -26, -24, -8, '#FFFFFF', '#E2E8F0', '#94A3B8', flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(4.5, -26);
      ctx.quadraticCurveTo(-22, -31, -24.5, -8.5);
      ctx.quadraticCurveTo(-10, -16, 3.4, -17);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawCelCircle(ctx, 4.5, -26, 3.2, '#F59E0B', flash, 'rgba(146,64,14,0.35)', 'rgba(254,249,195,0.8)', 1.5);
      ctx.restore();
      return true;
    }

    case 'overlord': {
      if (!flash) {
        ctx.save();
        ctx.translate(0, -15.5);
        ctx.rotate(time * 1.4 + idSeed);
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.75)';
        ctx.lineWidth = 2.3;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.stroke();
        ctx.rotate(-time * 2.8);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      // Armored sovereign greaves & golden boots peeking below royal mantle
      drawBoots(ctx, walkPhase, '#F59E0B', 11.5, 3.6, 5.2, 6.8, flash, '#3B0764');
      // Imperial layered velvet mantle & gold-trimmed robes
      drawCape(ctx, -6.5, -9.5, 19, 22.5, Math.sin(time * 6 + idSeed) * 3, '#A855F7', '#2E1065', flash);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-15.5, 16);
      ctx.lineTo(-10.2, -10);
      ctx.lineTo(10.2, -10);
      ctx.lineTo(15.5, 16);
      ctx.closePath();
      ctx.fillStyle = linGrad(ctx, -10, -10, 10, 17, '#7E22CE', '#581C87', '#1E1B4B', flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        ctx.fillStyle = linGrad(ctx, -3, -10, 3, 17, '#FEF08A', '#F59E0B', '#B45309', false);
        ctx.fillRect(-3.6, -10, 7.2, 26);
        ctx.fillRect(-16.5, 12.2, 33, 3.8);
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(-15.5, 16);
      ctx.lineTo(-10.2, -10);
      ctx.lineTo(10.2, -10);
      ctx.lineTo(15.5, 16);
      ctx.closePath();
      ctx.stroke();
      drawCelCircle(ctx, -11.5, -8.6, 5.4, '#F59E0B', flash, 'rgba(180,83,9,0.38)', 'rgba(254,249,195,0.85)', 2);
      drawCelCircle(ctx, 11.5, -8.6, 5.4, '#F59E0B', flash, 'rgba(180,83,9,0.38)', 'rgba(254,249,195,0.85)', 2);
      // Void-shadow face + horned sovereign golden crown
      drawCelCircle(ctx, 0, -14.2, 9.4, '#1E1B4B', flash, 'rgba(0,0,0,0.48)', 'rgba(196,181,253,0.32)', 2.2);
      ctx.fillStyle = linGrad(ctx, -9, -32, 9, -19, '#FEF08A', '#F59E0B', '#B45309', flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-9.4, -19.5);
      ctx.lineTo(-6.8, -30.5);
      ctx.lineTo(-2.4, -23);
      ctx.lineTo(0, -32.8);
      ctx.lineTo(2.4, -23);
      ctx.lineTo(6.8, -30.5);
      ctx.lineTo(9.4, -19.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawGlowEye(ctx, 0, -22.2, 2.1, '#EF4444', 'rgba(239,68,68,0.6)');
      drawGlowEye(ctx, 0.2, -14.2, 2.25, '#FDE047', 'rgba(253,224,71,0.68)');
      drawGlowEye(ctx, 5.4, -14.2, 2.25, '#FDE047', 'rgba(253,224,71,0.68)');
      // Articulated armored arm holding fiery meteor staff
      drawArm(ctx, 10, -7, 13.8, -3.5, 16, -4.5, 4.4, '#7E22CE', '#F59E0B', flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5.2;
      ctx.beginPath();
      ctx.moveTo(14.5, 13.5);
      ctx.lineTo(18, -21.5);
      ctx.stroke();
      ctx.strokeStyle = flash ? '#FFFFFF' : '#78350F';
      ctx.lineWidth = 2.8;
      ctx.stroke();
      if (!flash) {
        radialGlow(ctx, 18, -25.2, 13.5, 'rgba(254,240,138,0.92)', 'rgba(249,115,22,0.52)');
        drawFlame(ctx, 18, -25, 1.35, '#F97316', '#FEF08A', 0.9 + Math.sin(time * 22 + idSeed) * 0.16);
      }
      drawCelCircle(ctx, 18, -25.2, 5.8, '#F97316', flash, 'rgba(154,52,18,0.38)', 'rgba(254,240,138,0.95)', 1.9);
      return true;
    }

    case 'golem': {
      const s1 = Math.sin(walkPhase);
      const s2 = -s1;
      const bob = s1 * 4.2;
      if (!flash) {
        for (let i = 0; i < 3; i++) {
          const oa = time * 2.2 + idSeed + (i * Math.PI * 2) / 3;
          const ox = Math.cos(oa) * 32;
          const oy = -10 + Math.sin(oa) * 8.5;
          drawCelRect(ctx, ox - 3.5, oy - 3.5, 7, 7, 1.6, '#78716C', false, 'rgba(0,0,0,0.32)', 'rgba(255,255,255,0.3)', 1.4);
          fill('#4ADE80');
          ctx.beginPath();
          ctx.arc(ox, oy, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Monumental articulated stone pillar legs & boulder feet (previously missing!)
      drawBeastLeg(ctx, -11.5, 10, -14.5 + s2 * 2.5, 18.5, -12.5 + s2 * 5, 27, 11.2, '#44403C', '#57534E', flash, true);
      drawBeastLeg(ctx, 11.5, 10, 14.5 + s1 * 2.5, 18.5, 12.5 + s1 * 5, 27.5, 11.6, '#57534E', '#78716C', flash, false);
      if (!flash) {
        drawGlowEye(ctx, -14.5 + s2 * 2.5, 18.5, 2, '#4ADE80', 'rgba(74,222,128,0.45)');
        drawGlowEye(ctx, 14.5 + s1 * 2.5, 18.5, 2, '#4ADE80', 'rgba(74,222,128,0.45)');
      }
      // Massive floating boulder gauntlets with glowing rune knuckles
      drawCelRect(ctx, -33, -12 + bob, 12.2, 23, 5.4, '#57534E', flash, 'rgba(0,0,0,0.42)', 'rgba(255,255,255,0.28)', 2.3);
      drawCelRect(ctx, 20.8, -12 - bob, 12.2, 23, 5.4, '#57534E', flash, 'rgba(0,0,0,0.42)', 'rgba(255,255,255,0.28)', 2.3);
      if (!flash) {
        drawGlowEye(ctx, -27, 1 + bob, 1.6, '#4ADE80', 'rgba(74,222,128,0.45)');
        drawGlowEye(ctx, 27, 1 - bob, 1.6, '#4ADE80', 'rgba(74,222,128,0.45)');
      }
      // Colossal tapered granite torso with radiant emerald fissures
      drawHeroTorso(ctx, 48, 32, -21, 14, '#A8A29E', '#44403C', flash);
      if (!flash) {
        ctx.strokeStyle = '#4ADE80';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-15, -11.5);
        ctx.lineTo(-3, 0.5);
        ctx.lineTo(10.5, -3.5);
        ctx.moveTo(1, -1);
        ctx.lineTo(2, 11);
        ctx.moveTo(-8, 9);
        ctx.lineTo(1, 0.5);
        ctx.stroke();
      }
      // Lush mossy forest crown + glowing spirit lotus flowers
      if (!flash) {
        ctx.fillStyle = linGrad(ctx, -14, -25, 14, -16, '#4ADE80', '#16A34A', '#14532D', false);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.arc(-13, -20, 7, 0, Math.PI * 2);
        ctx.arc(-3, -22, 5.8, 0, Math.PI * 2);
        ctx.arc(14, -19.5, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawGlowEye(ctx, -12.5, -24.5, 2.3, '#F9A8D4', 'rgba(244,114,182,0.52)');
        drawGlowEye(ctx, 13, -23, 1.8, '#FDE047', 'rgba(250,204,21,0.45)');
        radialGlow(ctx, 1, -1, 12.5, 'rgba(134,239,172,0.78)', 'rgba(74,222,128,0.28)');
      }
      drawStar(ctx, 1, -1, 7.6, flash ? '#FFFFFF' : '#4ADE80', true);
      // Chiseled monolith head block with glowing rune eyes
      drawCelRect(ctx, -11.8, -32, 23.6, 13.6, 4.6, '#57534E', flash, 'rgba(0,0,0,0.4)', 'rgba(255,255,255,0.28)', 2.3);
      drawGlowEye(ctx, -3, -25.5, 2.3, '#86EFAC', 'rgba(74,222,128,0.6)');
      drawGlowEye(ctx, 5.2, -25.5, 2.3, '#86EFAC', 'rgba(74,222,128,0.6)');
      return true;
    }

    default:
      return false;
  }
}
