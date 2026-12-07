export const fileKey = 'parsa-drawing-file-v1';
export const stampNames = { sun: 'خورشید', cloud: 'ابر', flowers: 'گل' };

export function readDrawing() {
  try {
    const stored = JSON.parse(localStorage.getItem(fileKey));
    // Earlier editions saved only the three stamps.
    const stamps = Array.isArray(stored) ? stored : stored?.marks;
    const marks = Object.keys(stampNames).filter(id => Array.isArray(stamps) && stamps.includes(id));
    const strokes = Array.isArray(stored?.strokes) ? stored.strokes.filter(line =>
      Array.isArray(line) && line.length && line.every(point => Array.isArray(point) && point.length === 2 &&
        Number.isInteger(point[0]) && point[0] >= 0 && point[0] < 480 &&
        Number.isInteger(point[1]) && point[1] >= 0 && point[1] < 228)) : [];
    return { marks, strokes };
  } catch {
    return { marks: [], strokes: [] };
  }
}
