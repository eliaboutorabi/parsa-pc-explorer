import './transistorCircuit.css';

export default function TransistorCircuit({ conducting }) {
  return (
    <figure className="transistor-circuit">
      <figcaption>داخل مدار ترانزیستور</figcaption>
      <svg viewBox="0 0 320 164" className="transistor-schematic"
        data-conducting={conducting} role="img"
        aria-label={conducting ? 'کلید بسته است. جریان فرمان به ترانزیستور می‌رسد و چراغ روشن است.' : 'کلید باز است. جریان فرمان قطع است و چراغ خاموش است.'}>
        {/* The load and the current-limited base branch share the battery return. */}
        <g className="transistor-load">
          <path d="M40 80V35H166 M194 35H251V67L225 87 M225 103L251 127V147H40V98" />
          <path className="emitter-arrow" d="m243 116 8 11-12-6z" />
        </g>
        <g className="transistor-base">
          <path d="M82 35V96H103 M131 96H145l4-5 6 10 6-10 6 10 6-10 6 10 4-5h42 M225 78v34" />
          <path d={conducting ? 'M103 96H131' : 'M103 96 129 80'} />
          <circle cx="82" cy="35" r="3" />
          <circle cx="103" cy="96" r="3" />
          <circle cx="131" cy="96" r="3" />
        </g>
        <g className="transistor-battery">
          <path d="M29 81h22 M34 87h12 M29 91h22 M34 97h12" />
          <text x="24" y="75">+</text>
          <text x="23" y="109">−</text>
        </g>
        <circle className="transistor-bulb" cx="180" cy="35" r="14" />
        <path className="transistor-filament" d="m171 26 18 18m0-18-18 18" />
        <text x="180" y="13">چراغ</text>
        <text x="69" y="124">باتری</text>
        <text x="115" y="62">کلید فرمان</text>
        <text x="163" y="122">مقاومت</text>
        <text x="277" y="98">ترانزیستور</text>
      </svg>
      <p>{conducting
        ? 'جریان کوچکی به پایهٔ فرمان می‌رسد. حالا جریانِ چراغ از دو پایهٔ دیگر می‌گذرد و چراغ روشن می‌شود.'
        : 'کلید فرمان باز است. جریان به پایهٔ فرمان نمی‌رسد. راه جریانِ چراغ هم بسته می‌ماند.'}</p>
    </figure>
  );
}
