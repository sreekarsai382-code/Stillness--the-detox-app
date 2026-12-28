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

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'Something went wrong.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F4F5F6] dark:bg-[#0B0F0E] p-6">
          <div className="max-w-md w-full rounded-2xl bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] p-6 space-y-3 text-center">
            <h1 className="text-[18px] font-bold text-[#111417] dark:text-[#F1F5F3]">
              Stillness ran into a sync issue
            </h1>
            <p className="text-[13.5px] text-[#555D66] dark:text-[#98A6A2]">
              Your local rules stay safe on this device. Refresh to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="h-10 px-5 rounded-xl bg-[#1E5E4B] text-white text-[13px] font-semibold cursor-pointer"
            >
              Reload Stillness
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
