import React, { lazy, Suspense } from 'react';

const PCScene3D = lazy(() => import('./PCScene3D'));

export default function LazyPCScene(props) {
  return (
    <Suspense fallback={<div className="pw-3d-placeholder" role="status">در حال آماده کردن مدل سه‌بعدی…</div>}>
      <PCScene3D {...props} />
    </Suspense>
  );
}
