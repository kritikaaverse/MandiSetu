import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/**
 * Prevents unhandled rendering exceptions from exposing raw stack traces
 * while offering a safe recovery path.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Intentionally suppressed from exposing sensitive internals to UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-12 max-w-lg rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm">
          <h2 className="text-lg font-bold text-[#1E2522]">Something went wrong</h2>
          <p className="mt-2 text-sm text-[#4B5563]">
            An unexpected display error occurred. Reloading the page usually resolves it.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 min-h-[44px] rounded-xl bg-[#0F3D24] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#14532D]"
          >
            Reload Application
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
