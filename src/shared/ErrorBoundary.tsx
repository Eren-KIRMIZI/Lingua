import React from 'react';
import { useStore } from '../core/store';
import { logRuntimeError } from '../core/errorLog';
import { downloadJson } from '../features/backup/exporters';
import { localDateKey } from '../core/types';

interface Props {
  children: React.ReactNode;
}

interface State {
  error: Error | null;
}

/** Last-resort UI: export the current state, then reload instead of a white screen. */
export default class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    logRuntimeError('render', `${error.message}\n${info.componentStack ?? ''}`);
  }

  private exportAndRestart = () => {
    try {
      downloadJson(useStore.getState().exportBackup(), `lingua-recovery-${localDateKey(Date.now())}.json`);
    } catch {
      // Reload is still useful even if the export fails.
    }
    location.reload();
  };

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="app-frame" style={{ padding: '1.5rem', display: 'grid', alignContent: 'center', gap: '0.9rem' }}>
        <h1 style={{ fontSize: '1.25rem', margin: 0 }}>Uygulama bir hatayla durdu.</h1>
        <p className="muted" style={{ margin: 0 }}>
          The app stopped after an unexpected error. Your saved data is still on this device.
        </p>
        <p className="muted-3" style={{ margin: 0, fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
          {this.state.error.message}
        </p>
        <button type="button" className="btn gradient block" onClick={this.exportAndRestart}>
          Yedeği indir ve yeniden başlat
        </button>
        <button type="button" className="btn white block" onClick={() => this.setState({ error: null })}>
          Yeniden dene / Try again
        </button>
      </div>
    );
  }
}
