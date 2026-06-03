import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-red-950 p-8 text-white z-[999] relative">
          <div className="max-w-2xl bg-black/50 p-8 rounded-xl border border-red-500 font-mono text-sm shadow-2xl">
            <h1 className="text-xl font-bold text-red-400 mb-4">App Crashed</h1>
            <p className="mb-4 text-red-200">The application encountered a fatal React error.</p>
            <div className="bg-black p-4 rounded overflow-auto mb-4">
              <p className="text-red-300 font-bold">{this.state.error && this.state.error.toString()}</p>
            </div>
            <details style={{ whiteSpace: 'pre-wrap' }} className="text-gray-400 text-xs">
              <summary className="cursor-pointer mb-2 font-bold text-gray-300">Stack Trace</summary>
              {this.state.errorInfo && this.state.errorInfo.componentStack}
            </details>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
