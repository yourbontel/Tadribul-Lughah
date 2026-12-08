import { StrictMode, Component, ReactNode, ErrorInfo } from 'react';
import { createRoot } from 'react-dom/client';
import LatihanApp from './LatihanApp.tsx';
import './index.css';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class LatihanErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Latihan App Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--color-canvas)] flex flex-col items-center justify-center p-6 text-[var(--color-primary)]">
          <div className="max-w-md w-full bg-[var(--color-card)] p-8 border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-danger)] space-y-5 text-center">
            <div className="w-12 h-12 bg-[var(--color-danger-soft)] text-[var(--color-danger)] border border-[var(--color-rule)] flex items-center justify-center mx-auto text-lg font-bold">
              !
            </div>
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-danger)]">
                Kendala Muat Halaman
              </p>
              <h2 className="font-display text-lg font-bold text-[var(--color-primary)]">
                Gagal Memuat Ruang Ujian
              </h2>
              <p className="text-xs sm:text-sm text-[var(--color-secondary)] leading-relaxed">
                {this.state.error?.message || 'Terjadi kesalahan saat memuat data latihan.'}
              </p>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
              <a
                href="./materi.html"
                className="w-full sm:w-auto h-10 inline-flex items-center justify-center px-4 text-xs font-semibold atelier-btn-outline"
              >
                ← Kembali ke Materi
              </a>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="w-full sm:w-auto h-10 inline-flex items-center justify-center px-4 text-xs font-semibold atelier-btn-accent cursor-pointer"
              >
                Muat Ulang Halaman
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('latihan-root')!).render(
  <StrictMode>
    <LatihanErrorBoundary>
      <LatihanApp />
    </LatihanErrorBoundary>
  </StrictMode>,
);
