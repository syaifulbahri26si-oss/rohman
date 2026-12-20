import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Terjadi kesalahan yang tidak terduga.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('CampusTask ErrorBoundary:', error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#091120] p-6">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111c33] border border-slate-200 dark:border-slate-800 p-8 shadow-sm text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Ada Kendala di CampusTask
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Aplikasi mengalami gangguan saat memproses data. Muat ulang halaman untuk melanjutkan.
            </p>
            {this.state.errorMessage && (
              <pre className="mt-4 max-h-28 overflow-auto rounded-lg bg-slate-100 dark:bg-slate-900 p-3 text-left text-xs font-mono text-slate-600 dark:text-slate-400">
                {this.state.errorMessage.slice(0, 320)}
              </pre>
            )}
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0f2147] dark:bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163063] dark:hover:bg-indigo-500 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
