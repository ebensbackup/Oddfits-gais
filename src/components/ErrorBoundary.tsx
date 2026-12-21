import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('ODD. FITS UI Error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F2EB] text-[#0D0D0D] flex items-center justify-center px-6">
          <div className="max-w-md w-full border border-[#0D0D0D]/20 bg-white p-8">
            <h1 className="font-display text-4xl font-bold uppercase tracking-tight mb-3">
              Something went wrong
            </h1>
            <p className="text-sm text-[#0D0D0D]/70 leading-relaxed mb-6">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-[#0D0D0D] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#E83D1F] transition-colors"
            >
              Reload Storefront
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
