// Compare the same rectangle of screen pixels, even while the camera follows the rabbit.
export function compareFrames(before, now) {
  const width = Math.max(26, Math.abs(now.feet.x - before.feet.x) + 19);
  const height = Math.max(25, Math.abs(now.feet.y - before.feet.y) + 19);
  const clamp = (value, limit) => Math.min(limit, Math.max(0, Math.floor(value)));
  const left = clamp((now.feet.x + before.feet.x - width) / 2, now.image.width - width);
  const top = clamp((now.feet.y + before.feet.y - 15 - height) / 2, now.image.height - height);
  const a = before.image.data;
  const b = now.image.data;
  let changes = 0, strongest = 0, sample = null, edge = null;

  // Mark one easily seen change in both views, without changing the sampled colors.
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = ((y + top) * now.image.width + x + left) * 4;
      const difference = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
      if (!difference) continue;
      changes++;
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) {
        edge ??= { x, y };
        continue;
      }
      if (difference > strongest) {
        strongest = difference;
        sample = { x, y };
      }
    }
  }
  const cameraMoved = before.feet.camera !== now.feet.camera;
  return { before: before.image, now: now.image, left, top, width, height, changes, sample: sample || edge, cameraMoved };
}
