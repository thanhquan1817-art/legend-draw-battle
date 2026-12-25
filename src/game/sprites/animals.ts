import {
  drawBeastLeg,
  drawCelCircle,
  drawEyes,
  drawGlowEye,
  drawHeroTorso,
  drawMuscleArm,
  INK,
  linGrad,
  radialGlow,
  SpriteCtx,
  teamTint,
} from './helpers';

export function drawAnimalUnit(s: SpriteCtx, kind: string): boolean {
  const { ctx, team, time, walkPhase, idSeed, flash, fill } = s;

  switch (kind) {
    case 'rat': {
      const s1 = Math.sin(walkPhase * 1.4);
      const s2 = -s1;
      // Curled glossy pink tail
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(-6.8, 0.2);
      ctx.quadraticCurveTo(-14, 4.4 + s1 * 1.2, -14.8, -3.8);
      ctx.stroke();
      ctx.strokeStyle = flash ? '#FFFFFF' : '#F9A8D4';
      ctx.lineWidth = 1.9;
      ctx.stroke();
      // Back pair of articulated scurrying legs
      drawBeastLeg(ctx, -5.2, 1.8, -6.8 + s2 * 1.4, 5, -5.6 + s2 * 2.5, 7.6, 2.2, '#78716C', '#FBCFE8', flash, true);
      drawBeastLeg(ctx, 3.6, 1.8, 4.8 + s1 * 1.4, 5, 4.8 + s1 * 2.5, 7.6, 2.2, '#78716C', '#FBCFE8', flash, true);
      // Plump gradient-shaded body
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0.4, 8.6, 5.4, 0, 0, Math.PI * 2);
      ctx.fillStyle = linGrad(ctx, -6, -5, 4, 6, teamTint(team, '#A8A29E'), teamTint(team, '#78716C'), '#44403C', flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.ellipse(-1.2, -2.2, 5.6, 1.9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.ellipse(0, 0.4, 8.6, 5.4, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Front pair of articulated scurrying legs
      drawBeastLeg(ctx, -3.4, 2.4, -4.8 + s1 * 1.6, 5.5, -3.6 + s1 * 2.8, 8, 2.4, '#A8A29E', '#FBCFE8', flash, false);
      drawBeastLeg(ctx, 4.8, 2.4, 6.2 + s2 * 1.6, 5.5, 6.2 + s2 * 2.8, 8, 2.4, '#A8A29E', '#FBCFE8', flash, false);
      // Round velvet ears with warm pink inner
      drawCelCircle(ctx, 1, -4.3, 3.1, teamTint(team, '#78716C'), flash, 'rgba(0,0,0,0.22)', 'rgba(255,255,255,0.28)', 1.5);
      fill('#F4A6A6');
      ctx.beginPath();
      ctx.arc(1.4, -4.2, 1.85, 0, Math.PI * 2);
      ctx.fill();
      if (!flash) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.moveTo(6.8, 0.6);
        ctx.lineTo(11.4, -1.5);
        ctx.moveTo(6.8, 1.5);
        ctx.lineTo(11.6, 2.1);
        ctx.stroke();
      }
      drawEyes(ctx, 4.8, -0.9, 1.25);
      drawCelCircle(ctx, 8.4, 0.5, 1.55, '#F472B6', flash, 'rgba(190,24,93,0.25)', 'rgba(255,255,255,0.7)', 1);
      return true;
    }

    case 'boar': {
      const s1 = Math.sin(walkPhase);
      const s2 = -s1;
      const bodyDark = '#3E2516';
      const bodyMid = teamTint(team, '#6B4229');
      const bodyLight = teamTint(team, '#9A6642');
      const maneDark = '#1C1410';
      const maneTip = '#573B28';
      const tuskTop = '#FFFDF5';
      const tuskBot = '#EAB308';

      // Animated snorting steam puffs from snout
      if (!flash) {
        const pt = (time * 2.1 + idSeed) % 1;
        ctx.fillStyle = `rgba(248, 250, 252, ${(1 - pt) * 0.62})`;
        ctx.beginPath();
        ctx.arc(17.5 + pt * 9, 1.5 - pt * 4.5, 1.6 + pt * 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(226, 232, 240, ${(1 - pt) * 0.42})`;
        ctx.beginPath();
        ctx.arc(19.5 + pt * 11, 3 - pt * 2.5, 1.1 + pt * 1.9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Curly wild boar tail with bristled dark tuft
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12.5, -1.6);
      ctx.bezierCurveTo(-18.5, -3.5, -17.5, -10.5, -13.2, -9.2);
      ctx.stroke();
      ctx.strokeStyle = flash ? '#FFFFFF' : bodyDark;
      ctx.lineWidth = 2;
      ctx.stroke();
      fill(maneDark);
      ctx.beginPath();
      ctx.moveTo(-13.2, -9.2);
      ctx.lineTo(-10.8, -11.8);
      ctx.lineTo(-11.4, -7.2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Back pair of sturdy articulated legs with cloven hooves
      drawBeastLeg(ctx, -9.2, 4.2, -11.4 + s2 * 2.2, 8.8, -10.2 + s2 * 3.8, 13.4, 3.8, '#4A2D1C', '#1C1917', flash, true);
      drawBeastLeg(ctx, 5.2, 4.4, 6.8 + s1 * 2.2, 9.2, 6.2 + s1 * 3.8, 13.4, 4.0, '#4A2D1C', '#1C1917', flash, true);

      // Far curved ivory tusk peeking behind snout
      ctx.fillStyle = flash ? '#FFFFFF' : '#E7D5B8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(14.5, 3.4);
      ctx.quadraticCurveTo(19.6, 1.5, 20.6, -4.6);
      ctx.quadraticCurveTo(17.8, -0.5, 13.4, 1.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Jagged thick bristled dorsal mane ridge running from shoulders to rump
      ctx.fillStyle = flash ? '#FFFFFF' : maneDark;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.75;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-11.5, -3.5);
      ctx.lineTo(-10.2, -9.2);
      ctx.lineTo(-6.5, -7.4);
      ctx.lineTo(-4.8, -13.6);
      ctx.lineTo(-1.2, -10.6);
      ctx.lineTo(1.2, -16.8);
      ctx.lineTo(4.6, -12.2);
      ctx.lineTo(7.4, -15.4);
      ctx.lineTo(9.8, -9.4);
      ctx.lineTo(11.6, -5.8);
      ctx.lineTo(4, -3.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Warm brown bristle highlights along mane crest
      if (!flash) {
        ctx.fillStyle = maneTip;
        ctx.beginPath();
        ctx.moveTo(-4.4, -12.2);
        ctx.lineTo(-2.2, -9.4);
        ctx.lineTo(-1, -10.4);
        ctx.closePath();
        ctx.moveTo(1.4, -15.2);
        ctx.lineTo(3.4, -10.8);
        ctx.lineTo(0.2, -10.6);
        ctx.closePath();
        ctx.moveTo(6.9, -13.8);
        ctx.lineTo(8.3, -9.4);
        ctx.lineTo(5.6, -9.8);
        ctx.closePath();
        ctx.fill();
      }

      // Muscular hunched torso with raised shoulder hump (distinct wild boar silhouette!)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-12.6, 0.4);
      ctx.bezierCurveTo(-13.8, -5.8, -8.2, -9.4, -2.4, -9.6);
      ctx.bezierCurveTo(2.4, -11.6, 7.6, -10.4, 10.2, -5.2);
      ctx.bezierCurveTo(11.8, -1.8, 10.8, 4.8, 6.2, 6.4);
      ctx.bezierCurveTo(1.2, 8.2, -5.8, 7.4, -9.8, 5.2);
      ctx.bezierCurveTo(-12, 3.8, -12.4, 2.2, -12.6, 0.4);
      ctx.closePath();
      ctx.fillStyle = flash ? '#FFFFFF' : bodyMid;
      ctx.fill();
      if (!flash) {
        ctx.clip();
        // Top sunlit back sheen
        ctx.fillStyle = bodyLight;
        ctx.beginPath();
        ctx.ellipse(0.5, -6.2, 11.2, 4.4, 0.08, 0, Math.PI * 2);
        ctx.fill();
        // Deep lower belly shadow
        ctx.fillStyle = bodyDark;
        ctx.beginPath();
        ctx.ellipse(-1.5, 6.8, 11.8, 4.2, -0.05, 0, Math.PI * 2);
        ctx.fill();
        // Crisp shaggy fur flank tufts & subtle rib line
        ctx.strokeStyle = 'rgba(28, 20, 16, 0.42)';
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.moveTo(-7.5, -1.8);
        ctx.lineTo(-4.8, 0.6);
        ctx.moveTo(-5.2, 1.4);
        ctx.lineTo(-2.2, 3.2);
        ctx.moveTo(0.4, -3.5);
        ctx.lineTo(2.8, -1.4);
        ctx.stroke();
        // Faint pale wild boar side stripe/scar
        ctx.strokeStyle = 'rgba(254, 243, 199, 0.32)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-8.8, -4.4);
        ctx.lineTo(-1.8, -4.8);
        ctx.stroke();
        // Team battle harness strap across shoulder
        if (team !== 'free') {
          ctx.fillStyle = team === 'red' ? '#EF4444' : '#3B82F6';
          ctx.beginPath();
          ctx.moveTo(1.8, -11.5);
          ctx.lineTo(5.6, -10.5);
          ctx.lineTo(3.4, 8);
          ctx.lineTo(-0.4, 7.6);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.15;
      ctx.beginPath();
      ctx.moveTo(-12.6, 0.4);
      ctx.bezierCurveTo(-13.8, -5.8, -8.2, -9.4, -2.4, -9.6);
      ctx.bezierCurveTo(2.4, -11.6, 7.6, -10.4, 10.2, -5.2);
      ctx.bezierCurveTo(11.8, -1.8, 10.8, 4.8, 6.2, 6.4);
      ctx.bezierCurveTo(1.2, 8.2, -5.8, 7.4, -9.8, 5.2);
      ctx.bezierCurveTo(-12, 3.8, -12.4, 2.2, -12.6, 0.4);
      ctx.closePath();
      ctx.stroke();

      // Near pair of heavy muscular legs with dark cloven hooves
      drawBeastLeg(ctx, -6.2, 4.8, -8.0 + s1 * 2.4, 9.6, -6.8 + s1 * 4.2, 14.0, 4.2, '#784A30', '#1C1917', flash, false);
      drawBeastLeg(ctx, 7.6, 4.6, 9.6 + s2 * 2.4, 9.4, 8.8 + s2 * 4.2, 14.0, 4.4, '#8A5638', '#1C1917', flash, false);

      // Distinct lowered angular boar head & heavy jowl
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(4.2, -5.8);
      ctx.lineTo(10.8, -5.0);
      ctx.lineTo(16.6, -0.2);
      ctx.lineTo(16.4, 4.8);
      ctx.lineTo(11.2, 6.4);
      ctx.lineTo(5.6, 4.8);
      ctx.lineTo(3.4, 0.2);
      ctx.closePath();
      ctx.fillStyle = flash ? '#FFFFFF' : bodyMid;
      ctx.fill();
      if (!flash) {
        ctx.clip();
        ctx.fillStyle = bodyLight;
        ctx.beginPath();
        ctx.moveTo(4.2, -5.8);
        ctx.lineTo(10.8, -5.0);
        ctx.lineTo(16.6, -0.2);
        ctx.lineTo(10.2, -1.0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = bodyDark;
        ctx.fillRect(3, 2.8, 15, 4.5);
        // Jagged cheek fur ruff
        ctx.fillStyle = '#4A2D1C';
        ctx.beginPath();
        ctx.moveTo(4.2, 1.2);
        ctx.lineTo(7.4, 4.2);
        ctx.lineTo(4.0, 5.4);
        ctx.lineTo(6.2, 6.8);
        ctx.lineTo(2.4, 4.8);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.05;
      ctx.beginPath();
      ctx.moveTo(4.2, -5.8);
      ctx.lineTo(10.8, -5.0);
      ctx.lineTo(16.6, -0.2);
      ctx.lineTo(16.4, 4.8);
      ctx.lineTo(11.2, 6.4);
      ctx.lineTo(5.6, 4.8);
      ctx.lineTo(3.4, 0.2);
      ctx.closePath();
      ctx.stroke();

      // Pointed tufted wild boar ear
      ctx.fillStyle = flash ? '#FFFFFF' : '#4A2D1C';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.moveTo(5.8, -5.2);
      ctx.lineTo(3.2, -11.4);
      ctx.lineTo(8.8, -7.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        fill('#9C5C4E');
        ctx.beginPath();
        ctx.moveTo(6.1, -6.2);
        ctx.lineTo(4.6, -9.6);
        ctx.lineTo(7.6, -7.2);
        ctx.closePath();
        ctx.fill();
      }

      // Ridged thick pink-brown snout disc with dark nostrils
      ctx.fillStyle = flash ? '#FFFFFF' : '#D69E82';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.ellipse(16.4, 2.2, 2.6, 3.6, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        fill('#291811');
        ctx.beginPath();
        ctx.ellipse(16.2, 1.0, 0.85, 1.1, 0.2, 0, Math.PI * 2);
        ctx.ellipse(17.1, 2.9, 0.75, 1.0, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.arc(15.6, -0.1, 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Grimacing tusk lip + HUGE sweeping front ivory tusk!
      ctx.fillStyle = flash ? '#FFFFFF' : tuskTop;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.moveTo(11.6, 4.4);
      ctx.quadraticCurveTo(17.4, 5.2, 19.6, -3.4);
      ctx.quadraticCurveTo(16.2, 1.6, 11.4, 1.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        // Warm amber tusk root shadow for crisp volume
        ctx.strokeStyle = tuskBot;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(12.2, 4.0);
        ctx.quadraticCurveTo(15.8, 4.2, 17.6, 0.6);
        ctx.stroke();
      }

      // Fierce glowing amber eye + heavy scowling brow ridge
      drawGlowEye(ctx, 10.6, -1.6, 1.9, '#FDE047', 'rgba(249,115,22,0.42)');
      if (!flash) {
        fill('#1C1410');
        ctx.beginPath();
        ctx.arc(11.0, -1.5, 0.95, 0, Math.PI * 2);
        ctx.fill();
        fill('#FFFFFF');
        ctx.beginPath();
        ctx.arc(10.2, -2.2, 0.55, 0, Math.PI * 2);
        ctx.fill();
        // Thick angry furrowed brow
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(8.0, -3.8);
        ctx.lineTo(12.8, -1.8);
        ctx.stroke();
      }
      return true;
    }

    case 'cheetah': {
      const s1 = Math.sin(walkPhase);
      const s2 = -s1;
      const stretch = s1 * 2.2;
      if (!flash) {
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-16, -2.5);
        ctx.lineTo(-27 - Math.abs(stretch), -2.5);
        ctx.moveTo(-13, 3);
        ctx.lineTo(-22, 3);
        ctx.stroke();
      }
      // Whip tail with black-ringed tip
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5.4;
      ctx.beginPath();
      ctx.moveTo(-10.5, -1.2);
      ctx.quadraticCurveTo(-20, -5.2, -19.5, -12.2);
      ctx.stroke();
      ctx.strokeStyle = flash ? '#FFFFFF' : '#EAB308';
      ctx.lineWidth = 2.9;
      ctx.stroke();
      // Back pair of long sprinting feline legs (digitigrade hock!)
      drawBeastLeg(ctx, -8.8, 2.6, -12.4 + s2 * 2.5, 7.6, -10.8 + s2 * 5.8, 13.2, 3.1, '#CA8A04', '#FEF08A', flash, true);
      drawBeastLeg(ctx, 6.2, 2.8, 9.2 + s1 * 2.6, 7.8, 9.8 + s1 * 5.8, 13.2, 3, '#CA8A04', '#FEF08A', flash, true);
      // Aerodynamic muscular golden body + rosettes
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0, 12.8 + stretch * 0.25, 6.1, 0, 0, Math.PI * 2);
      ctx.fillStyle = linGrad(ctx, -10, -6, 6, 7, '#FEF08A', '#EAB308', '#A16207', flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        ctx.fillStyle = '#FEF9C3';
        ctx.beginPath();
        ctx.ellipse(0, 4.6, 10.5, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#422006';
        for (const [sx, sy, sr] of [[-6.5, -1.8, 1.45], [-2.5, 0.8, 1.35], [1.8, -2.2, 1.25], [5.8, 0.4, 1.15], [-3, -4.2, 1.15], [0.8, 1.5, 1.05]]) {
          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12.8 + stretch * 0.25, 6.1, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Front pair of sleek articulated cheetah legs
      drawBeastLeg(ctx, -6, 3.2, -9.8 + s1 * 2.8, 8.2, -8 + s1 * 6.4, 13.8, 3.4, '#FACC15', '#FEF08A', flash, false);
      drawBeastLeg(ctx, 8.6, 3.2, 11.4 + s2 * 2.8, 8.2, 12 + s2 * 6.4, 13.8, 3.4, '#FACC15', '#FEF08A', flash, false);
      // Sleek head + rounded ears + tear markings
      drawCelCircle(ctx, 11, -5.2, 5.6, '#FACC15', flash, 'rgba(161,98,7,0.28)', 'rgba(255,255,255,0.52)', 1.9);
      fill('#FACC15');
      ctx.beginPath();
      ctx.arc(7.6, -9.8, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawEyes(ctx, 12.5, -5.6, 1.4, true);
      if (!flash) {
        ctx.strokeStyle = '#422006';
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        ctx.moveTo(12.2, -4.1);
        ctx.lineTo(14.2, -1.1);
        ctx.stroke();
      }
      if (team !== 'free') {
        fill(teamTint(team, '#EF4444'));
        ctx.fillRect(6.2, -2, 6, 3.2);
      }
      return true;
    }

    case 'snake': {
      const wiggle = Math.sin(walkPhase * 1.45) * 3.5;
      const bodyTop = team === 'free' ? '#4ADE80' : teamTint(team, '#4ADE80');
      const bodyMid = team === 'free' ? '#16A34A' : teamTint(team, '#16A34A');
      const bodyDark = '#14532D';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 9.2;
      ctx.beginPath();
      ctx.moveTo(-15.5, 3 - wiggle);
      ctx.quadraticCurveTo(-7.5, -5.8 + wiggle, 0.2, 2.8);
      ctx.quadraticCurveTo(5.8, 7.2 - wiggle * 0.7, 9.2, -4.2);
      ctx.stroke();
      ctx.strokeStyle = linGrad(ctx, -15, -4, 10, 6, bodyDark, bodyMid, bodyTop, flash);
      ctx.lineWidth = 5.6;
      ctx.stroke();
      if (!flash) {
        ctx.strokeStyle = '#BEF264';
        ctx.lineWidth = 1.7;
        ctx.setLineDash([2.8, 4.4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.fillStyle = linGrad(ctx, 2, -8, 12, 3, bodyTop, bodyMid, bodyDark, flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(8, -2.8, 6.8, 5.5, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (!flash) {
        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.arc(4.8, -1.5, 1.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
      drawCelCircle(ctx, 10.4, -4.8, 4.8, bodyMid, flash, 'rgba(20,83,45,0.3)', 'rgba(187,247,208,0.52)', 1.8);
      fill('#FFFFFF');
      ctx.beginPath();
      ctx.moveTo(11.6, -2);
      ctx.lineTo(12.4, 1);
      ctx.lineTo(13.4, -2);
      ctx.fill();
      if (!flash) {
        radialGlow(ctx, 12.4, 1.4, 3.8, 'rgba(190,242,100,0.85)');
        fill('#BEF264');
        ctx.beginPath();
        ctx.arc(12.4, 1.4, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      drawGlowEye(ctx, 11.6, -5.8, 1.75, '#FDE047', 'rgba(132,204,22,0.45)');
      ctx.fillStyle = INK;
      ctx.fillRect(11.3, -7.2, 0.75, 2.8);
      if (Math.sin(time * 9 + idSeed) > 0.1) {
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(14.8, -3.6);
        ctx.lineTo(19.5, -3.6);
        ctx.moveTo(19.5, -3.6);
        ctx.lineTo(22, -5.6);
        ctx.moveTo(19.5, -3.6);
        ctx.lineTo(22, -1.6);
        ctx.stroke();
      }
      return true;
    }

    case 'gorilla': {
      const s1 = Math.sin(walkPhase);
      const s2 = -s1;
      // Muscular bent hind ape legs (previously missing!)
      drawBeastLeg(ctx, -6.5, 4.5, -9.2 + s2 * 2, 10.5, -7.5 + s2 * 4, 15.8, 6.2, '#27272A', '#52525B', flash, true);
      drawBeastLeg(ctx, 5.2, 4.5, 7.6 + s1 * 2, 10.5, 7.2 + s1 * 4, 16, 6.4, '#3F3F46', '#52525B', flash, false);
      // Back massive sculpted knuckle-walking ape arm
      drawMuscleArm(
        ctx,
        -10.2,
        -8.4,
        -16.2,
        0.8 + s1 * 2.4,
        -13.8 + s1 * 3.2,
        13.2,
        7.8,
        8.2,
        '#3F3F46',
        '#18181B',
        '#52525B',
        flash,
        { isBack: true, furTufts: true, fistScale: 1.08, fistAngle: 0.45 }
      );
      // Broad muscular tapered silverback torso
      drawHeroTorso(ctx, 25, 17, -12.5, 6, '#52525B', '#27272A', flash);
      if (!flash) {
        ctx.fillStyle = linGrad(ctx, -10, -13, 8, -4, '#CBD5E1', '#64748B', undefined, false);
        ctx.beginPath();
        ctx.moveTo(-10, -9.5);
        ctx.lineTo(-5, -13);
        ctx.lineTo(1, -10.5);
        ctx.lineTo(6, -12.5);
        ctx.quadraticCurveTo(-1, -4.8, -10, -9.5);
        ctx.closePath();
        ctx.fill();
        fill('#71717A');
        ctx.beginPath();
        ctx.ellipse(1.4, -2.5, 8.2, 6.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#18181B';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-4.8, -2.5);
        ctx.quadraticCurveTo(1.4, 0.4, 7, -2.5);
        ctx.stroke();
      }
      // Front massive sculpted knuckle-walking ape arm & heavy clenched fist
      drawMuscleArm(
        ctx,
        10.2,
        -8.0,
        16.8,
        1.0 + s2 * 2.4,
        14.6 + s2 * 3.2,
        13.6,
        8.4,
        8.8,
        '#52525B',
        '#27272A',
        '#71717A',
        flash,
        { furTufts: true, fistScale: 1.12, fistAngle: 0.55 }
      );
      // Fierce browed gorilla head + roaring fanged mouth
      drawCelCircle(ctx, 0.8, -16, 8.2, '#27272A', flash, 'rgba(0,0,0,0.34)', 'rgba(255,255,255,0.26)', 2.1);
      fill('#A1A1AA');
      ctx.beginPath();
      ctx.ellipse(2.9, -14.4, 5.2, 4.4, 0, 0, Math.PI * 2);
      ctx.fill();
      fill('#450A0A');
      ctx.beginPath();
      ctx.ellipse(3.6, -11.8, 2.8, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
      fill('#FFFFFF');
      ctx.fillRect(2.2, -13, 1.2, 1.3);
      ctx.fillRect(4.1, -13, 1.2, 1.3);
      drawEyes(ctx, 4.4, -16, 1.55, true);
      if (team !== 'free') {
        fill(teamTint(team, '#EF4444'));
        ctx.fillRect(-7.2, -21.2, 15, 3.2);
      }
      return true;
    }

    case 'piranha': {
      const chomp = Math.abs(Math.sin(time * 13 + idSeed)) * 0.48;
      ctx.fillStyle = linGrad(ctx, -16, -8, -8, 8, '#2DD4BF', '#0F766E', '#134E4A', flash);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(-16.5, -7.8);
      ctx.lineTo(-13, 0);
      ctx.lineTo(-16.5, 7.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-4.5, -7);
      ctx.lineTo(-0.5, -13);
      ctx.lineTo(4.5, -6.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0, 10.6, 8.2, 0, 0, Math.PI * 2);
      ctx.fillStyle = linGrad(ctx, -4, -8, 2, 9, '#2DD4BF', '#0D9488', '#F97316', flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        ctx.strokeStyle = 'rgba(204, 251, 241, 0.42)';
        ctx.lineWidth = 1;
        for (const [scx, scy] of [[-4, -2], [0, -1], [-2, 2]]) {
          ctx.beginPath();
          ctx.arc(scx, scy, 2.5, 0.4, Math.PI - 0.4);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.beginPath();
        ctx.ellipse(-2.8, -4, 5.2, 2, -0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 10.6, 8.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (!flash) {
        const bt = (time * 1.6 + idSeed) % 1;
        ctx.strokeStyle = `rgba(186,230,253,${1 - bt})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(-10 - bt * 5, -5 - bt * 10, 1.8 + bt * 1.2, 0, Math.PI * 2);
        ctx.stroke();
      }
      fill('#0F172A');
      ctx.beginPath();
      ctx.moveTo(2, 0.5);
      ctx.lineTo(11.6, -2.8 - chomp * 4.2);
      ctx.lineTo(12, 3.2 + chomp * 4.2);
      ctx.closePath();
      ctx.fill();
      fill('#FFFFFF');
      ctx.beginPath();
      ctx.moveTo(4.5, -0.8);
      ctx.lineTo(5.8, 1.6);
      ctx.lineTo(7, -1.4);
      ctx.lineTo(8.3, 1.4);
      ctx.lineTo(9.6, -2);
      ctx.lineTo(10.2, 0.6);
      ctx.fill();
      drawGlowEye(ctx, 5, -3.3, 2.3, '#FEF08A', 'rgba(250,204,21,0.45)');
      drawEyes(ctx, 5.2, -3.3, 1.25, true);
      return true;
    }

    case 'frog': {
      const hop = Math.max(0, Math.sin(walkPhase)) * 3.5;
      // Articulated back folded webbed legs
      drawBeastLeg(ctx, -6, 2.5, -13.2, 0.6 - hop * 0.4, -10.5 - hop * 0.8, 9.2, 4.6, '#16A34A', '#4ADE80', flash, true);
      // Glossy emerald-lime body
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0.4, 11.2, 8.2, 0, 0, Math.PI * 2);
      ctx.fillStyle = linGrad(ctx, -6, -8, 4, 9, '#86EFAC', '#4ADE80', '#15803D', flash);
      ctx.fill();
      if (!flash) {
        ctx.clip();
        ctx.fillStyle = '#FEF9C3';
        ctx.beginPath();
        ctx.ellipse(3.6, 4.6, 7.6, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#15803D';
        ctx.beginPath();
        ctx.arc(-4.8, -3.6, 2.4, 0, Math.PI * 2);
        ctx.arc(-0.5, -2.2, 1.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.ellipse(-3.2, -5.2, 4.4, 1.8, -0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0.4, 11.2, 8.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Articulated front webbed leg
      drawBeastLeg(ctx, 5.2, 4.6, 8.4, 7.2, 9.6, 10.6, 3.2, '#4ADE80', '#86EFAC', flash, false);
      // Big expressive glossy frog eyes + rosy cheeks
      drawCelCircle(ctx, -2.2, -7.8, 4.6, '#86EFAC', flash, 'rgba(21,128,61,0.28)', 'rgba(255,255,255,0.48)', 1.9);
      drawCelCircle(ctx, 5.4, -7.8, 4.6, '#86EFAC', flash, 'rgba(21,128,61,0.28)', 'rgba(255,255,255,0.48)', 1.9);
      fill('#FFFFFF');
      ctx.beginPath();
      ctx.arc(-1.8, -7.8, 3, 0, Math.PI * 2);
      ctx.arc(5.6, -7.8, 3, 0, Math.PI * 2);
      ctx.fill();
      drawEyes(ctx, -1, -7.8, 1.65);
      drawEyes(ctx, 6.5, -7.8, 1.65);
      if (!flash) {
        ctx.fillStyle = 'rgba(244, 114, 182, 0.5)';
        ctx.beginPath();
        ctx.ellipse(-3.8, -1.2, 2.1, 1.15, 0, 0, Math.PI * 2);
        ctx.ellipse(8.8, -2.4, 1.9, 1.05, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(1.8, 0.8);
      ctx.quadraticCurveTo(6.8, 3.1, 10.6, -0.5);
      ctx.stroke();
      return true;
    }

    default:
      return false;
  }
}
