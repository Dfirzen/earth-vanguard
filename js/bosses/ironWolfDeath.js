// Visual-only collapse, driven by the existing death clock.
export function ironWolfDeathProgress(boss) {
  if (boss.key !== 'iron_wolf' || boss.state !== 'dying') return null;
  return Math.max(0, Math.min(1, boss.deathTimer / boss.deathDuration));
}

export function drawIronWolfDeath(ctx, boss, sprite) {
  const progress = ironWolfDeathProgress(boss);
  if (progress === null || !sprite) return false;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  // Hull loses power gradually; no additional full-screen flashes or shaking.
  ctx.filter = `brightness(${1 - progress * 0.65})`;
  ctx.globalAlpha = 1 - Math.max(0, (progress - 0.7) / 0.3);
  ctx.drawImage(sprite, boss.x - boss.width / 2, boss.y - boss.height / 2, boss.width, boss.height);
  ctx.filter = 'none';
  ctx.globalAlpha = (1 - progress) * 0.8;
  ctx.strokeStyle = '#ffb737';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(boss.x, boss.y + 2, 2 + (1 - progress) * 8, 0, Math.PI * 2);
  ctx.stroke();
  // Four deterministic local fragments; no allocations in the particle system.
  ctx.fillStyle = '#899780';
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    ctx.fillRect(Math.round(boss.x + dx * (12 + progress * 18)),
      Math.round(boss.y + dy * (8 + progress * 10) + progress * 5), 2, 3);
  }
  ctx.restore();
  return true;
}
