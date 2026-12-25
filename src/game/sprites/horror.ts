import {
  drawArm,
  drawBeastLeg,
  drawBoots,
  drawCelCircle,
  drawCelRect,
  drawEyes,
  drawGlowEye,
  drawHeroTorso,
  INK,
  linGrad,
  radialGlow,
  SpriteCtx,
  teamTint,
} from './helpers';

export function drawHorrorUnit(s: SpriteCtx, kind: string): boolean {
  const { ctx, team, time, walkPhase, idSeed, flash, fill } = s;

  switch (kind) {
    case 'ghost': {
      ctx.save();
      ctx.globalAlpha = 0.9;
      const sway = Math.sin(time * 6 + idSeed) * 2.8;
      if (!flash) {
        radialGlow(ctx, 0, -2, 19, 'rgba(186,230,253,0.45)', 'rgba(148,163,184,0.12)');
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, -6.5, 11, Math.PI, 0);
      ctx.lineTo(11, 10);
      ctx.quadraticCurveTo(6.8, 5 + sway, 3.6, 11.4);
      ctx.quadraticCurveTo(0, 6.2 - sway, -3.6, 11.4);
      ctx.quadraticCurveTo(-7.2, 5 + sway, -11, 10);
      ctx.closePath();
      ctx.fillStyle = linGrad(ctx, 0, -16, 0, 12, '#FFFFFF', '#E2E8F0', '#BAE6FD', flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.beginPath();
        ctx.ellipse(-4.2, -10.5, 4.8, 2.4, -0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -6.5, 11, Math.PI, 0);
      ctx.lineTo(11, 10);
      ctx.quadraticCurveTo(6.8, 5 + sway, 3.6, 11.4);
      ctx.quadraticCurveTo(0, 6.2 - sway, -3.6, 11.4);
      ctx.quadraticCurveTo(-7.2, 5 + sway, -11, 10);
      ctx.closePath();
      ctx.stroke();
      fill('#F1F5F9');
      ctx.beginPath();
      ctx.ellipse(-11, -1, 3.8, 2.3, 0.4, 0, Math.PI * 2);
      ctx.ellipse(11, -1, 3.8, 2.3, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.ellipse(-1.8, -6.5, 2.2, 3.4, -0.12, 0, Math.PI * 2);
      ctx.ellipse(4.6, -6.5, 2.2, 3.4, 0.12, 0, Math.PI * 2);
      ctx.ellipse(1.4, 1, 2.6, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      if (!flash) {
        drawGlowEye(ctx, -1.8, -6.5, 0.75, '#7DD3FC');
        drawGlowEye(ctx, 4.6, -6.5, 0.75, '#7DD3FC');
        ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
        ctx.beginPath();
        ctx.arc(-5.5, 13.8 + Math.sin(time * 7 + idSeed) * 1.5, 2.5, 0, Math.PI * 2);
        ctx.arc(4.2, 14.5 + Math.cos(time * 6 + idSeed) * 1.5, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return true;
    }

    case 'vampire': {
      if (!flash) {
        const bx = -14 + Math.cos(time * 4 + idSeed) * 3.5;
        const by = -21 + Math.sin(time * 5 + idSeed) * 2.8;
        const flap = Math.sin(time * 18 + idSeed) * 2.5;
        fill('#0F172A');
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(bx - 4.5, by - 4.2 + flap, bx - 6.8, by + 1 + flap);
        ctx.lineTo(bx - 1.5, by + 1.6);
        ctx.lineTo(bx, by + 2.6);
        ctx.lineTo(bx + 1.5, by + 1.6);
        ctx.lineTo(bx + 6.8, by + 1 + flap);
        ctx.quadraticCurveTo(bx + 4.5, by - 4.2 + flap, bx, by);
        ctx.fill();
      }
      // Dramatic flared gradient crimson-lined Dracula cape
      ctx.fillStyle = linGrad(ctx, -12, -18, 12, 11, '#DC2626', '#7F1D1D', '#450A0A', flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12.5, 9.8);
      ctx.lineTo(-11.8, -18);
      ctx.lineTo(-3.2, -9.2);
      ctx.lineTo(3.2, -9.2);
      ctx.lineTo(11.8, -18);
      ctx.lineTo(12.5, 9.8);
      ctx.quadraticCurveTo(0, 5.8, -12.5, 9.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Articulated tuxedo trousers & polished dress shoes
      drawBoots(ctx, walkPhase, '#0F172A', 4.3, 4.1, 4.1, 7.2, flash, '#1E293B');
      // Tapered aristocratic tuxedo jacket + ruby cravat
      drawHeroTorso(ctx, 13.4, 9.8, -7.2, 3.6, teamTint(team, '#1E293B'), '#020617', flash);
      if (!flash) {
        fill('#F8FAFC');
        ctx.beginPath();
        ctx.moveTo(-2.8, -7.1);
        ctx.lineTo(2.8, -7.1);
        ctx.lineTo(0, 0.2);
        ctx.closePath();
        ctx.fill();
        drawGlowEye(ctx, 0, -4.4, 1.85, '#EF4444', 'rgba(220,38,38,0.55)');
      }
      // Articulated poised vampire arm
      drawArm(ctx, 5, -5.2, 8.8, -1.8, 11, -3.5, 3, '#0F172A', '#F1F5F9', flash);
      // Pale noble face + glossy widow's peak hair
      drawCelCircle(ctx, 0, -11.6, 6.2, '#F1F5F9', flash, 'rgba(148,163,184,0.28)', 'rgba(255,255,255,0.85)', 2);
      fill('#0F172A');
      ctx.beginPath();
      ctx.arc(0, -13.4, 6.4, Math.PI, 0);
      ctx.lineTo(2.2, -11.7);
      ctx.lineTo(0, -14);
      ctx.lineTo(-2.2, -11.7);
      ctx.closePath();
      ctx.fill();
      drawGlowEye(ctx, 1, -11.4, 1.55, '#EF4444', 'rgba(220,38,38,0.62)');
      drawGlowEye(ctx, 4.6, -11.4, 1.55, '#EF4444', 'rgba(220,38,38,0.62)');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0.8, -7.4);
      ctx.lineTo(5.4, -7.4);
      ctx.stroke();
      fill('#FFFFFF');
      ctx.beginPath();
      ctx.moveTo(1.5, -7.4);
      ctx.lineTo(2.2, -4.5);
      ctx.lineTo(2.9, -7.4);
      ctx.moveTo(3.7, -7.4);
      ctx.lineTo(4.4, -4.5);
      ctx.lineTo(5.1, -7.4);
      ctx.fill();
      return true;
    }

    case 'werewolf': {
      const s1 = Math.sin(walkPhase);
      const s2 = -s1;
      // Bushy sweeping wolf tail
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6.2;
      ctx.beginPath();
      ctx.moveTo(-9, 1.5);
      ctx.quadraticCurveTo(-18, -0.5, -19.5, -7.5);
      ctx.stroke();
      ctx.strokeStyle = flash ? '#FFFFFF' : '#44403C';
      ctx.lineWidth = 3.6;
      ctx.stroke();
      // Digitigrade werewolf hind legs (backwards hock bend + clawed paws!)
      drawBeastLeg(ctx, -5.8, 3.8, -9.8 + s2 * 2, 10.6, -5.4 + s2 * 4.8, 16.5, 5.2, '#292524', '#44403C', flash, true);
      drawBeastLeg(ctx, 4.8, 3.8, 1.2 + s1 * 2, 10.6, 5.8 + s1 * 4.8, 16.8, 5.4, '#44403C', '#57534E', flash, false);
      // Tapered muscular furry chest + shredded crimson vest
      drawHeroTorso(ctx, 22, 14.2, -11.5, 5.5, '#78716C', '#1C1917', flash);
      if (!flash) {
        fill('#7F1D1D');
        ctx.beginPath();
        ctx.moveTo(-9.5, -9.5);
        ctx.lineTo(-3.2, -9.5);
        ctx.lineTo(-4.4, 3.2);
        ctx.lineTo(-8.2, 1.4);
        ctx.closePath();
        ctx.fill();
      }
      // Articulated slashing clawed arm
      drawArm(ctx, 7.5, -7.2, 12.2, -2.5, 11.4, 1.5, 4.8, '#44403C', '#78716C', flash);
      if (!flash) {
        ctx.strokeStyle = 'rgba(254, 243, 199, 0.38)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(8, -1, 12.5, -0.55, 0.55);
        ctx.stroke();
      }
      ctx.strokeStyle = '#FEF3C7';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(9, -3.6);
      ctx.lineTo(19.5, -7.8);
      ctx.moveTo(9.5, 0.2);
      ctx.lineTo(20.5, -0.3);
      ctx.moveTo(9, 4);
      ctx.lineTo(18.5, 6.2);
      ctx.stroke();
      // Ferocious snarling wolf head & tall pointed ears
      drawCelCircle(ctx, 1, -15.4, 8.8, '#44403C', flash, 'rgba(0,0,0,0.4)', 'rgba(168,162,158,0.28)', 2.2);
      fill('#44403C');
      ctx.beginPath();
      ctx.moveTo(-6.5, -20.6);
      ctx.lineTo(-5, -31.6);
      ctx.lineTo(0.2, -22.6);
      ctx.moveTo(3, -22.6);
      ctx.lineTo(7.8, -31.6);
      ctx.lineTo(8.8, -20.6);
      ctx.fill();
      ctx.stroke();
      fill('#78716C');
      ctx.beginPath();
      ctx.ellipse(9.8, -13, 6.2, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      fill('#0F172A');
      ctx.beginPath();
      ctx.arc(14.8, -13.8, 1.9, 0, Math.PI * 2);
      ctx.fill();
      fill('#FFFFFF');
      ctx.beginPath();
      ctx.moveTo(9.2, -9.8);
      ctx.lineTo(10.3, -7.1);
      ctx.lineTo(11.4, -9.8);
      ctx.fill();
      drawGlowEye(ctx, 4.6, -17.4, 2.2, '#FDE047', 'rgba(245,158,11,0.62)');
      return true;
    }

    case 'clown': {
      // Articulated baggy clown legs & oversized crimson shoes!
      drawBoots(ctx, walkPhase, '#E11D48', 4.3, 4.5, 5.8, 7.2, flash, '#F8FAFC');
      if (!flash) {
        const bWave = Math.sin(time * 5 + idSeed) * 2.8;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-9.5, -2);
        ctx.quadraticCurveTo(-14.5, -10.5, -15 + bWave, -20.5);
        ctx.stroke();
        radialGlow(ctx, -15 + bWave, -25, 8.5, 'rgba(239,68,68,0.28)');
        drawCelCircle(ctx, -15 + bWave, -25, 5.4, '#EF4444', false, 'rgba(127,29,29,0.36)', 'rgba(255,255,255,0.82)', 1.5);
      }
      // Articulated arms holding balloon string
      drawArm(ctx, -5.2, -5.4, -8.2, -3.4, -9.6, -2, 3.2, '#F8FAFC', '#F8FAFC', flash);
      drawArm(ctx, 5.2, -5.4, 8.4, -1.5, 9.6, 1.8, 3.2, '#F8FAFC', '#F8FAFC', flash);
      drawCelCircle(ctx, -7, -13, 4.6, '#E11D48', flash, 'rgba(136,19,55,0.36)', 'rgba(255,255,255,0.35)', 1.8);
      drawCelCircle(ctx, 7, -13, 4.6, '#E11D48', flash, 'rgba(136,19,55,0.36)', 'rgba(255,255,255,0.35)', 1.8);
      // Tapered clown suit torso
      drawHeroTorso(ctx, 13.8, 10.6, -7.2, 3.6, '#FFFFFF', '#E2E8F0', flash);
      if (!flash) {
        drawCelCircle(ctx, 0, -2.5, 1.9, '#E11D48', false, 'rgba(127,29,29,0.3)', 'rgba(255,255,255,0.55)', 1);
        drawCelCircle(ctx, 0, 1.6, 1.9, '#E11D48', false, 'rgba(127,29,29,0.3)', 'rgba(255,255,255,0.55)', 1);
        ctx.fillStyle = linGrad(ctx, -8, -8, 8, -5, '#FEF08A', '#F59E0B', undefined, false);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(0, -6.6, 8.2, 2.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      drawCelCircle(ctx, 0, -12, 6.2, '#F8FAFC', flash, 'rgba(148,163,184,0.26)', 'rgba(255,255,255,0.95)', 2);
      drawGlowEye(ctx, 0.2, -13.4, 1.5, '#FDE047', 'rgba(239,68,68,0.45)');
      drawGlowEye(ctx, 4.6, -13.4, 1.5, '#FDE047', 'rgba(239,68,68,0.45)');
      drawEyes(ctx, 0.2, -13.4, 1.1, true);
      drawEyes(ctx, 4.6, -13.4, 1.1, true);
      drawCelCircle(ctx, 2.6, -10.8, 2.6, '#E11D48', flash, 'rgba(136,19,55,0.38)', 'rgba(255,255,255,0.78)', 1.4);
      ctx.strokeStyle = '#E11D48';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-2.4, -8.2);
      ctx.quadraticCurveTo(2.6, -4.5, 7.6, -8.2);
      ctx.stroke();
      return true;
    }

    case 'mummy': {
      const bw = Math.sin(time * 7 + idSeed) * 3.5;
      if (!flash) {
        const mt = (time * 1.3 + idSeed) % 1;
        ctx.fillStyle = `rgba(253, 224, 71, ${(1 - mt) * 0.65})`;
        ctx.beginPath();
        ctx.arc(-10 - mt * 8, 5 - mt * 12, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#D6D3D1';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-6, -4);
      ctx.quadraticCurveTo(-13.5, -2 + bw, -16, 5.5 + bw);
      ctx.stroke();
      // Articulated linen-wrapped legs & bandage boots
      drawBoots(ctx, walkPhase, '#A8A29E', 4.3, 3.4, 4.3, 7.2, flash, '#E7E5E4');
      // Tapered linen-wrapped torso
      drawHeroTorso(ctx, 13.8, 10.4, -7.2, 3.6, '#E7E5E4', '#A8A29E', flash);
      // Articulated reaching bandage arms
      drawArm(ctx, 4.8, -5.2, 9.2, -3.5, 13.2, -2.5, 3.2, '#D6D3D1', '#E7E5E4', flash);
      // Royal Egyptian golden-striped nemes headdress flap behind head
      ctx.fillStyle = linGrad(ctx, -10, -18, 10, -6, '#F59E0B', '#B45309', undefined, flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-9, -6.5);
      ctx.lineTo(-7, -18.2);
      ctx.lineTo(7, -18.2);
      ctx.lineTo(9, -6.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawCelCircle(ctx, 0, -11.4, 6.5, '#E7E5E4', flash, 'rgba(120,113,108,0.32)', 'rgba(255,255,255,0.62)', 2);
      if (!flash) {
        fill('#F59E0B');
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.ellipse(0, -6.6, 7.8, 2.6, 0, 0, Math.PI);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#06B6D4';
        ctx.fillRect(-4.4, -6.4, 8.8, 1.5);
        fill('#292524');
        ctx.fillRect(-4, -12.6, 10, 3.4);
        ctx.strokeStyle = '#78716C';
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        ctx.moveTo(-6, -3.5);
        ctx.lineTo(6, -1);
        ctx.moveTo(-5.2, 1.2);
        ctx.lineTo(5.2, -0.2);
        ctx.moveTo(-5.6, -15);
        ctx.lineTo(5.6, -13.6);
        ctx.stroke();
      }
      drawGlowEye(ctx, 0.2, -11, 1.65, '#BEF264', 'rgba(132,204,22,0.68)');
      drawGlowEye(ctx, 4.4, -11, 1.65, '#BEF264', 'rgba(132,204,22,0.68)');
      return true;
    }

    case 'chainsaw': {
      // Heavy sturdy articulated butcher legs & combat boots
      drawBoots(ctx, walkPhase, '#09090B', 4.6, 4.2, 5, 7.8, flash, '#27272A');
      // Tapered broad killer torso
      drawHeroTorso(ctx, 17.6, 12.8, -8.2, 4.2, '#3F3F46', '#18181B', flash);
      if (!flash) {
        fill('#52525B');
        ctx.fillRect(-4.8, -7.8, 2.4, 11.8);
        ctx.fillRect(2.6, -7.8, 2.4, 11.8);
      }
      // Iconic ivory hockey mask
      drawCelCircle(ctx, 0, -13, 6.8, '#F5F5F4', flash, 'rgba(120,113,108,0.28)', 'rgba(255,255,255,0.85)', 2.1);
      if (!flash) {
        fill('#DC2626');
        ctx.beginPath();
        ctx.moveTo(-1.3, -19.2);
        ctx.lineTo(1.3, -19.2);
        ctx.lineTo(0, -16.4);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(-5.4, -11, 2.1, 1.7);
        ctx.fillRect(5.2, -11, 2.1, 1.7);
        ctx.fillStyle = '#0F172A';
        for (const [hx, hy] of [[1, -9], [2.9, -9], [1.95, -7.5]]) {
          ctx.beginPath();
          ctx.arc(hx, hy, 0.78, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.ellipse(-0.2, -13.7, 1.75, 2.1, 0, 0, Math.PI * 2);
      ctx.ellipse(4.6, -13.7, 1.75, 2.1, 0, 0, Math.PI * 2);
      ctx.fill();
      if (!flash) {
        drawGlowEye(ctx, -0.2, -13.7, 0.65, '#EF4444');
        drawGlowEye(ctx, 4.6, -13.7, 0.65, '#EF4444');
      }
      // Articulated arm gripping roaring vibrating chainsaw!
      const vibe = Math.sin(time * 48 + idSeed) * 0.8;
      drawArm(ctx, 6.2, -5.8, 9.2, -2, 6, -0.8 + vibe, 3.8, '#27272A', '#E7E5E4', flash);
      drawCelRect(ctx, 2.2, -3.6 + vibe, 9, 7.6, 2.4, '#DC2626', flash, 'rgba(127,29,29,0.44)', 'rgba(254,202,202,0.55)', 1.9);
      drawCelRect(ctx, 10.2, -2.1 + vibe, 16.2, 4.8, 2.1, '#CBD5E1', flash, 'rgba(51,65,85,0.28)', 'rgba(255,255,255,0.82)', 1.7);
      if (!flash) {
        ctx.fillStyle = '#0F172A';
        for (let tx = 12.2; tx <= 24.2; tx += 3) {
          ctx.fillRect(tx, -3.2 + vibe, 1.7, 1.4);
          ctx.fillRect(tx, 2.4 + vibe, 1.7, 1.4);
        }
        if (Math.sin(time * 28 + idSeed) > -0.1) {
          radialGlow(ctx, 26.2, -4, 6, 'rgba(254,240,138,0.88)', 'rgba(249,115,22,0.35)');
          ctx.fillStyle = '#FDE047';
          ctx.beginPath();
          ctx.arc(26.2, -4.3 + Math.sin(time * 40) * 1.8, 1.7, 0, Math.PI * 2);
          ctx.arc(23.7, 5 + Math.cos(time * 36) * 1.4, 1.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return true;
    }

    case 'doll': {
      // Articulated porcelain legs with white stockings & glossy black Mary-Jane shoes!
      drawBoots(ctx, walkPhase, '#0F172A', 4.6, 3.6, 3.4, 6.2, flash, '#F8FAFC');
      // Gothic lace dress
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-7.6, 7.6);
      ctx.lineTo(-4.4, -5.8);
      ctx.lineTo(4.4, -5.8);
      ctx.lineTo(7.6, 7.6);
      ctx.closePath();
      ctx.fillStyle = linGrad(ctx, 0, -5.8, 0, 7.6, '#FDA4AF', '#FB7185', '#BE123C', flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-8.5, 5, 17, 2.6);
        ctx.fillStyle = '#881337';
        ctx.fillRect(-6.5, -3.2, 13, 2);
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-7.6, 7.6);
      ctx.lineTo(-4.4, -5.8);
      ctx.lineTo(4.4, -5.8);
      ctx.lineTo(7.6, 7.6);
      ctx.closePath();
      ctx.stroke();
      // Articulated little porcelain arms
      drawArm(ctx, -4, -4.4, -7.2, -1.5, -8.2, 1.2, 2.3, '#FB7185', '#FECDD3', flash);
      drawArm(ctx, 4, -4.4, 7.2, -1.5, 8.6, 1.2, 2.3, '#FB7185', '#FECDD3', flash);
      drawCelCircle(ctx, -6.2, -9, 3.4, '#44403C', flash, 'rgba(0,0,0,0.38)', 'rgba(255,255,255,0.22)', 1.6);
      drawCelCircle(ctx, 6.2, -9, 3.4, '#44403C', flash, 'rgba(0,0,0,0.38)', 'rgba(255,255,255,0.22)', 1.6);
      drawCelCircle(ctx, 0, -11, 6, '#FECDD3', flash, 'rgba(190,18,60,0.22)', 'rgba(255,255,255,0.8)', 1.9);
      fill('#44403C');
      ctx.beginPath();
      ctx.arc(0, -12.6, 6, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(-0.2, -11, 2, 0, Math.PI * 2);
      ctx.arc(4.4, -11, 2, 0, Math.PI * 2);
      ctx.fill();
      if (!flash) {
        ctx.strokeStyle = '#FECDD3';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(-0.9, -11.7);
        ctx.lineTo(0.5, -10.3);
        ctx.moveTo(3.7, -11.7);
        ctx.lineTo(5.1, -10.3);
        ctx.stroke();
        ctx.strokeStyle = '#BE123C';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(0.2, -7.4);
        ctx.quadraticCurveTo(2.1, -5.7, 4.2, -7.4);
        ctx.stroke();
        const pt = (time * 0.9 + idSeed) % 1;
        ctx.fillStyle = `rgba(244,63,94,${1 - pt})`;
        ctx.beginPath();
        ctx.ellipse(-9 - pt * 4, -9.5 + pt * 14, 1.8, 1, pt * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = linGrad(ctx, -5, -18.5, 5, -14.5, '#F43F5E', '#BE123C', '#881337', flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(-2.8, -17, 3, 2, -0.3, 0, Math.PI * 2);
      ctx.ellipse(2.8, -17, 3, 2, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        drawCelCircle(ctx, 0, -17, 1.6, '#FFE4E6', false, 'rgba(190,18,60,0.2)', 'rgba(255,255,255,0.9)', 0.9);
      }
      return true;
    }

    default:
      return false;
  }
}
