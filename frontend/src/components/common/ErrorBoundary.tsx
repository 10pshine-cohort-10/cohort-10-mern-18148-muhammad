import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Catches errors thrown while rendering any child component and shows a friendly screen
 * instead of a blank page. (It cannot catch errors in event handlers or async code; those
 * are handled where they happen, with a toast.)
 */
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Real error reporting (for example Sentry) would be hooked in here.
    console.error('Unhandled UI error:', error, info.componentStack);
  }

  handleRetry = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <main
        role="alert"
        className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-4 px-6 text-center"
      >
        <h1 className="text-2xl font-semibold">Something went wrong</h1>
        <p className="text-slate-600">
          An unexpected error happened. Your notes are safe. Try again, or go back to the start.
        </p>
        {import.meta.env.DEV && (
          <pre className="max-w-full overflow-auto rounded bg-slate-100 p-3 text-left text-xs text-red-700">
            {error.message}
          </pre>
        )}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={this.handleRetry}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Try again
          </button>
          <a
            href="/"
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100"
          >
            Go to start
          </a>
        </div>
      </main>
    );
  }
}
