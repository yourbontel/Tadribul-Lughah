import { StrictMode, Component, ReactNode, ErrorInfo } from 'react';
import { createRoot } from 'react-dom/client';
import StudentPortalApp from './StudentPortalApp.tsx';
import './index.css';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class PelajarErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Student Portal Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--color-canvas)] flex flex-col items-center justify-center p-6 text-[var(--color-primary)]">
          <div className="max-w-md w-full bg-[var(--color-card)] p-7 border border-[var(--color-rule)] border-t-[3px] border-t-[var(--color-navy)] space-y-5 text-center">
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                SINKRONISASI PORTAL PELAJAR
              </p>
              <h2 className="text-lg font-bold font-display text-[var(--color-primary)]">
                Portal Pelajar Tadribul Lughah
              </h2>
              <p className="text-xs text-[var(--color-secondary)] leading-relaxed">
                Terjadi gangguan sementara saat memuat data akun. Silakan muat ulang halaman untuk melanjutkan.
              </p>
            </div>
            {this.state.error?.message && (
              <div className="p-3 bg-[var(--color-elevated)] border border-[var(--color-rule)] text-left font-mono text-[11px] text-[var(--color-secondary)] overflow-x-auto">
                {this.state.error.message}
              </div>
            )}
            <div className="flex flex-col gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  window.location.reload();
                }}
                className="w-full py-2.5 px-4 atelier-btn-accent text-xs font-semibold cursor-pointer"
              >
                Muat Ulang Halaman
              </button>
              <a
                href="./login.html?role=pelajar"
                className="w-full py-2.5 px-4 atelier-btn-outline text-xs font-semibold text-center"
              >
                Kembali ke Halaman Login
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('pelajar-root')!).render(
  <StrictMode>
    <PelajarErrorBoundary>
      <StudentPortalApp />
    </PelajarErrorBoundary>
  </StrictMode>,
);
