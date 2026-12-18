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
    let readableMessage = error.message || 'Terjadi kendala saat memuat undangan.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && parsed.error) {
        readableMessage = `Akses data gagal (${parsed.operationType}): ${parsed.error}`;
      }
    } catch {
      // Keep plain error message
    }
    return { hasError: true, message: readableMessage };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#1A241E] flex items-center justify-center p-6">
          <div className="max-w-md w-full border border-[#E5E2DC] bg-white p-8 rounded-xl text-center space-y-4">
            <h1 className="font-editorial text-3xl text-[#1B3022]">Terjadi Kendala Teknis</h1>
            <p className="text-sm text-[#56615A] leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#1B3022] text-[#FAF9F6] text-sm font-medium rounded-lg hover:bg-[#274230] transition-colors"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
