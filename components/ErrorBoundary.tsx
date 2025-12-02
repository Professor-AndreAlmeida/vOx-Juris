import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: Error | null }>;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: undefined };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback;
      return <FallbackComponent error={this.state.error || null} />;
    }

    return this.props.children;
  }
}

const DefaultErrorFallback: React.FC<{ error: Error | null }> = ({ error }) => (
  <div className="p-8 text-center">
    <h2 className="text-2xl font-bold text-red-600 mb-4">Ocorreu um erro</h2>
    <p className="text-gray-600 mb-4">
      {error?.message || 'Algo inesperado aconteceu na aplicação.'}
    </p>
    <button 
      className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800"
      onClick={() => window.location.reload()}
    >
      Recarregar a página
    </button>
  </div>
);

export default ErrorBoundary;