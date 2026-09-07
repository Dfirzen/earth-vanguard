// Render-only cues: never schedule attacks or modify combat state.
export function ironWolfCue(boss) {
  if (boss.key !== 'iron_wolf' || boss.state !== 'fighting') return null;
  const charge = Math.max(0, Math.min(1, 1 - boss.attackTimer / 0.35));
  return { pattern: boss.currentPattern, charge, pulse: (Math.sin(boss.time * 5) + 1) / 2 };
}

export function ironWolfPlateOpening(boss) {
  const cue = ironWolfCue(boss);
  if (!cue) return 0;
  // Pattern has already advanced after firing; these are the existing reset timers.
  const reset = [1.7, 1.8, 1.4][boss.currentPattern];
  const sinceShot = reset - boss.attackTimer;
  const release = sinceShot >= 0 && sinceShot < 0.12 ? 1 - sinceShot / 0.12 : 0;
  const amount = Math.max(cue.charge, release);
  return amount * amount * (3 - 2 * amount);
}

export function drawIronWolfPlates(ctx, boss) {
  const opening = ironWolfPlateOpening(boss);
  if (opening <= 0) return;
  ctx.save();
  ctx.translate(boss.x, boss.y);
  ctx.scale(boss.width / 72, boss.height / 64);
  // Small code-native armor overlays; approved raster and physical bounds stay intact.
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.fillStyle = '#172329';
    ctx.fillRect(5, -8, 7, 12);
    ctx.fillStyle = '#d64191';
    ctx.globalAlpha = 0.4 + opening * 0.5;
    ctx.fillRect(6, -6, 2, 8);
    ctx.globalAlpha = 1;
    ctx.translate(opening * 3, -opening);
    ctx.fillStyle = '#41543d';
    ctx.beginPath();
    ctx.moveTo(5, -9); ctx.lineTo(10, -7); ctx.lineTo(12, 1);
    ctx.lineTo(8, 4); ctx.lineTo(5, 1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8b9a85'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(5, -8); ctx.lineTo(9, -6); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function drawIronWolfVisuals(ctx, boss) {
  const cue = ironWolfCue(boss);
  if (!cue) return;
  ctx.save();
  ctx.filter = 'none';
  ctx.shadowBlur = 0;
  ctx.translate(boss.x, boss.y);
  // Keep the light subtle at rest and entirely local to the hull.
  ctx.fillStyle = '#ffb737';
  ctx.globalAlpha = 0.18 + cue.pulse * 0.12;
  ctx.fillRect(-2, 0, 4, 4);
  if (cue.charge > 0) {
    ctx.globalAlpha = 0.35 + cue.charge * 0.55;
    ctx.lineWidth = 1;
    ctx.strokeStyle = cue.pattern === 1 ? '#ffc65a' : '#ff68b1';
    ctx.fillStyle = ctx.strokeStyle;
    ctx.beginPath();
    if (cue.pattern === 0) {
      // Radial emitter: same local origin as the actual radial projectiles.
      ctx.arc(0, 16, 3 + cue.charge * 7, 0, Math.PI * 2);
    } else if (cue.pattern === 1) {
      for (const x of [-18, 18]) {
        ctx.fillRect(x - 2, 21, 4, 2 + Math.round(cue.charge * 4));
      }
    } else {
      // Fan angles match the existing spread, without projecting a fake laser.
      ctx.arc(0, 20, 8 + cue.charge * 6, Math.PI / 2 - 0.45, Math.PI / 2 + 0.45);
    }
    ctx.stroke();
  }
  ctx.restore();
}
