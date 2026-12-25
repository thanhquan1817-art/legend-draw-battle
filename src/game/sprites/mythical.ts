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
  drawMuscleArm,
  drawStar,
  INK,
  linGrad,
  radialGlow,
  SpriteCtx,
  teamAccent,
  teamTint,
} from './helpers';

export function drawMythicalUnit(s: SpriteCtx, kind: string): boolean {
  const { ctx, team, time, walkPhase, idSeed, flash, fill } = s;

  switch (kind) {
    case 'zombie': {
      // Drifting toxic green undead miasma wisp
      if (!flash) {
        const zt = (time * 1.4 + idSeed) % 1;
        radialGlow(ctx, -6 - zt * 4, -8 - zt * 10, 4 + zt * 3, `rgba(163,230,53,${(1 - zt) * 0.45})`);
      }
      // Real shambling articulated zombie legs (tattered pants + worn boots)
      drawBoots(ctx, walkPhase, '#292524', 4.3, 3.6, 4.2, 7.2, flash, '#3F3F46');
      // Back outstretched decayed arm
      drawArm(ctx, -2.5, -5.8, 3.8, -5.2, 10.6, -4.6, 3.1, '#4D7C0F', '#84CC16', flash);
      // Tapered tattered jacket with blood-red torn tie
      drawHeroTorso(ctx, 13.2, 10, -7.2, 3.6, teamTint(team, '#64748B'), '#334155', flash);
      if (!flash) {
        ctx.fillStyle = linGrad(ctx, 0, -7, 2, 2, '#DC2626', '#7F1D1D', undefined, false);
        ctx.beginPath();
        ctx.moveTo(0, -6.6);
        ctx.lineTo(2.5, -6.6);
        ctx.lineTo(2, 0.2);
        ctx.lineTo(0.8, 2.2);
        ctx.lineTo(-0.3, 0);
        ctx.closePath();
        ctx.fill();
        fill('#0F172A');
        ctx.beginPath();
        ctx.arc(-3.6, 1.2, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      // Front outstretched clawed decayed arm
      drawArm(ctx, 3.2, -5.2, 8.2, -2.8, 13.2, -1.6, 3.3, '#65A30D', '#84CC16', flash);
      // Sculpted undead head with stitch scar
      drawCelCircle(ctx, 0.4, -11.4, 6.4, '#84CC16', flash, 'rgba(63,98,18,0.36)', 'rgba(217,249,157,0.55)', 2);
      if (!flash) {
        ctx.strokeStyle = '#365314';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-4.4, -15);
        ctx.lineTo(0, -13.8);
        ctx.moveTo(-3, -15.8);
        ctx.lineTo(-2.8, -13.3);
        ctx.moveTo(-1, -15.2);
        ctx.lineTo(-0.8, -12.7);
        ctx.stroke();
        ctx.fillStyle = '#365314';
        ctx.beginPath();
        ctx.arc(3.2, -10.8, 2.7, 0, Math.PI * 2);
        ctx.fill();
      }
      drawGlowEye(ctx, 3.3, -11, 2, '#FEF08A', 'rgba(163,230,53,0.45)');
      drawEyes(ctx, 3.6, -11, 1, false);
      fill('#365314');
      ctx.fillRect(1.1, -7.6, 4.4, 2.1);
      if (!flash) {
        ctx.fillStyle = '#BEF264';
        ctx.fillRect(3.8, -5.9, 1.3, 2.8);
      }
      return true;
    }

    case 'slime': {
      const squish = Math.sin(time * 7 + idSeed) * 1.8;
      const topC = team === 'free' ? '#67E8F9' : teamTint(team, '#67E8F9');
      const midC = team === 'free' ? '#06B6D4' : teamTint(team, '#06B6D4');
      const botC = team === 'free' ? '#0E7490' : teamAccent(team, '#0E7490');
      ctx.save();
      ctx.globalAlpha = 0.92;
      // Glowing translucent gelatin dome!
      ctx.beginPath();
      ctx.moveTo(-13.8 - squish * 0.45, 7.8);
      ctx.quadraticCurveTo(-15, -12 + squish, 0, -12.6 + squish);
      ctx.quadraticCurveTo(15, -12 + squish, 13.8 + squish * 0.45, 7.8);
      ctx.quadraticCurveTo(0, 11.2, -13.8 - squish * 0.45, 7.8);
      ctx.closePath();
      ctx.fillStyle = linGrad(ctx, -4, -12 + squish, 4, 10, topC, midC, botC, flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        radialGlow(ctx, 0, -1 + squish * 0.4, 9, 'rgba(207,250,254,0.68)', 'rgba(34,211,238,0.18)');
        // Shimmering floating micro-bubbles inside
        ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
        ctx.beginPath();
        ctx.arc(-6.4, 2.2, 2.2, 0, Math.PI * 2);
        ctx.arc(-3.2, -2.5, 1.3, 0, Math.PI * 2);
        ctx.arc(8.4, 3.8, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(-13.8 - squish * 0.45, 7.8);
      ctx.quadraticCurveTo(-15, -12 + squish, 0, -12.6 + squish);
      ctx.quadraticCurveTo(15, -12 + squish, 13.8 + squish * 0.45, 7.8);
      ctx.quadraticCurveTo(0, 11.2, -13.8 - squish * 0.45, 7.8);
      ctx.closePath();
      ctx.stroke();
      if (!flash) {
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.beginPath();
        ctx.ellipse(-5.5, -5.6 + squish * 0.55, 4, 2, -0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(244, 114, 182, 0.42)';
        ctx.beginPath();
        ctx.ellipse(-1.4, 2.5, 1.9, 1.15, 0, 0, Math.PI * 2);
        ctx.ellipse(8.5, 2.5, 1.9, 1.15, 0, 0, Math.PI * 2);
        ctx.fill();
        drawStar(ctx, -7.8, -11 + squish * 0.65, 3, '#CFFAFE');
      }
      drawEyes(ctx, 1, 0.2, 1.9);
      drawEyes(ctx, 6.4, 0.2, 1.9);
      return true;
    }

    case 'mage': {
      // Grounded wizard boots peeking beneath robe hem
      drawBoots(ctx, walkPhase, '#451A03', 6.8, 2.8, 3.8, 5, flash, '#2E1065');
      // Swirling mystic cloak & galaxy-shaded wizard robe
      drawCape(ctx, -4.5, -5.2, 14, 14.5, Math.sin(time * 7 + idSeed) * 2.6, teamAccent(team, '#6D28D9'), '#2E1065', flash);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-9.4, 9.6);
      ctx.lineTo(-5.4, -6.5);
      ctx.lineTo(5.4, -6.5);
      ctx.lineTo(9.4, 9.6);
      ctx.closePath();
      ctx.fillStyle = linGrad(ctx, -6, -6, 6, 10, teamTint(team, '#8B5CF6'), teamTint(team, '#6D28D9'), '#2E1065', flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        ctx.fillStyle = linGrad(ctx, -2, -6, 2, 10, '#FEF08A', '#F59E0B', undefined, false);
        ctx.fillRect(-1.7, -6.5, 3.4, 16.2);
        ctx.fillRect(-10.5, 6.8, 21, 2.6);
        ctx.fillStyle = 'rgba(254, 240, 138, 0.75)';
        ctx.beginPath();
        ctx.arc(-5, 1.5, 0.8, 0, Math.PI * 2);
        ctx.arc(4.8, 3, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-9.4, 9.6);
      ctx.lineTo(-5.4, -6.5);
      ctx.lineTo(5.4, -6.5);
      ctx.lineTo(9.4, 9.6);
      ctx.closePath();
      ctx.stroke();
      // Noble face & flowing silver beard
      drawCelCircle(ctx, 0, -10.4, 5.5, '#FED7AA', flash);
      ctx.fillStyle = linGrad(ctx, -2, -8, 4, 3, '#FFFFFF', '#CBD5E1', undefined, flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-2.8, -8);
      ctx.lineTo(4.4, -8);
      ctx.quadraticCurveTo(3.8, -0.5, 1.5, 2.5);
      ctx.quadraticCurveTo(-1.4, -0.5, -2.8, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Towering curved galaxy wizard hat
      ctx.fillStyle = linGrad(ctx, -7, -27, 7, -12, '#A855F7', teamAccent(team, '#6D28D9'), '#2E1065', flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -12.9, 10.6, 3.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-6.8, -13.1);
      ctx.quadraticCurveTo(-4.2, -25, -5, -28);
      ctx.quadraticCurveTo(2.4, -22, 6.6, -13.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        drawStar(ctx, -0.8, -18.5, 3.2, '#FDE047');
        ctx.fillStyle = '#FDE047';
        ctx.fillRect(-6, -14.4, 12, 2);
      }
      drawEyes(ctx, 2.5, -10.4, 1.3);
      // Articulated sleeve arm holding ornate rune staff
      drawArm(ctx, 4.4, -4.5, 8.2, -1.8, 10.6, -2.8, 3.4, teamTint(team, '#6D28D9'), '#FED7AA', flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(8.8, 9.8);
      ctx.lineTo(12, -13.5);
      ctx.stroke();
      ctx.strokeStyle = flash ? '#FFFFFF' : '#92400E';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      const floatY = Math.sin(time * 6 + idSeed) * 1.6;
      if (!flash) {
        radialGlow(ctx, 12.2, -16.8 + floatY, 10.5, 'rgba(254,240,138,0.88)', 'rgba(168,85,247,0.35)');
        const sp = time * 5 + idSeed;
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(12.2 + Math.cos(sp) * 7.2, -16.8 + floatY + Math.sin(sp) * 4.2, 1.5, 0, Math.PI * 2);
        ctx.arc(12.2 + Math.cos(sp + Math.PI) * 7.2, -16.8 + floatY + Math.sin(sp + Math.PI) * 4.2, 1.25, 0, Math.PI * 2);
        ctx.fill();
      }
      drawStar(ctx, 12.2, -16.8 + floatY, 5.6, '#FDE047', true);
      return true;
    }

    case 'giant': {
      // Heavy articulated ogre pillar legs & iron-bound boots
      drawBoots(ctx, walkPhase, '#451A03', 8.5, 5.2, 8.8, 11.4, flash, '#78350F');
      // Back muscular ogre arm with iron-leather bracer & clenched fist
      drawMuscleArm(
        ctx,
        -15.5,
        -13.2,
        -22.5,
        -1.5,
        -20.0,
        9.8 + Math.sin(walkPhase) * 2.8,
        9.6,
        9.8,
        '#B45309',
        '#78350F',
        '#D97706',
        flash,
        { isBack: true, bracerColor: '#451A03', fistScale: 1.08, fistAngle: 1.35 }
      );
      // Tapered muscular titan torso with wolf-pelt shoulders & heavy belt
      drawHeroTorso(ctx, 36, 26, -18, 9, teamTint(team, '#D97706'), teamAccent(team, '#92400E'), flash);
      if (!flash) {
        ctx.fillStyle = linGrad(ctx, -18, -19, 18, -9, '#78716C', '#44403C', '#292524', false);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(-19, -19.5, 38, 8.8, 5);
        ctx.fill();
        ctx.stroke();
        fill('#451A03');
        ctx.fillRect(-13.5, 2.2, 27, 5.6);
        drawCelRect(ctx, -4.8, 1.2, 9.6, 7.4, 1.8, '#F59E0B', false, 'rgba(146,64,14,0.32)', 'rgba(254,249,195,0.65)', 1.6);
      }
      // Front muscular arm + spiked war club shaft cleanly gripped inside fist!
      const clubSwing = Math.sin(walkPhase) * 0.18;
      const fistX = 21.6;
      const fistY = 0.8 + Math.sin(walkPhase) * 1.4;
      // Draw upper & lower club shaft behind the curled fingers
      ctx.save();
      ctx.translate(fistX, fistY);
      ctx.rotate(-0.36 + clubSwing);
      ctx.fillStyle = linGrad(ctx, -6, -32, 6, 8, '#92400E', '#78350F', '#451A03', flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      // Tapered wooden war club shape (heavy studded head at top, slim grip in hand!)
      ctx.beginPath();
      ctx.moveTo(-2.6, 8);
      ctx.lineTo(-3.2, -5);
      ctx.lineTo(-6.8, -28);
      ctx.quadraticCurveTo(0, -33, 6.8, -28);
      ctx.lineTo(3.2, -5);
      ctx.lineTo(2.6, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        // Forged iron club bands & spikes
        fill('#334155');
        ctx.fillRect(-5.4, -18, 10.8, 3.4);
        ctx.fillRect(-4.4, -9.5, 8.8, 2.8);
        fill('#E2E8F0');
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-6.2, -24);
        ctx.lineTo(-11.8, -26.2);
        ctx.lineTo(-5.8, -19.5);
        ctx.moveTo(6.2, -21);
        ctx.lineTo(11.8, -23.2);
        ctx.lineTo(5.8, -16.5);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      // Sculpted ogre arm + leather bracer + giant gripping fist wrapping right over the club shaft!
      drawMuscleArm(
        ctx,
        15.2,
        -12.8,
        22.8,
        -5.8,
        fistX,
        fistY,
        10.2,
        10.4,
        '#F59E0B',
        '#B45309',
        '#D97706',
        flash,
        { bracerColor: '#451A03', fistScale: 1.15, fistAngle: -0.36 + clubSwing }
      );
      // Fierce horned war-giant head with roaring tusks & shaggy beard
      drawCelCircle(ctx, 1, -23.5, 11.2, '#D97706', flash, 'rgba(120,53,15,0.34)', 'rgba(254,243,199,0.38)', 2.3);
      fill('#451A03');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(1, -20.2, 8.8, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      fill('#FEF3C7');
      ctx.beginPath();
      ctx.moveTo(-0.2, -18.5);
      ctx.lineTo(1, -22);
      ctx.lineTo(2.5, -18.5);
      ctx.moveTo(5.6, -18.5);
      ctx.lineTo(6.8, -22);
      ctx.lineTo(8.2, -18.5);
      ctx.fill();
      drawEyes(ctx, 5, -24.6, 2.3, true);
      drawEyes(ctx, -1.8, -24.6, 2.3, true);
      return true;
    }

    case 'dragon': {
      const wingFlap = Math.sin(time * 8.5 + idSeed) * 8.5;
      const tailSway = Math.sin(time * 5.2 + idSeed) * 3.2;
      const flamePulse = 0.88 + Math.sin(time * 22 + idSeed) * 0.2;

      const bodyMain = teamTint(team, '#DC2626');
      const bodyDark = teamAccent(team, '#7F1D1D');
      const bodyBright = teamTint(team, '#EF4444');
      const membraneWarm = team === 'blue' ? '#38BDF8' : team === 'red' ? '#FB7185' : '#F97316';
      const membraneTip = team === 'blue' ? '#0C4A6E' : team === 'red' ? '#881337' : '#7F1D1D';
      const bellyColor = team === 'blue' ? '#BAE6FD' : '#FDE047';
      const bellyShade = team === 'blue' ? '#0284C7' : '#D97706';

      // --- 1. FAR WING (articulated back layer) ---
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-2, -6);
      ctx.quadraticCurveTo(-14, -27 + wingFlap, -25, -24 + wingFlap * 1.15);
      ctx.quadraticCurveTo(-31, -18 + wingFlap * 0.9, -35, -7 + wingFlap * 0.75);
      ctx.quadraticCurveTo(-26, -9 + wingFlap * 0.55, -22, -2 + wingFlap * 0.4);
      ctx.quadraticCurveTo(-16, -6 + wingFlap * 0.25, -10, 2);
      ctx.closePath();
      if (flash) {
        ctx.fillStyle = '#FFFFFF';
      } else {
        const bgWing = ctx.createLinearGradient(-4, -24 + wingFlap, -28, 0);
        bgWing.addColorStop(0, membraneTip);
        bgWing.addColorStop(1, '#450A0A');
        ctx.fillStyle = bgWing;
      }
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.stroke();
      ctx.restore();

      // --- 2. SINUOUS MUSCULAR TAIL + FLAMING SPADE ---
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-9, 3);
      ctx.quadraticCurveTo(-22, 14 + tailSway * 0.4, -30, 5 + tailSway);
      ctx.quadraticCurveTo(-34, 1 + tailSway, -35, -3 + tailSway * 1.1);
      ctx.quadraticCurveTo(-28, 1 + tailSway * 0.85, -24, 5 + tailSway * 0.55);
      ctx.quadraticCurveTo(-18, 9, -8, -1);
      ctx.closePath();
      ctx.fillStyle = flash ? '#FFFFFF' : bodyMain;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.stroke();
      // Tail underbelly gold stripe
      if (!flash) {
        ctx.strokeStyle = bellyColor;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-10, 5.2);
        ctx.quadraticCurveTo(-21, 11.2 + tailSway * 0.4, -29, 5.2 + tailSway);
        ctx.stroke();
      }
      // Blazing animated tail flame spade
      const tx = -34.5;
      const ty = -2 + tailSway * 1.1;
      if (!flash) {
        const tfg = ctx.createRadialGradient(tx - 3, ty - 2, 1, tx - 3, ty - 2, 11 * flamePulse);
        tfg.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
        tfg.addColorStop(0.5, 'rgba(249, 115, 22, 0.35)');
        tfg.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = tfg;
        ctx.beginPath();
        ctx.arc(tx - 3, ty - 2, 11 * flamePulse, 0, Math.PI * 2);
        ctx.fill();
      }
      // Tail spade blade + inner fire tongue
      fill(bodyDark);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tx + 1, ty + 2);
      ctx.lineTo(tx - 6.5, ty + 1.5);
      ctx.lineTo(tx - 2.5, ty - 6.5);
      ctx.lineTo(tx + 3, ty - 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        fill(team === 'blue' ? '#38BDF8' : '#F97316');
        ctx.beginPath();
        ctx.moveTo(tx - 1, ty);
        ctx.quadraticCurveTo(tx - 9 * flamePulse, ty - 6 * flamePulse, tx - 2, ty - 11.5 * flamePulse);
        ctx.quadraticCurveTo(tx + 3, ty - 6.5, tx + 2, ty - 1);
        ctx.closePath();
        ctx.fill();
        fill('#FEF08A');
        ctx.beginPath();
        ctx.moveTo(tx - 0.5, ty - 1);
        ctx.quadraticCurveTo(tx - 4.5, ty - 5, tx - 1, ty - 8 * flamePulse);
        ctx.quadraticCurveTo(tx + 1.8, ty - 4.8, tx + 1, ty - 1);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // --- 3. BACK LEGS & CLAWED TALONS ---
      // Rear hind leg
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-7, 7);
      ctx.quadraticCurveTo(-13, 14, -9, 19);
      ctx.lineTo(-4, 18.5);
      ctx.quadraticCurveTo(-6, 13, -1, 8.5);
      ctx.closePath();
      ctx.fillStyle = flash ? '#FFFFFF' : bodyDark;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      fill('#FEF3C7');
      ctx.beginPath();
      ctx.moveTo(-5.5, 18.8);
      ctx.lineTo(-2.2, 20.4);
      ctx.lineTo(-4.8, 17.2);
      ctx.moveTo(-8, 19.2);
      ctx.lineTo(-5.8, 21.8);
      ctx.lineTo(-6.8, 18.4);
      ctx.fill();
      ctx.restore();

      // --- 4. DORSAL CREST SPIKES (along back & neck) ---
      fill(bellyColor);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      const spines: [number, number, number][] = [
        [-18, 5 + tailSway * 0.35, -0.6],
        [-11, -3, -0.35],
        [-5, -7.5, -0.2],
        [1, -9.5, -0.05],
        [6.5, -11.8, 0.2],
        [11.5, -15.2, 0.35],
      ];
      for (const [sx, sy, rot] of spines) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.moveTo(-2.8, 2.5);
        ctx.lineTo(-1, -5.8);
        ctx.lineTo(2.8, 2.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // --- 5. MUSCULAR TORSO & GRACEFUL S-CURVED NECK ---
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-14, 2);
      ctx.quadraticCurveTo(-13, -9, -1, -9.5);
      // Curve smoothly up back of neck
      ctx.quadraticCurveTo(6, -10.5, 10, -16.5);
      ctx.lineTo(18, -11);
      // Throat curving smoothly into proud chest
      ctx.quadraticCurveTo(13, -4, 15.5, 2.5);
      ctx.quadraticCurveTo(14.5, 13.5, 1, 13.5);
      ctx.quadraticCurveTo(-12.5, 13, -14, 2);
      ctx.closePath();
      if (flash) {
        ctx.fillStyle = '#FFFFFF';
      } else {
        const tg = ctx.createLinearGradient(-10, -12, 10, 14);
        tg.addColorStop(0, bodyBright);
        tg.addColorStop(0.55, bodyMain);
        tg.addColorStop(1, bodyDark);
        ctx.fillStyle = tg;
      }
      ctx.fill();
      if (!flash) {
        ctx.clip();
        // Subtle dragon flank scales
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
        ctx.lineWidth = 1.2;
        for (const [scx, scy] of [
          [-7, 0],
          [-2, -2],
          [-4, 4],
          [1, 1],
          [6, -2],
        ]) {
          ctx.beginPath();
          ctx.arc(scx, scy, 3.6, 0.3, Math.PI - 0.3);
          ctx.stroke();
        }
        // Soft glossy highlight along upper torso
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath();
        ctx.ellipse(-1, -5.2, 9.5, 3, -0.15, 0, Math.PI * 2);
        ctx.fill();
        // Armored golden belly scutes curving up neck & chest
        ctx.fillStyle = bellyColor;
        ctx.beginPath();
        ctx.moveTo(-10, 14);
        ctx.quadraticCurveTo(2, 15, 14.5, 8);
        ctx.quadraticCurveTo(17, 1, 13.5, -5.5);
        ctx.quadraticCurveTo(12, -10, 16, -13);
        ctx.lineTo(19, -9);
        ctx.quadraticCurveTo(12, 1, 12, 5.5);
        ctx.quadraticCurveTo(4, 10.5, -10, 10);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = bellyShade;
        ctx.lineWidth = 1.3;
        for (const [x1, y1, x2, y2] of [
          [-4, 9.5, -3, 14],
          [2, 9.5, 3, 14],
          [7.5, 7.5, 10, 12],
          [11.5, 4, 16, 6.5],
          [12.5, -0.5, 16.5, 0.5],
          [12.5, -4.5, 16, -4],
        ]) {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(-14, 2);
      ctx.quadraticCurveTo(-13, -9, -1, -9.5);
      ctx.quadraticCurveTo(6, -10.5, 10, -16.5);
      ctx.lineTo(18, -11);
      ctx.quadraticCurveTo(13, -4, 15.5, 2.5);
      ctx.quadraticCurveTo(14.5, 13.5, 1, 13.5);
      ctx.quadraticCurveTo(-12.5, 13, -14, 2);
      ctx.closePath();
      ctx.stroke();

      // --- 6. FOREGROUND CLAWED ARM ---
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(6, 7);
      ctx.quadraticCurveTo(13, 12, 12.5, 17.5);
      ctx.lineTo(16.5, 17);
      ctx.quadraticCurveTo(17, 10.5, 11.5, 5.5);
      ctx.closePath();
      ctx.fillStyle = flash ? '#FFFFFF' : bodyMain;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      fill('#FEF3C7');
      ctx.beginPath();
      ctx.moveTo(13, 17.4);
      ctx.lineTo(16.5, 19.6);
      ctx.lineTo(14.4, 16.6);
      ctx.moveTo(15.5, 17.1);
      ctx.lineTo(19.2, 18.2);
      ctx.lineTo(16.4, 15.7);
      ctx.fill();
      ctx.restore();

      // --- 7. REGAL SCULPTED DRAGON HEAD ---
      // Swept-back royal branching ivory horns (drawn behind head crest)
      fill('#FEF3C7');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      // Back secondary horn
      ctx.beginPath();
      ctx.moveTo(12, -18.5);
      ctx.quadraticCurveTo(5, -26, 2.5, -28);
      ctx.quadraticCurveTo(8, -22, 14.5, -17.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Main grand curved royal horn
      ctx.beginPath();
      ctx.moveTo(14, -19.5);
      ctx.quadraticCurveTo(9, -29.5, 0.5, -32.5);
      ctx.quadraticCurveTo(6.5, -24.5, 11, -16.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(10, -21);
        ctx.lineTo(12.2, -22.2);
        ctx.moveTo(7.5, -24.5);
        ctx.lineTo(10, -25.4);
        ctx.stroke();
      }
      // Cheek ear-frill crest
      fill(bellyColor);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(12, -13);
      ctx.lineTo(5.5, -15.5);
      ctx.lineTo(10.5, -11);
      ctx.lineTo(6.5, -9.5);
      ctx.lineTo(12.5, -9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Hinged lower jaw with fiery open throat glow
      fill(bodyDark);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(14, -10.5);
      ctx.lineTo(27.5, -6.5);
      ctx.quadraticCurveTo(25.5, -4, 15.5, -6.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        // Fiery glow inside open maw
        ctx.fillStyle = team === 'blue' ? '#38BDF8' : '#F97316';
        ctx.beginPath();
        ctx.moveTo(17, -10.5);
        ctx.lineTo(26, -7.2);
        ctx.lineTo(18, -8);
        ctx.closePath();
        ctx.fill();
        // Lower fangs
        fill('#FFFFFF');
        ctx.beginPath();
        ctx.moveTo(21, -7.4);
        ctx.lineTo(22.2, -9.8);
        ctx.lineTo(23.5, -7);
        ctx.moveTo(24.5, -6.8);
        ctx.lineTo(25.6, -9);
        ctx.lineTo(26.5, -6.5);
        ctx.fill();
      }

      // Sculpted upper skull, heavy brow ridge & angular snout
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(9.5, -14.5);
      ctx.quadraticCurveTo(11, -21, 18.5, -19.5);
      ctx.lineTo(24.5, -16);
      ctx.quadraticCurveTo(30.5, -15, 31.2, -10.2);
      ctx.quadraticCurveTo(28.5, -8.5, 22, -9.5);
      ctx.quadraticCurveTo(16, -9.5, 11.5, -10.5);
      ctx.closePath();
      if (flash) {
        ctx.fillStyle = '#FFFFFF';
      } else {
        const hg = ctx.createLinearGradient(12, -20, 28, -9);
        hg.addColorStop(0, bodyBright);
        hg.addColorStop(1, bodyMain);
        ctx.fillStyle = hg;
      }
      ctx.fill();
      if (!flash) {
        ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.ellipse(20, -17.5, 6.5, 2.2, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(9.5, -14.5);
      ctx.quadraticCurveTo(11, -21, 18.5, -19.5);
      ctx.lineTo(24.5, -16);
      ctx.quadraticCurveTo(30.5, -15, 31.2, -10.2);
      ctx.quadraticCurveTo(28.5, -8.5, 22, -9.5);
      ctx.quadraticCurveTo(16, -9.5, 11.5, -10.5);
      ctx.closePath();
      ctx.stroke();

      // Upper razor fangs
      fill('#FFFFFF');
      ctx.beginPath();
      ctx.moveTo(23.5, -9.5);
      ctx.lineTo(24.8, -6.4);
      ctx.lineTo(26, -9.4);
      ctx.moveTo(27.5, -9.5);
      ctx.lineTo(28.8, -6.2);
      ctx.lineTo(29.8, -9.6);
      ctx.fill();

      // Blazing ember nostril + tiny drifting smoke/spark wisp
      if (!flash) {
        const eg = ctx.createRadialGradient(27.6, -12.4, 0.5, 27.6, -12.4, 5.5);
        eg.addColorStop(0, team === 'blue' ? 'rgba(186, 230, 253, 0.9)' : 'rgba(254, 240, 138, 0.9)');
        eg.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(27.6, -12.4, 5.5, 0, Math.PI * 2);
        ctx.fill();
        // Tiny rising ember spark from snout
        const puffT = (time * 1.4 + idSeed) % 1;
        ctx.fillStyle = team === 'blue' ? `rgba(125,211,252,${1 - puffT})` : `rgba(253,224,71,${1 - puffT})`;
        ctx.beginPath();
        ctx.arc(30 + puffT * 8, -13.5 - puffT * 7, 1.8 * (1 - puffT * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = team === 'blue' ? '#E0F2FE' : '#FDE047';
      ctx.beginPath();
      ctx.arc(27.6, -12.4, 1.6, 0, Math.PI * 2);
      ctx.fill();

      // Fierce brow plate + blazing golden slit eye
      drawGlowEye(ctx, 18.8, -14.2, 2.35, team === 'blue' ? '#7DD3FC' : '#FDE047', 'rgba(249,115,22,0.5)');
      if (!flash) {
        ctx.fillStyle = INK;
        ctx.fillRect(18.5, -15.8, 0.85, 3.2);
        // Sculpted brow ridge shading eye
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(14.5, -16.8);
        ctx.quadraticCurveTo(18.8, -15.4, 22.8, -16);
        ctx.stroke();
      }

      // --- 8. FOREGROUND HERO WING (backlit fiery gradient membrane!) ---
      const wx = -2;
      const wy = -3;
      const wJointX = -13;
      const wJointY = -27 - wingFlap * 0.82;
      const wTipX = -32;
      const wTipY = -23 - wingFlap * 1.05;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(-7, -18 - wingFlap * 0.45, wJointX, wJointY);
      ctx.quadraticCurveTo(-24, -31 - wingFlap * 1.05, wTipX, wTipY);
      ctx.quadraticCurveTo(-26, -12 - wingFlap * 0.65, -34, -4 - wingFlap * 0.48);
      ctx.quadraticCurveTo(-24, -5 - wingFlap * 0.35, -21, 5 - wingFlap * 0.25);
      ctx.quadraticCurveTo(-15, -1 - wingFlap * 0.15, -11, 7 - wingFlap * 0.08);
      ctx.quadraticCurveTo(-6, 1, wx, wy);
      ctx.closePath();
      if (flash) {
        ctx.fillStyle = '#FFFFFF';
      } else {
        const wg = ctx.createLinearGradient(wx, wy, wTipX, wTipY);
        wg.addColorStop(0, membraneTip);
        wg.addColorStop(0.55, bodyMain);
        wg.addColorStop(1, membraneWarm);
        ctx.fillStyle = wg;
      }
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      ctx.stroke();

      if (!flash) {
        // Glowing golden-orange membrane finger ribs
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(wJointX, wJointY);
        ctx.quadraticCurveTo(-22, -16 - wingFlap * 0.6, -34, -4 - wingFlap * 0.48);
        ctx.moveTo(wJointX, wJointY);
        ctx.quadraticCurveTo(-17, -10 - wingFlap * 0.38, -21, 5 - wingFlap * 0.25);
        ctx.moveTo(wJointX, wJointY);
        ctx.quadraticCurveTo(-11, -8 - wingFlap * 0.2, -11, 7 - wingFlap * 0.08);
        ctx.stroke();

        // Heavy armored leading wing-arm bone
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(-7, -18 - wingFlap * 0.45, wJointX, wJointY);
        ctx.lineTo(wTipX + 2, wTipY + 1);
        ctx.stroke();
        ctx.strokeStyle = bodyBright;
        ctx.lineWidth = 2.1;
        ctx.stroke();

        // Sharp golden wing thumb talon at wrist bend
        fill('#FEF3C7');
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(wJointX - 1.5, wJointY);
        ctx.lineTo(wJointX + 4.5, wJointY - 5.5);
        ctx.lineTo(wJointX + 2, wJointY + 1.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      return true;
    }

    case 'necromancer': {
      // Grounded dark boots peeking under tattered robe hem
      drawBoots(ctx, walkPhase, '#0F172A', 7.4, 2.8, 3.8, 4.8, flash, '#1E1B4B');
      // Swirling dark spectral cloak
      drawCape(ctx, -4.5, -6.4, 15, 16, Math.sin(time * 5 + idSeed) * 3, teamAccent(team, '#312E81'), '#0F172A', flash);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-10, 10.6);
      ctx.lineTo(-6.2, -8);
      ctx.lineTo(6.2, -8);
      ctx.lineTo(10, 10.6);
      ctx.lineTo(4, 7.6);
      ctx.lineTo(0, 11.4);
      ctx.lineTo(-4, 7.6);
      ctx.closePath();
      ctx.fillStyle = linGrad(ctx, 0, -8, 0, 11, teamTint(team, '#4338CA'), teamTint(team, '#1E1B4B'), '#020617', flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        ctx.fillStyle = '#34D399';
        ctx.fillRect(-1.4, -7.8, 2.8, 19);
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, 10.6);
      ctx.lineTo(-6.2, -8);
      ctx.lineTo(6.2, -8);
      ctx.lineTo(10, 10.6);
      ctx.lineTo(4, 7.6);
      ctx.lineTo(0, 11.4);
      ctx.lineTo(-4, 7.6);
      ctx.closePath();
      ctx.stroke();
      // Horned dark cowl with gleaming ivory bone crown horns
      drawCelCircle(ctx, 0, -11.4, 7.1, '#0F172A', flash, 'rgba(0,0,0,0.45)', 'rgba(148,163,184,0.26)', 2);
      ctx.fillStyle = linGrad(ctx, -10, -23, 10, -13, '#FFFFFF', '#E2E8F0', '#94A3B8', flash);
      ctx.beginPath();
      ctx.moveTo(-5.8, -14.2);
      ctx.quadraticCurveTo(-9, -19, -10.4, -23);
      ctx.lineTo(-2, -17.4);
      ctx.moveTo(5.8, -14.2);
      ctx.quadraticCurveTo(9, -19, 10.4, -23);
      ctx.lineTo(2, -17.4);
      ctx.fill();
      ctx.stroke();
      drawGlowEye(ctx, 1.4, -11.4, 1.65, '#34D399', 'rgba(52,211,153,0.62)');
      drawGlowEye(ctx, 5, -11.4, 1.65, '#34D399', 'rgba(52,211,153,0.62)');
      // Articulated bone arm holding gnarled soul staff
      drawArm(ctx, 4.6, -5.2, 8, -2, 10.2, -3, 3.2, '#312E81', '#E2E8F0', flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(8.8, 10.6);
      ctx.lineTo(11.4, -13.5);
      ctx.stroke();
      ctx.strokeStyle = flash ? '#FFFFFF' : '#78716C';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      if (!flash) {
        radialGlow(ctx, 11.4, -16.4, 11, 'rgba(167,243,208,0.8)', 'rgba(16,185,129,0.32)');
        const nw = time * 4.5 + idSeed;
        ctx.fillStyle = '#A7F3D0';
        ctx.beginPath();
        ctx.arc(11.4 + Math.cos(nw) * 7.6, -16.4 + Math.sin(nw) * 4.6, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      drawCelCircle(ctx, 11.4, -16.4, 4.4, '#34D399', flash, 'rgba(6,95,70,0.35)', 'rgba(255,255,255,0.75)', 1.6);
      return true;
    }

    case 'skeleton': {
      const s1 = Math.sin(walkPhase);
      const s2 = -s1;
      // Tattered hero capelet
      drawCape(ctx, -3.5, -6, 10, 11, Math.sin(time * 8 + idSeed) * 2.2, teamTint(team, '#475569'), '#0F172A', flash);
      // Real two-segment articulated femur/tibia bone legs!
      drawBeastLeg(ctx, -2.6, 3.2, -2.2 + s2 * 2, 8.2, -3.4 + s2 * 4.5, 13.2, 2.7, '#E7E5E4', '#FAF9F6', flash, true);
      drawBeastLeg(ctx, 2.4, 3.2, 3.6 + s1 * 2, 8.2, 2.6 + s1 * 4.5, 13.4, 2.8, '#FAF9F6', '#FAF9F6', flash, false);
      // Pelvis bone
      drawCelRect(ctx, -4.6, 1.4, 9.2, 3.2, 1.4, '#F5F5F4', flash, 'rgba(120,113,108,0.22)', 'rgba(255,255,255,0.65)', 1.5);
      // Tapered spine & ribcage torso
      drawHeroTorso(ctx, 11.4, 7.6, -7.2, 1.8, '#FAF9F6', '#D6D3D1', flash);
      if (!flash) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(-4, -3.8);
        ctx.lineTo(4, -3.8);
        ctx.moveTo(-3.4, -1);
        ctx.lineTo(3.4, -1);
        ctx.moveTo(0, -6.5);
        ctx.lineTo(0, 1.2);
        ctx.stroke();
      }
      // Expressive skull + glowing cursed eye sockets
      drawCelCircle(ctx, 0, -11.4, 6, '#FAF9F6', flash, 'rgba(120,113,108,0.25)', 'rgba(255,255,255,0.75)', 1.9);
      fill('#FAF9F6');
      ctx.fillRect(-3.2, -7.6, 6.4, 2.5);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(0.8, -11.4, 1.7, 0, Math.PI * 2);
      ctx.arc(4.2, -11.4, 1.7, 0, Math.PI * 2);
      ctx.fill();
      if (!flash) {
        drawGlowEye(ctx, 0.8, -11.4, 0.9, '#38BDF8', 'rgba(56,189,248,0.38)');
        drawGlowEye(ctx, 4.2, -11.4, 0.9, '#38BDF8', 'rgba(56,189,248,0.38)');
      }
      if (team !== 'free') {
        fill(teamTint(team, '#EF4444'));
        ctx.fillRect(-5.2, -7.2, 10.4, 2.4);
      }
      // Articulated bone arms wielding buckler shield & curved scimitar
      drawArm(ctx, -4.6, -5.8, -7.5, -3.2, -7.8, -1.2, 2.4, '#E7E5E4', '#FAF9F6', flash);
      drawCelCircle(ctx, -8.2, -1, 4.4, '#78350F', flash, 'rgba(0,0,0,0.34)', 'rgba(255,255,255,0.25)', 1.6);
      if (!flash) {
        drawCelCircle(ctx, -8.2, -1, 1.6, '#CBD5E1', false, 'rgba(51,65,85,0.3)', 'rgba(255,255,255,0.8)', 1);
      }
      drawArm(ctx, 4.2, -5.6, 7.6, -2.6, 6.2, -0.6, 2.4, '#FAF9F6', '#FAF9F6', flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(5.6, -0.6);
      ctx.quadraticCurveTo(12.2, -3.4, 15.6, -10.6);
      ctx.stroke();
      ctx.strokeStyle = flash ? '#FFFFFF' : '#E2E8F0';
      ctx.lineWidth = 2.3;
      ctx.stroke();
      return true;
    }

    default:
      return false;
  }
}
