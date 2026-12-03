import React, { useState, useEffect } from 'react';
import { Globe, Send, Wifi, Cable, RotateCcw } from 'lucide-react';

export default function InternetPacketLab() {
  const [message, setMessage] = useState('سلام پارسا!');
  const [linkType, setLinkType] = useState('lan'); // 'lan' | 'wifi'
  const [packets, setPackets] = useState([]);
  const [sending, setSending] = useState(false);
  const [logLines, setLogLines] = useState([]);
  const [arrivedText, setArrivedText] = useState('');

  const buildPackets = (text) => {
    const clean = (text.trim() || 'سلام پارسا!').slice(0, 16);
    const chunkSize = Math.max(2, Math.ceil(clean.length / 4));
    const chunks = [];
    for (let i = 0; i < clean.length; i += chunkSize) {
      chunks.push(clean.slice(i, i + chunkSize));
    }
    return chunks.map((chunk, idx) => ({
      seq: idx + 1,
      total: chunks.length,
      payload: chunk,
      progress: 0, // 0..100
      status: 'queued', // 'queued' | 'flying' | 'dropped' | 'retransmitting' | 'arrived'
      dropOnce: linkType === 'wifi' && idx === 1,
    }));
  };

  const launchTransmission = () => {
    const built = buildPackets(message);
    setPackets(built);
    setArrivedText('');
    setLogLines([
      `پیام به ${built.length} بستهٔ داده (Packet) با آدرسِ IP تقسیم شد.`,
      linkType === 'lan'
        ? 'مسیر: کابلِ شبکهٔ LAN (RJ-45) ← مودم ← فیبرِ نوریِ کفِ اقیانوس (پینگ ۳۵ms)'
        : 'مسیر: وای‌فایِ پشتِ دیوار ← مودم ← فیبرِ نوری (پینگ ۱۲۵ms · احتمالِ افتِ بسته!)',
    ]);
    setSending(true);
  };

  useEffect(() => {
    if (!sending) return;
    const speed = linkType === 'lan' ? 4.4 : 2.1;
    const timer = setInterval(() => {
      setPackets((prev) => {
        let allDone = true;
        const next = prev.map((pkt, idx) => {
          if (pkt.status === 'arrived') return pkt;
          allDone = false;

          // Stagger start slightly
          if (pkt.status === 'queued') {
            const prevStarted = idx === 0 || prev[idx - 1].progress > 18;
            if (!prevStarted) return pkt;
            return { ...pkt, status: 'flying', progress: 2 };
          }

          if (pkt.status === 'dropped') {
            // Auto retransmit via TCP
            return { ...pkt, status: 'retransmitting', progress: 4, dropOnce: false };
          }

          const nextProg = pkt.progress + speed;
          if (pkt.dropOnce && nextProg >= 32) {
            setLogLines((l) => [
              ...l.slice(-4),
              `بستهٔ #${pkt.seq} در تداخلِ وای‌فای گم شد! پروتکلِ TCP فوراً دوباره می‌فرستدش...`,
            ]);
            return { ...pkt, status: 'dropped', progress: 32 };
          }

          if (nextProg >= 100) {
            setLogLines((l) => [
              ...l.slice(-4),
              `بستهٔ #${pkt.seq} («${pkt.payload}») با سرعتِ نور به سرور رسید! (ACK)`,
            ]);
            return { ...pkt, status: 'arrived', progress: 100 };
          }

          return { ...pkt, progress: nextProg };
        });

        if (allDone) {
          setSending(false);
          setArrivedText(next.map((p) => p.payload).join(''));
        }
        return next;
      });
    }, 55);

    return () => clearInterval(timer);
  }, [sending, linkType]);

  const pingMs = linkType === 'lan' ? 35 : 128;

  return (
    <div className="pw-lab">
      <div className="pw-lab-header">
        <div className="pw-lab-title-group">
          <span className="pw-lab-kicker">
            <Globe size={14} aria-hidden="true" />
            آزمایشگاهِ اینترنت، بسته‌های داده و فیبرِ نوری
          </span>
          <h4 className="pw-lab-title">
            یک پیام بنویس و سفرش را از پورتِ شبکه تا کفِ اقیانوس و سرورِ بازی ببین!
          </h4>
        </div>

        <div className="pw-seg-tabs">
          <button
            type="button"
            className={`pw-seg-tab ${linkType === 'lan' ? 'is-active' : ''}`}
            onClick={() => setLinkType('lan')}
          >
            <Cable size={14} aria-hidden="true" />
            <span>کابلِ LAN (پینگ ۳۵ms)</span>
          </button>
          <button
            type="button"
            className={`pw-seg-tab ${linkType === 'wifi' ? 'is-active' : ''}`}
            onClick={() => setLinkType('wifi')}
          >
            <Wifi size={14} aria-hidden="true" />
            <span>وای‌فایِ ضعیف (پینگ ۱۲۸ms)</span>
          </button>
        </div>
      </div>

      <div className="pw-lab-body">
        <div className="pw-net-bar">
          <input
            type="text"
            maxLength={16}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="پیامِ کوتاهت را بنویس..."
            className="pw-text-input pw-net-input"
            aria-label="پیام برای ارسال در شبکه"
          />
          <button
            type="button"
            className="pw-primary-btn"
            onClick={launchTransmission}
            disabled={sending}
          >
            {sending ? <RotateCcw size={14} /> : <Send size={14} />}
            <span>{sending ? 'در حالِ ارسال در فیبر نوری...' : 'بسته‌بندی و ارسال'}</span>
          </button>
        </div>

        {/* Animated Route SVG: PC -> Router -> Undersea Fiber Optic -> Game Server */}
        <div className="pw-net-stage">
          <svg viewBox="0 0 640 156" className="pw-net-svg" role="img" aria-label="مسیر بسته‌های اینترنت از کیس تا سرور جهانی">
            {/* Ocean band */}
            <rect x="260" y="72" width="230" height="72" rx="10" fill="rgba(56, 189, 248, 0.08)" stroke="rgba(56, 189, 248, 0.22)" />
            <text x="375" y="135" textAnchor="middle" className="pw-svg-caption">
              کابلِ فیبرِ نوری در کفِ اقیانوس (پرتوهای لیزر)
            </text>

            {/* Fiber path */}
            <path
              d="M 92 58 L 210 58 L 264 102 L 486 102 L 548 58"
              fill="none"
              stroke={linkType === 'lan' ? '#67b177' : '#d4a359'}
              strokeWidth="4"
              strokeDasharray={linkType === 'wifi' ? '7 5' : 'none'}
              opacity="0.55"
            />

            {/* Station Nodes */}
            {[
              { x: 92, y: 58, label: 'کامپیوترِ پارسا (LAN)' },
              { x: 210, y: 58, label: 'مودم و روترِ خانه' },
              { x: 548, y: 58, label: 'سرورِ بازی (اروپا)' },
            ].map((node, i) => (
              <g key={i}>
                <circle cx={node.x} cy={node.y} r="18" fill="#19120a" stroke="#d4a359" strokeWidth="2.2" />
                <text x={node.x} y={node.y - 26} textAnchor="middle" className="pw-svg-node-label">
                  {node.label}
                </text>
              </g>
            ))}

            {/* Animated Packets flying along the path */}
            {packets.map((pkt) => {
              const t = pkt.progress / 100;
              // Piecewise polyline position
              let px = 92;
              let py = 58;
              if (t < 0.25) {
                const k = t / 0.25;
                px = 92 + k * (210 - 92);
                py = 58;
              } else if (t < 0.38) {
                const k = (t - 0.25) / 0.13;
                px = 210 + k * (264 - 210);
                py = 58 + k * (102 - 58);
              } else if (t < 0.85) {
                const k = (t - 0.38) / 0.47;
                px = 264 + k * (486 - 264);
                py = 102;
              } else {
                const k = (t - 0.85) / 0.15;
                px = 486 + k * (548 - 486);
                py = 102 - k * (102 - 58);
              }

              const fill =
                pkt.status === 'dropped'
                  ? '#ef4444'
                  : pkt.status === 'arrived'
                    ? '#67b177'
                    : pkt.status === 'retransmitting'
                      ? '#f59e0b'
                      : '#38bdf8';

              return (
                <g key={pkt.seq} transform={`translate(${px}, ${py})`}>
                  <rect x="-18" y="-11" width="36" height="22" rx="6" fill={fill} />
                  <text x="0" y="4" textAnchor="middle" fill="#0d0906" fontSize="11" fontWeight="800">
                    #{pkt.seq}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Packet Inspector + Live Log */}
        <div className="pw-net-bottom">
          <div className="pw-net-packets">
            <span className="pw-control-label">
              بسته‌های تقسیم‌شده (پینگِ فعلی: <strong dir="ltr">{pingMs} ms</strong>):
            </span>
            <div className="pw-packet-chips">
              {packets.length === 0 ? (
                <span className="pw-muted-note">دکمهٔ «بسته‌بندی و ارسال» را بزن تا پیام به بسته‌های IP تقسیم شود.</span>
              ) : (
                packets.map((p) => (
                  <div key={p.seq} className={`pw-packet-chip is-${p.status}`}>
                    <strong dir="ltr">#{p.seq}/{p.total}</strong>
                    <span>«{p.payload}»</span>
                  </div>
                ))
              )}
            </div>
            {arrivedText && (
              <div className="pw-net-arrived">
                سرور همهٔ بسته‌ها را دوباره به هم چسباند: <strong>«{arrivedText}»</strong>
              </div>
            )}
          </div>

          {logLines.length > 0 && (
            <div className="pw-net-log">
              {logLines.map((ln, idx) => (
                <div key={idx}>{ln}</div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
