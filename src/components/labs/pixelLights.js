export const channels = ['قرمز', 'سبز', 'آبی'];

const hues = [
  [0, 'قرمز'], [30, 'نارنجی'], [60, 'زرد'], [120, 'سبز'], [180, 'فیروزه‌ای'],
  [240, 'آبی'], [275, 'بنفش'], [300, 'سرخابی'], [360, 'قرمز'],
];

function colorFamily(values, high, low) {
  // Near-neutral settings have too little color to give them a hue name.
  if (high - low < 12) {
    if (high < 20) return 'نزدیک به سیاه';
    if (low > 235) return 'نزدیک به سفید';
    return 'نزدیک به خاکستری';
  }
  const [r, g, b] = values;
  const spread = high - low;
  const sector = high === r ? (g - b) / spread
    : high === g ? 2 + (b - r) / spread : 4 + (r - g) / spread;
  const degrees = (60 * sector + 360) % 360;
  const [hue, name] = hues.reduce((a, b) => Math.abs(a[0] - degrees) < Math.abs(b[0] - degrees) ? a : b);
  const shade = high < 128 ? name + ' تیره' : name;
  return degrees === hue ? shade : 'مایل به ' + shade;
}

export function readPixelLights(values, presetName) {
  const high = Math.max(...values), low = Math.min(...values);
  if (high === 0) return { name: 'سیاه', note: 'هر سه چراغ خاموش‌اند. این پیکسل سیاه دیده می‌شود.' };
  if (high === low) return high === 255
    ? { name: 'سفید', note: 'هر سه چراغ تا آخر بالا رفته‌اند. نورشان با هم سفید دیده می‌شود.' }
    : { name: 'خاکستری', note: 'درجه‌ی هر سه چراغ یکی است. اگر هر سه را به یک اندازه بالا ببری، خاکستری روشن‌تر می‌شود.' };
  const lit = channels.filter((_, i) => values[i] > 0);
  if (lit.length === 1) return { name: lit[0], note: 'فقط چراغ ' + lit[0] + ' روشن است. دو چراغ دیگر خاموش‌اند.' };
  const name = presetName || colorFamily(values, high, low);
  const highest = channels.filter((_, i) => values[i] === high);
  if (lit.length === 2) {
    const off = channels[values.indexOf(0)];
    const note = highest.length === 2 ? 'درجه‌ی ' + lit.join(' و ') + ' یکی است.'
      : 'درجه‌ی ' + highest[0] + ' از ' + lit.find(channel => channel !== highest[0]) + ' بیشتر است.';
    return { name, note: note + ' چراغ ' + off + ' خاموش است.' };
  }
  return { name, note: highest.length === 2
    ? 'هر سه چراغ روشن‌اند. درجه‌ی ' + highest.join(' و ') + ' از چراغ ' + channels[values.indexOf(low)] + ' بیشتر است.'
    : 'هر سه چراغ روشن‌اند. درجه‌ی چراغ ' + highest[0] + ' از دو چراغ دیگر بیشتر است.' };
}
