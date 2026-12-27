import { Component, type ReactNode } from 'react';
import { FullPageMessage } from './FullPageMessage';

/**
 * Shows a way to recover instead of a blank screen when a page fails: usually its code couldn't be downloaded,
 * because the connection dropped or a new version was published while the app was open.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <FullPageMessage text="This page couldn't be loaded. Check your connection, then reload." action={{ label: 'Reload', onClick: () => location.reload() }} />;
  }
}
