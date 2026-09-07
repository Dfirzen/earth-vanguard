/** Shared menu preview: only idle cells from the Vanguard combat sheet. */
export function drawShipPreview(ctx, sprite, spriteKey, time, x, y, width, height) {
  ctx.imageSmoothingEnabled = false;
  if (spriteKey === 'player' && sprite.width >= 192 && sprite.height >= 80) {
    const frame = Math.floor(time * 12) % 4;
    ctx.drawImage(sprite, frame * 32, 0, 32, 40, x, y, width, height);
  } else {
    ctx.drawImage(sprite, x, y, width, height);
  }
}
