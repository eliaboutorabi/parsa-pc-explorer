import { Box } from 'lucide-react';
import './viewer.css';

export default function ViewerLoading() {
  return (
    <div className="viewer-loading" role="status">
      <div className="viewer-loading-card">
        <Box size={28} strokeWidth={1.5} aria-hidden="true" />
        <span>در حال آماده کردن مدل سه‌بعدی…</span>
        <span className="viewer-loading-line" aria-hidden="true" />
      </div>
    </div>
  );
}
