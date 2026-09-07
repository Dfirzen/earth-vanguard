// Technical packing only: preserve the approved art and its alpha.
export function alphaBounds(data, width, height) {
  let left = width, top = height, right = -1, bottom = -1;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (data[(y * width + x) * 4 + 3] < 16) continue;
    left = Math.min(left, x); top = Math.min(top, y);
    right = Math.max(right, x); bottom = Math.max(bottom, y);
  }
  return right < 0 ? null : { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
}

export function prepareIronWolf(image) {
  const source = document.createElement('canvas');
  source.width = image.width; source.height = image.height;
  const ctx = source.getContext('2d');
  ctx.drawImage(image, 0, 0);
  const bounds = alphaBounds(ctx.getImageData(0, 0, source.width, source.height).data, source.width, source.height);
  if (!bounds) throw new Error('Iron Wolf image has no visible pixels');
  const frame = document.createElement('canvas');
  frame.width = 112; frame.height = 96;
  const out = frame.getContext('2d');
  const scale = Math.min(108 / bounds.width, 92 / bounds.height);
  const width = Math.round(bounds.width * scale), height = Math.round(bounds.height * scale);
  // Area downsampling preserves highlights; final game rendering is nearest-neighbor.
  out.imageSmoothingEnabled = true;
  out.imageSmoothingQuality = 'high';
  out.drawImage(image, bounds.x, bounds.y, bounds.width, bounds.height,
    Math.floor((112 - width) / 2), Math.floor((96 - height) / 2), width, height);
  return frame;
}
