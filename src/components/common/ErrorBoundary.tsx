import React, { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  handleGoHome = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      let errorMessage = "Ocorreu um erro inesperado na aplicação.";
      let isPermissionError = false;

      try {
        if (this.state.error?.message) {
          const parsedError = JSON.parse(this.state.error.message);
          if (parsedError.error?.includes('permission-denied')) {
            errorMessage = "Você não tem permissão para realizar esta operação ou acessar estes dados.";
            isPermissionError = true;
          }
        }
      } catch (e) {
        // Not a JSON error message
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-bg p-4">
          <div className="w-full max-w-md bg-white rounded-[32px] p-10 shadow-2xl border border-slate-100 text-center">
            <div className="w-20 h-20 bg-red-50 rounded-3xl flex items-center justify-center text-red-500 mx-auto mb-6">
              <AlertTriangle size={40} />
            </div>
            
            <h2 className="text-2xl font-display font-bold text-text-primary mb-4">
              Ops! Algo deu errado
            </h2>
            
            <p className="text-text-muted text-sm mb-8 leading-relaxed">
              {errorMessage}
              {isPermissionError && (
                <span className="block mt-2 font-bold text-accent-primary">
                  Certifique-se de estar logado com uma conta autorizada.
                </span>
              )}
            </p>

            <div className="space-y-3">
              <button
                onClick={this.handleReset}
                className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-accent-primary text-white rounded-2xl font-bold hover:bg-accent-primary/90 transition-all shadow-lg shadow-accent-primary/20"
              >
                <RefreshCw size={18} />
                Tentar Novamente
              </button>
              
              <button
                onClick={this.handleGoHome}
                className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-slate-50 text-text-secondary rounded-2xl font-bold hover:bg-slate-100 transition-all border border-slate-200"
              >
                <Home size={18} />
                Voltar ao Início
              </button>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-50">
              <p className="text-[9px] text-slate-300 font-mono break-all">
                {this.state.error?.message.substring(0, 100)}...
              </p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
