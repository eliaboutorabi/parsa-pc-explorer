import React, { lazy, Suspense } from 'react';
import ViewerLoading from './ViewerLoading';

const loadScene = () => import('./PCScene3D');

// Keep network and WebGL errors inside the affected widget, including the drawer.
export default class LazyPCScene extends React.Component {
  state = { Scene: lazy(loadScene), error: null, retrying: false, reloadRequired: false };

  static getDerivedStateFromError(error) {
    return { error, retrying: false };
  }

  retry = async () => {
    const { error, retrying, reloadRequired } = this.state;
    if (retrying) return;
    if (reloadRequired) {
      window.location.reload();
      return;
    }
    this.setState({ retrying: true });
    try {
      const sceneModule = await loadScene();
      sceneModule.clearFailedAsset(error);
      this.setState({ Scene: sceneModule.default, error: null, retrying: false });
    } catch {
      // A broken or superseded JS chunk can remain in the browser's module map.
      this.setState({ retrying: false, reloadRequired: true });
    }
  };

  render() {
    const { Scene, error, retrying, reloadRequired } = this.state;
    if (error) {
      return (
        <div className="viewer-loading">
          <div className="viewer-loading-card">
            <span role="status">{retrying ? 'دوباره داریم مدل را باز می‌کنیم…' : 'مدل سه‌بعدی باز نشد.'}</span>
            <button type="button" className="pw-pill-btn viewer-retry" onClick={this.retry} disabled={retrying}>
              {reloadRequired ? 'صفحه را دوباره باز کن' : 'دوباره امتحان کن'}
            </button>
          </div>
        </div>
      );
    }
    return (
      <Suspense fallback={<ViewerLoading />}>
        <Scene {...this.props} />
      </Suspense>
    );
  }
}
