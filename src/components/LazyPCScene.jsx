import React, { lazy, Suspense } from 'react';
import ViewerLoading from './ViewerLoading';

const PCScene3D = lazy(() => import('./PCScene3D'));

export default function LazyPCScene(props) {
  return (
    <Suspense fallback={<ViewerLoading />}>
      <PCScene3D {...props} />
    </Suspense>
  );
}
