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
  teamLight,
  teamTint,
} from './helpers';

export function drawArmyUnit(s: SpriteCtx, kind: string): boolean {
  const { ctx, team, time, walkPhase, idSeed, flash, special, fill } = s;

  switch (kind) {
    case 'civilian': {
      const armWave = special ? Math.sin(time * 24 + idSeed) * 6.5 : Math.sin(walkPhase) * 3.8;
      const shirts = ['#3B82F6', '#EC4899', '#10B981', '#F59E0B', '#8B5CF6'];
      const hairColors = ['#44403C', '#78350F', '#1E293B', '#A16207'];
      const shirt = teamTint(team, shirts[idSeed % shirts.length]);
      const shirtDark = teamAccent(team, '#1E293B');
      const hair = hairColors[idSeed % hairColors.length];
      const bagWave = Math.sin(walkPhase * 2) * 0.6;

      // Back articulated arm
      drawArm(
        ctx,
        -4.4,
        -5.4,
        -7.8,
        special ? -9.5 + armWave * 0.5 : -1.2 + armWave * 0.4,
        -10.2,
        special ? -15 + armWave : 2.8 + armWave,
        3.1,
        shirtDark,
        '#FED7AA',
        flash
      );
      // Real two-segment legs (jeans + sneakers)
      drawBoots(ctx, walkPhase, '#F8FAFC', 4.3, 4.6, 4.1, 7.2, flash, '#1D4ED8');
      // Backpack
      drawCelRect(ctx, -9.8, -6.4 + bagWave, 5.2, 8.8, 2.2, '#D97706', flash, 'rgba(120,53,15,0.34)', 'rgba(254,243,199,0.35)', 1.5);
      if (!flash) {
        fill('#92400E');
        ctx.fillRect(-9.4, -2.5 + bagWave, 4.2, 1.3);
        fill('#FDE047');
        ctx.fillRect(-7.8, -2.7 + bagWave, 1.4, 1.7);
      }
      // Fluttering scarf tail
      if (!flash) {
        drawCape(ctx, -2, -7.2, 9.2, 6, Math.sin(time * 9 + idSeed) * 2.2, teamAccent(team, '#F8FAFC'), '#CBD5E1', false);
      }
      // Tapered casual shirt torso + belt
      drawHeroTorso(ctx, 12.2, 9.8, -7.2, 3.6, shirt, shirtDark, flash);
      if (!flash) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(-2.6, -7.1);
        ctx.lineTo(2.6, -7.1);
        ctx.lineTo(0.6, -3.8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(-4.9, 1.8, 9.8, 2.1);
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(-1.1, 1.6, 2.2, 2.5);
      }
      // Front articulated arm + hand
      drawArm(
        ctx,
        4.4,
        -5.4,
        7.6,
        special ? -9.2 - armWave * 0.5 : -0.8 - armWave * 0.4,
        10.2,
        special ? -14.8 - armWave : 3 - armWave,
        3.2,
        shirt,
        '#FED7AA',
        flash
      );
      // Expressive head + voluminous styled hair
      drawCelCircle(ctx, 0, -11.6, 6, '#FED7AA', flash, 'rgba(194,65,12,0.16)', 'rgba(255,255,255,0.52)', 1.9);
      ctx.fillStyle = linGrad(ctx, -6, -18, 6, -11, hair, '#1E293B', undefined, flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.arc(0, -13.1, 6.4, Math.PI * 0.96, Math.PI * 0.05);
      ctx.quadraticCurveTo(4.8, -14.5, 2.2, -13.5);
      ctx.quadraticCurveTo(0.2, -15.6, -2, -13.8);
      ctx.quadraticCurveTo(-4.8, -14.6, -6.3, -12.3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.ellipse(-2.2, -16.2, 2.6, 1, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(244, 114, 182, 0.48)';
        ctx.beginPath();
        ctx.ellipse(3.5, -9.2, 1.5, 0.9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      drawEyes(ctx, 2.4, -11, 1.35);
      if (special) {
        fill('#991B1B');
        ctx.beginPath();
        ctx.ellipse(2.6, -7.4, 1.8, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
        fill('#38BDF8');
        ctx.beginPath();
        ctx.ellipse(-5, -16, 1.4, 2.5, 0.35, 0, Math.PI * 2);
        ctx.fill();
        if (!flash) {
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(6.5, -19);
          ctx.lineTo(9, -22.5);
          ctx.moveTo(8, -16);
          ctx.lineTo(11.5, -18);
          ctx.stroke();
        }
      } else {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(2.2, -8.8, 1.7, 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
      return true;
    }

    case 'soldier': {
      // Real two-segment legs (olive tactical pants + dark combat boots)
      drawBoots(ctx, walkPhase, '#1E293B', 4.3, 4.3, 4.4, 7.2, flash, teamAccent(team, '#3F6212'));
      // Tactical backpack with rolled bedroll
      drawCelRect(ctx, -9.8, -6.8, 5.2, 9.4, 2, teamAccent(team, '#365314'), flash, 'rgba(0,0,0,0.32)', 'rgba(255,255,255,0.2)', 1.6);
      drawCelRect(ctx, -10.2, -9.2, 5.6, 2.8, 1.3, '#78350F', flash, 'rgba(0,0,0,0.25)', 'rgba(255,255,255,0.22)', 1.3);
      // Tapered armored flak vest
      drawHeroTorso(ctx, 13.8, 10.6, -7.4, 3.6, teamLight(team, '#65A30D'), teamAccent(team, '#365314'), flash);
      drawCelCircle(ctx, -5.8, -5.4, 2.9, teamAccent(team, '#365314'), flash, 'rgba(0,0,0,0.28)', 'rgba(255,255,255,0.3)', 1.4);
      if (!flash) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(-5.3, 0.4, 10.6, 2.6);
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(-3.8, 0.3, 2.1, 2.8);
        ctx.fillRect(-0.5, 0.3, 2.1, 2.8);
        ctx.fillRect(2.7, 0.3, 2, 2.8);
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(-2.4, -4.4, 2.6, 1.7);
      }
      // Head + combat helmet
      drawCelCircle(ctx, 0.2, -11.4, 5.8, '#FDE68A', flash);
      ctx.fillStyle = linGrad(ctx, -6, -19, 6, -11, teamLight(team, '#65A30D'), teamAccent(team, '#365314'), '#1A2E05', flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.ellipse(0, -13.3, 8, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -13.1, 6.5, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        ctx.fillStyle = 'rgba(255,255,255,0.38)';
        ctx.beginPath();
        ctx.ellipse(-2.5, -16.4, 2.7, 1.1, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(-6.4, -14.2, 12.8, 1.4);
      }
      drawEyes(ctx, 2.6, -10.2, 1.35, true);
      // Articulated rear arm bracing rifle stock + front arm gripping barrel
      drawArm(ctx, -3.5, -5.2, 1.5, -1.8, 6.2, -1.8, 3.2, teamTint(team, '#4F6D52'), '#FDE68A', flash);
      // Wooden-stock assault rifle
      drawCelRect(ctx, -2.6, -3.8, 6.8, 3.7, 1.1, '#78350F', flash, 'rgba(0,0,0,0.28)', 'rgba(255,255,255,0.28)', 1.5);
      drawCelRect(ctx, 2.4, -4.4, 15.2, 3.3, 1.1, '#334155', flash, 'rgba(0,0,0,0.32)', 'rgba(255,255,255,0.38)', 1.5);
      if (!flash) {
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.moveTo(6.2, -1.2);
        ctx.lineTo(7.4, 3);
        ctx.lineTo(9.8, 2.8);
        ctx.lineTo(8.8, -1.2);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(14.8, -6, 1.6, 2);
        ctx.fillRect(16.6, -4.7, 2.6, 4);
      }
      drawArm(ctx, 4.2, -5.2, 7.6, -2.2, 11.4, -2.6, 3.1, teamLight(team, '#65A30D'), '#FDE68A', flash);
      return true;
    }

    case 'sniper': {
      const cloakWave = Math.sin(time * 7 + idSeed) * 2.4;
      // Real two-segment stealth legs
      drawBoots(ctx, walkPhase, '#0F172A', 4.3, 3.4, 4.1, 7.2, flash, '#334155');
      // Flowing dual-layered ghillie / shadow cloak
      drawCape(ctx, -4.2, -6, 13.5, 14.5, cloakWave, teamTint(team, '#334155'), '#0F172A', flash);
      // Tapered armored stealth coat
      drawHeroTorso(ctx, 13, 10, -7.2, 3.6, teamLight(team, '#475569'), '#1E293B', flash);
      if (!flash) {
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-4.8, -6.2);
        ctx.lineTo(4.6, 2.2);
        ctx.stroke();
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(-3.4, -4.2, 2.4, 3);
        ctx.fillRect(0.2, -1.2, 2.4, 3);
      }
      // Sculpted hooded skull head + glowing optical monocle
      drawCelCircle(ctx, 0, -11.6, 6.2, '#0F172A', flash, 'rgba(0,0,0,0.42)', 'rgba(148,163,184,0.28)', 1.9);
      ctx.fillStyle = linGrad(ctx, -7, -19, 6, -11, teamLight(team, '#64748B'), teamAccent(team, '#1E293B'), undefined, flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-7.6, -10.5);
      ctx.quadraticCurveTo(-3.8, -21, 6.6, -13);
      ctx.quadraticCurveTo(2.4, -14.8, -7.6, -10.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      const laserColor = team === 'blue' ? '#38BDF8' : '#EF4444';
      drawGlowEye(ctx, 3.2, -11.4, 2.2, laserColor, team === 'blue' ? 'rgba(56,189,248,0.48)' : 'rgba(239,68,68,0.48)');
      // Extra-long precision anti-materiel rifle with bipod & suppressor
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(12, -1.2);
      ctx.lineTo(14.5, 4.8);
      ctx.moveTo(12, -1.2);
      ctx.lineTo(9.8, 4.8);
      ctx.stroke();
      drawCelRect(ctx, -3.5, -4, 26, 3.2, 1.2, '#0F172A', flash, 'rgba(0,0,0,0.28)', 'rgba(255,255,255,0.34)', 1.5);
      drawCelRect(ctx, 20.5, -4.9, 5.8, 4.9, 1.4, '#475569', flash, 'rgba(0,0,0,0.25)', 'rgba(255,255,255,0.38)', 1.4);
      drawCelRect(ctx, 3.2, -7.8, 8.8, 3.1, 1.3, '#334155', flash, 'rgba(0,0,0,0.24)', 'rgba(255,255,255,0.45)', 1.35);
      drawArm(ctx, 3.8, -5.2, 7.2, -1.6, 10.6, -2.5, 3, '#334155', '#0F172A', flash);
      if (!flash) {
        ctx.strokeStyle = team === 'blue' ? 'rgba(56, 189, 248, 0.4)' : 'rgba(239, 68, 68, 0.4)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([5, 3]);
        ctx.beginPath();
        ctx.moveTo(26.5, -2.5);
        ctx.lineTo(44, -2.5);
        ctx.stroke();
        ctx.setLineDash([]);
        drawGlowEye(ctx, 11.8, -6.3, 1.3, laserColor, team === 'blue' ? 'rgba(56,189,248,0.45)' : 'rgba(239,68,68,0.45)');
      }
      return true;
    }

    case 'grenadier': {
      // Heavy sturdy articulated legs
      drawBoots(ctx, walkPhase, '#292524', 4.3, 3.8, 4.8, 7.2, flash, '#44403C');
      // Heavy tapered flak vest + shoulder pauldrons
      drawCelCircle(ctx, -7, -5.5, 4, teamAccent(team, '#3F6212'), flash, 'rgba(0,0,0,0.32)', 'rgba(255,255,255,0.28)', 1.7);
      drawHeroTorso(ctx, 16.5, 12.6, -7.8, 3.8, teamLight(team, '#84A94B'), teamAccent(team, '#3F6212'), flash);
      if (!flash) {
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-6, -6.6);
        ctx.lineTo(5.4, 2.8);
        ctx.stroke();
        for (const [gx, gy] of [[-3.5, -4.4], [-0.4, -1.8], [2.6, 0.8]]) {
          drawCelCircle(ctx, gx, gy, 2.1, '#3F6212', false, 'rgba(0,0,0,0.32)', 'rgba(255,255,255,0.35)', 1);
          fill('#F59E0B');
          ctx.fillRect(gx - 0.8, gy - 2.5, 1.6, 1.2);
        }
      }
      // Head + blast dome helmet + glowing cyan goggles
      drawCelCircle(ctx, 0, -11.8, 6.2, '#FED7AA', flash);
      ctx.fillStyle = linGrad(ctx, -7, -19, 6, -11, '#65A30D', '#3F6212', '#1A2E05', flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -13.4, 7, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawCelRect(ctx, -6, -16.1, 12, 2.6, 1.1, teamAccent(team, '#EA580C'), flash, 'rgba(0,0,0,0.18)', 'rgba(255,255,255,0.38)', 1.25);
      drawCelCircle(ctx, 3.2, -12.8, 2, '#38BDF8', flash, 'rgba(2,132,199,0.28)', 'rgba(255,255,255,0.85)', 1.25);
      drawEyes(ctx, 2.8, -10.2, 1.35, true);
      // Articulated arm holding oversized pineapple grenade
      drawArm(ctx, 5.4, -5.2, 8.8, -1.8, 11, -3.5, 3.7, teamTint(team, '#6B7244'), '#FED7AA', flash);
      drawCelCircle(ctx, 11.8, -4.6, 4.6, '#334155', flash, 'rgba(0,0,0,0.38)', 'rgba(255,255,255,0.34)', 1.8);
      if (!flash) {
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(8.4, -4.6);
        ctx.lineTo(15.2, -4.6);
        ctx.moveTo(11.8, -8);
        ctx.lineTo(11.8, -1.2);
        ctx.stroke();
      }
      drawCelRect(ctx, 10.2, -10.5, 3.2, 2.5, 0.8, '#F59E0B', flash, 'rgba(180,83,9,0.3)', 'rgba(255,255,255,0.5)', 1.1);
      if (!flash) {
        const sp = 0.85 + Math.sin(time * 26 + idSeed) * 0.25;
        radialGlow(ctx, 13, -11.8, 6.2 * sp, 'rgba(254,240,138,0.85)', 'rgba(249,115,22,0.35)');
        drawStar(ctx, 13, -11.8, 3.4 * sp, '#FDE047');
      }
      return true;
    }

    case 'archer': {
      const capeWave = Math.sin(time * 9 + idSeed) * 2.5;
      // Real agile ranger legs (olive leggings + leather boots)
      drawBoots(ctx, walkPhase, '#78350F', 4.3, 4.4, 3.9, 7.2, flash, '#4D7C0F');
      // Leather quiver filled with glowing violet-feathered arrows
      ctx.save();
      ctx.translate(-6, -4.2);
      ctx.rotate(-0.35);
      drawCelRect(ctx, -2.5, -6.2, 5, 10.8, 1.8, '#78350F', flash, 'rgba(0,0,0,0.28)', 'rgba(255,255,255,0.25)', 1.45);
      fill('#C084FC');
      ctx.beginPath();
      ctx.moveTo(-2.4, -6.2);
      ctx.lineTo(-1, -10.6);
      ctx.lineTo(0.8, -6.2);
      ctx.moveTo(0, -6.2);
      ctx.lineTo(2, -10.2);
      ctx.lineTo(2.7, -6.2);
      ctx.fill();
      ctx.restore();
      // Billowing ranger cloak & tapered emerald tunic
      drawCape(ctx, -3.5, -6, 12, 13, capeWave, teamAccent(team, '#6D28D9'), '#2E1065', flash);
      drawHeroTorso(ctx, 12.2, 9.4, -7.2, 3.6, teamLight(team, '#84CC16'), teamAccent(team, '#3F6212'), flash);
      if (!flash) {
        ctx.fillStyle = '#78350F';
        ctx.fillRect(-4.9, 0.8, 9.8, 2.2);
        drawCelRect(ctx, -1.8, 0.4, 3.6, 3.1, 0.8, '#FDE047', false, 'rgba(180,83,9,0.25)', 'rgba(255,255,255,0.65)', 1);
      }
      // Head + sculpted ranger hood with golden plume feather
      drawCelCircle(ctx, 0, -11.4, 5.7, '#FDE68A', flash);
      ctx.fillStyle = linGrad(ctx, -7, -21, 6, -11, teamLight(team, '#A855F7'), teamAccent(team, '#6D28D9'), '#3B0764', flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-7.6, -11.6);
      ctx.quadraticCurveTo(-5, -20.6, -2.5, -22.6);
      ctx.quadraticCurveTo(3.8, -18, 6.4, -11.8);
      ctx.quadraticCurveTo(0, -13.8, -7.6, -11.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        ctx.fillStyle = linGrad(ctx, -7, -22, -2, -14, '#FEF08A', '#F59E0B', undefined, false);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(-4.5, -18.4, 2, 4.6, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      drawEyes(ctx, 2.4, -10.4, 1.3);
      // Articulated bow arm
      drawArm(ctx, 4, -5.2, 8.6, -3.5, 13.6, -2.6, 2.9, teamTint(team, '#5B7C54'), '#FDE68A', flash);
      // Ornate curved recurve bow with gold tips & glowing arcane arrow!
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.arc(4.8, -2.6, 9.6, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
      ctx.strokeStyle = flash ? '#FFFFFF' : '#B45309';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(6.4, -12);
      ctx.lineTo(3.2, -2.6);
      ctx.lineTo(6.4, 6.8);
      ctx.stroke();
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(3.2, -2.6);
      ctx.lineTo(15.6, -2.6);
      ctx.stroke();
      if (!flash) {
        radialGlow(ctx, 17, -2.6, 6.2, 'rgba(192,132,252,0.75)', 'rgba(168,85,247,0.2)');
      }
      fill('#C084FC');
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(14.5, -5.1);
      ctx.lineTo(19.2, -2.6);
      ctx.lineTo(14.5, -0.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      return true;
    }

    case 'roman': {
      const capeWave = Math.sin(time * 8 + idSeed) * 2.6;
      // Articulated greaved legionary legs (crimson tunic thighs + bronze sandals/greaves)
      drawBoots(ctx, walkPhase, '#B45309', 4.3, 4.1, 4.4, 7.2, flash, teamAccent(team, '#991B1B'));
      // Majestic crimson imperial cape
      drawCape(ctx, -4.5, -6.4, 14, 15, capeWave, teamTint(team, '#DC2626'), '#7F1D1D', flash);
      // Tapered bronze Lorica armor + golden pauldrons + pteruges leather skirt
      drawHeroTorso(ctx, 14.2, 10.6, -7.6, 3.6, '#F59E0B', teamTint(team, '#B45309'), flash);
      drawCelCircle(ctx, -6.2, -5.6, 3.2, '#F59E0B', flash, 'rgba(146,64,14,0.3)', 'rgba(254,249,195,0.6)', 1.4);
      if (!flash) {
        ctx.fillStyle = '#FDE047';
        ctx.fillRect(-5.6, -4.2, 11.2, 1.8);
        ctx.fillRect(-5.2, -0.6, 10.4, 1.8);
        // Pteruges skirt flaps
        ctx.fillStyle = teamAccent(team, '#991B1B');
        for (const sx of [-4.2, -1.4, 1.4, 4.2]) {
          ctx.fillRect(sx - 1, 2.2, 2, 3);
        }
      }
      // Head + sculpted gleaming golden Galea helmet + towering crest plume
      drawCelCircle(ctx, 0, -11.4, 5.9, '#FED7AA', flash);
      ctx.fillStyle = linGrad(ctx, -6, -20, 6, -10, '#FEF08A', '#F59E0B', '#B45309', flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(0, -13.1, 6.7, Math.PI, 0);
      ctx.lineTo(6.7, -9.4);
      ctx.lineTo(4.6, -9.4);
      ctx.lineTo(4.6, -12.3);
      ctx.lineTo(-4.6, -12.3);
      ctx.lineTo(-6.7, -9.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = linGrad(ctx, -7, -25, 7, -16, '#FCA5A5', teamAccent(team, '#DC2626'), '#7F1D1D', flash);
      ctx.beginPath();
      ctx.moveTo(-7.8, -17.1);
      ctx.quadraticCurveTo(0, -28.2, 7.8, -17.1);
      ctx.lineTo(4.8, -16.3);
      ctx.quadraticCurveTo(0, -20.5, -4.8, -16.3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawEyes(ctx, 2.3, -10.5, 1.35, true);
      // Leaf-bladed legionary pilum spear with gleam
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-9, -0.5);
      ctx.lineTo(17.5, -11.8);
      ctx.stroke();
      ctx.fillStyle = linGrad(ctx, 15, -15, 22, -8, '#FFFFFF', '#94A3B8', undefined, flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(15.5, -11);
      ctx.lineTo(22.5, -15.6);
      ctx.lineTo(18.2, -8.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Ornate imperial scutum shield with gold frame & eagle boss
      drawCelRect(ctx, 3, -8.2, 8.6, 15.2, 2.6, teamTint(team, '#B91C1C'), flash, 'rgba(0,0,0,0.28)', 'rgba(255,255,255,0.26)', 1.9);
      if (!flash) {
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(4.2, -6.8, 6.2, 12.4);
        ctx.fillStyle = linGrad(ctx, 5, -3, 9, 1, '#FEF08A', '#D97706', undefined, false);
        ctx.beginPath();
        ctx.arc(7.3, -0.6, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      return true;
    }

    case 'cavalry': {
      const s1 = Math.sin(walkPhase);
      const s2 = -s1;
      // Flowing windswept warhorse tail
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5.8;
      ctx.beginPath();
      ctx.moveTo(-13, 0.2);
      ctx.quadraticCurveTo(-21, 1.5 + Math.sin(time * 10 + idSeed) * 3, -22, 10);
      ctx.stroke();
      ctx.strokeStyle = flash ? '#FFFFFF' : '#451A03';
      ctx.lineWidth = 3.4;
      ctx.stroke();
      // Back pair of articulated muscular horse legs
      drawBeastLeg(ctx, -9.2, 4.5, -11.4 + s2 * 2.2, 9.6, -10.8 + s2 * 4.5, 14.2, 3.4, '#78350F', '#1E293B', flash, true);
      drawBeastLeg(ctx, 6.4, 4.5, 9.4 + s1 * 2.4, 9.6, 8.8 + s1 * 4.5, 14.2, 3.4, '#78350F', '#1E293B', flash, true);
      // Sculpted gradient warhorse torso
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(-1, 1.6, 14.4, 8.2, 0, 0, Math.PI * 2);
      ctx.fillStyle = linGrad(ctx, -10, -6, 6, 10, '#B45309', '#92400E', '#451A03', flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,0.24)';
        ctx.beginPath();
        ctx.ellipse(-2, -3.5, 10, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.ellipse(-1, 1.6, 14.4, 8.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Front pair of articulated muscular horse legs (overlapping torso cleanly!)
      drawBeastLeg(ctx, -6.2, 5.2, -8.2 + s1 * 2.5, 10, -7.2 + s1 * 5.2, 14.8, 3.8, '#B45309', '#1E293B', flash, false);
      drawBeastLeg(ctx, 8.8, 5, 11.4 + s2 * 2.8, 9.8, 10.6 + s2 * 5.2, 14.8, 3.8, '#B45309', '#1E293B', flash, false);
      // Ornate team saddle cloth with gold fringe
      drawCelRect(ctx, -8, -4.6, 12.8, 8.2, 2.2, teamTint(team, '#B91C1C'), flash, 'rgba(0,0,0,0.28)', 'rgba(255,255,255,0.24)', 1.6);
      if (!flash) {
        ctx.fillStyle = '#FDE047';
        ctx.fillRect(-7.6, 2, 12, 1.4);
      }
      // Graceful arched horse neck & steel chanfron armor
      ctx.fillStyle = linGrad(ctx, 7, -12, 18, 2, '#B45309', '#78350F', undefined, flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(7, -3.2);
      ctx.quadraticCurveTo(10, -11.2, 13, -11.6);
      ctx.lineTo(19, -5.4);
      ctx.lineTo(16.2, 1.2);
      ctx.lineTo(8, 2.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        ctx.fillStyle = linGrad(ctx, 11, -12, 19, -5, '#F8FAFC', '#94A3B8', undefined, false);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(12, -11.2);
        ctx.lineTo(18.8, -5.8);
        ctx.lineTo(16.5, -4.1);
        ctx.lineTo(11, -8.6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      fill('#451A03');
      ctx.beginPath();
      ctx.moveTo(6.2, -3.6);
      ctx.lineTo(9.5, -12.1);
      ctx.lineTo(12.5, -10.4);
      ctx.lineTo(9.6, -2.1);
      ctx.closePath();
      ctx.fill();
      drawEyes(ctx, 13.6, -6.8, 1.25);
      // Knight's sweeping heroic cape + tapered plate torso
      drawCape(ctx, -5.8, -11.8, 14, 11.5, Math.sin(time * 12 + idSeed) * 3, teamAccent(team, '#DC2626'), '#7F1D1D', flash);
      drawHeroTorso(ctx, 11.4, 8.8, -13.4, -2.2, '#E2E8F0', teamTint(team, '#475569'), flash);
      // Knight's armored leg in stirrup
      drawBeastLeg(ctx, -1.5, -2.2, 2.4, 1.5, 0.2, 5.8, 2.9, '#64748B', '#1E293B', flash, false);
      drawCelCircle(ctx, -4.8, -11.2, 3.1, '#CBD5E1', flash, 'rgba(51,65,85,0.28)', 'rgba(255,255,255,0.75)', 1.3);
      // Visored paladin helm + billowing plume
      drawCelCircle(ctx, -0.2, -17.8, 5.5, '#E2E8F0', flash, 'rgba(51,65,85,0.28)', 'rgba(255,255,255,0.85)', 1.9);
      fill('#0F172A');
      ctx.fillRect(0.8, -18.4, 4.4, 1.8);
      ctx.fillStyle = linGrad(ctx, -2, -25, -15, -16, '#FCA5A5', teamAccent(team, '#DC2626'), '#7F1D1D', flash);
      ctx.beginPath();
      ctx.moveTo(-1.8, -22.6);
      ctx.quadraticCurveTo(-11, -27, -15.5, -17.4);
      ctx.quadraticCurveTo(-8.5, -18.6, -1.8, -19.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Gleaming jousting lance with flutter pennant & gold vamplate guard
      ctx.fillStyle = linGrad(ctx, 11, -10, 18, -2, '#FEF08A', teamAccent(team, '#DC2626'), undefined, flash);
      ctx.beginPath();
      ctx.moveTo(18.5, -5);
      ctx.lineTo(10.5, -1.1);
      ctx.lineTo(13.8, -5);
      ctx.lineTo(10.5, -9.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(-2, -6.6);
      ctx.lineTo(27.5, -4.6);
      ctx.stroke();
      ctx.strokeStyle = flash ? '#FFFFFF' : '#F1F5F9';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      drawArm(ctx, 3.2, -10, 6.2, -6.8, 4.2, -6, 2.9, '#CBD5E1', '#F59E0B', flash);
      drawCelCircle(ctx, 4.2, -6.1, 3, '#F59E0B', flash, 'rgba(180,83,9,0.32)', 'rgba(254,249,195,0.75)', 1.3);
      return true;
    }

    case 'ninja': {
      const fl = Math.sin(time * 13 + idSeed) * 4;
      // Dramatic twin-tailed shinobi scarf flowing behind
      drawCape(ctx, -3, -11, 17, 7.5, fl, teamAccent(team, '#F43F5E'), '#881337', flash);
      // Real agile shinobi legs (wrapped pants + tabi boots)
      drawBoots(ctx, walkPhase, '#0F172A', 4.2, 5.2, 4, 7.2, flash, team === 'free' ? '#334155' : teamAccent(team, '#334155'));
      // Off-hand throwing arm + spinning star shuriken
      drawArm(ctx, -4.2, -5.4, -7.8, -3.2, -9.6, -1.6, 2.8, '#1E293B', '#0F172A', flash);
      if (!flash) {
        ctx.save();
        ctx.translate(-10.2, -1.2);
        ctx.rotate(time * 8 + idSeed);
        drawStar(ctx, 0, 0, 4.4, '#E2E8F0', true);
        ctx.restore();
      }
      // Sleek tapered armored shinobi vest + crimson waist sash
      drawHeroTorso(ctx, 12.6, 9.2, -7.4, 3.4, team === 'free' ? '#334155' : teamTint(team, '#1E293B'), '#0F172A', flash);
      if (!flash) {
        ctx.fillStyle = teamAccent(team, '#E11D48');
        ctx.fillRect(-4.6, 0.8, 9.2, 2.3);
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-4, -6.2);
        ctx.lineTo(4, 1);
        ctx.stroke();
      }
      // Masked head + gleaming metallic headband plate
      drawCelCircle(ctx, 0, -11.4, 6, '#0F172A', flash, 'rgba(0,0,0,0.42)', 'rgba(148,163,184,0.25)', 1.9);
      drawCelRect(ctx, -5.6, -15.4, 11.2, 2.7, 1.1, teamAccent(team, '#E11D48'), flash, 'rgba(0,0,0,0.22)', 'rgba(255,255,255,0.4)', 1.25);
      if (!flash) {
        ctx.fillStyle = linGrad(ctx, 0, -15.2, 5, -12.7, '#FFFFFF', '#94A3B8', undefined, false);
        ctx.fillRect(0.1, -15, 4.8, 1.9);
      }
      fill('#FDE68A');
      ctx.fillRect(-0.8, -12.7, 6.2, 3.1);
      drawEyes(ctx, 3, -11.1, 1.2, true);
      // Articulated sword arm + curved gleaming katana
      drawArm(ctx, 4.2, -5.2, 7, -2.5, 5.4, -0.8, 2.9, '#1E293B', '#0F172A', flash);
      if (!flash) {
        ctx.strokeStyle = team === 'blue' ? 'rgba(56,189,248,0.42)' : 'rgba(244,63,94,0.42)';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(6.5, -3.5, 14, -Math.PI * 0.58, -Math.PI * 0.14);
        ctx.stroke();
      }
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(4.6, -0.4);
      ctx.quadraticCurveTo(12, -5.2, 18, -14.2);
      ctx.stroke();
      ctx.strokeStyle = flash ? '#FFFFFF' : '#F8FAFC';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      if (!flash) {
        drawStar(ctx, 17.7, -14, 3.2 + Math.sin(time * 14 + idSeed) * 0.7, '#FFFFFF');
      }
      drawCelCircle(ctx, 5.4, -1.2, 2.2, '#F59E0B', flash, 'rgba(180,83,9,0.32)', 'rgba(255,255,255,0.6)', 1);
      return true;
    }

    case 'tank': {
      // Heavy sloped tracks with armored skirts & deep steel sheen
      drawCelRect(ctx, -24.5, -2.5, 49, 16.4, 7, '#0F172A', flash, 'rgba(0,0,0,0.42)', 'rgba(148,163,184,0.2)', 2.1);
      drawCelRect(ctx, -22, -0.6, 44, 12.6, 5.4, '#1E293B', flash, 'rgba(0,0,0,0.28)', 'rgba(148,163,184,0.16)', 1.2);
      for (let i = -15; i <= 15; i += 7.5) {
        drawCelCircle(ctx, i, 5.6, 3.9, '#475569', flash, 'rgba(0,0,0,0.35)', 'rgba(255,255,255,0.35)', 1.3);
        fill('#94A3B8');
        ctx.beginPath();
        ctx.arc(i, 5.6, 1.45, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!flash) {
        const pt = (time * 1.6 + idSeed) % 1;
        ctx.fillStyle = `rgba(148, 163, 184, ${(1 - pt) * 0.45})`;
        ctx.beginPath();
        ctx.arc(-20 - pt * 10, -10 - pt * 12, 2.5 + pt * 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      drawCelRect(ctx, -21.5, -11, 43, 13.6, 4.4, teamTint(team, '#4D5D3E'), flash, 'rgba(0,0,0,0.32)', 'rgba(255,255,255,0.3)', 2.1);
      if (!flash) {
        ctx.fillStyle = teamAccent(team, '#36412B');
        ctx.fillRect(-17.5, -3.2, 35, 3.6);
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        for (const rx of [-15, -7, 1, 9]) {
          ctx.fillRect(rx, -9.8, 6.2, 2.2);
        }
        const hl = ctx.createLinearGradient(20, -5.5, 36, -5.5);
        hl.addColorStop(0, 'rgba(254, 240, 138, 0.52)');
        hl.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = hl;
        ctx.beginPath();
        ctx.moveTo(21, -7.2);
        ctx.lineTo(38, -14);
        ctx.lineTo(38, 2);
        ctx.lineTo(21, -3.8);
        ctx.closePath();
        ctx.fill();
        drawGlowEye(ctx, 19.6, -5.5, 2.1, '#FEF08A', 'rgba(254,240,138,0.45)');
      }
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-12.5, -10.5);
      ctx.lineTo(-16.5, -30);
      ctx.stroke();
      drawGlowEye(ctx, -16.5, -30.5, 1.9, Math.sin(time * 8 + idSeed) > 0 ? '#EF4444' : '#FCA5A5', 'rgba(239,68,68,0.4)');
      drawCelRect(ctx, -12, -22, 24.5, 13.6, 5.4, teamAccent(team, '#36412B'), flash, 'rgba(0,0,0,0.3)', 'rgba(255,255,255,0.34)', 2.1);
      drawCelRect(ctx, -7.5, -24.8, 9.5, 3.8, 1.6, teamLight(team, '#6B7C54'), flash, 'rgba(0,0,0,0.2)', 'rgba(255,255,255,0.45)', 1.5);
      drawCelRect(ctx, 8, -17.6, 22, 5.9, 1.6, '#334155', flash, 'rgba(0,0,0,0.34)', 'rgba(255,255,255,0.42)', 1.9);
      drawCelRect(ctx, 17, -18.8, 6.2, 8.2, 1.6, '#475569', flash, 'rgba(0,0,0,0.28)', 'rgba(255,255,255,0.36)', 1.6);
      drawCelRect(ctx, 27.5, -19.5, 5.8, 9.4, 1.6, '#0F172A', flash, 'rgba(0,0,0,0.35)', 'rgba(255,255,255,0.28)', 1.8);
      if (!flash) {
        drawStar(ctx, -0.8, -14.8, 4.4, '#FDE047', true);
      }
      return true;
    }

    default:
      return false;
  }
}
