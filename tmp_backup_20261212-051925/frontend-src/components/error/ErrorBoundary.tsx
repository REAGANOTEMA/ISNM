import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Surface the error for diagnostics without breaking the shell.
    console.error('[ISNM] Unhandled UI error', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-screen">
          <div className="error-screen__card">
            <p className="eyebrow">ISNM</p>
            <h1>Something went wrong</h1>
            <p>
              The page could not be displayed. Please reload, or return to the homepage. If the
              problem continues, contact the ISNM ICT team.
            </p>
            <div className="error-screen__actions">
              <button type="button" onClick={() => window.location.reload()}>
                Reload page
              </button>
              <a href={import.meta.env.BASE_URL}>Back to homepage</a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
