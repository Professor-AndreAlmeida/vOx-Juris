import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import CaseManager from './views/CaseManager';
import CaseDetails from './views/CaseDetails';
import Personas from './views/Personas';
import Simulation from './views/Simulation';
import Settings from './views/Settings';
import Home from './views/Home';
import Onboarding from './views/Onboarding';
import Tutorial from './views/Tutorial';
import ErrorBoundary from './components/ErrorBoundary';

type AppState = 'HOME' | 'ONBOARDING_KEY' | 'ONBOARDING_NAME' | 'APP';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('HOME');
  const [activeView, setActiveView] = useState('cases');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);

  // Check storage on init, but don't auto-skip home unless desired.
  // Requirement: Click "Acessar Sistema" -> Check flows.

  const handleStart = () => {
    const key = localStorage.getItem('VOX_JURIS_API_KEY');
    const name = localStorage.getItem('VOX_JURIS_USER_NAME');

    if (!key) {
        setAppState('ONBOARDING_KEY');
    } else if (!name) {
        setAppState('ONBOARDING_NAME');
    } else {
        setAppState('APP');
    }
  };

  const handleKeySubmit = (key: string) => {
    localStorage.setItem('VOX_JURIS_API_KEY', key);
    // Check if name is missing next
    const name = localStorage.getItem('VOX_JURIS_USER_NAME');
    if (!name) {
        setAppState('ONBOARDING_NAME');
    } else {
        setAppState('APP');
    }
  };

  const handleNameSubmit = (name: string) => {
    localStorage.setItem('VOX_JURIS_USER_NAME', name);
    setAppState('APP');
  };

  // Router logic for the main app
  const renderContent = () => {
    switch (activeView) {
      case 'cases':
        if (selectedCaseId) {
            return (
              <ErrorBoundary>
                <CaseDetails caseId={selectedCaseId} onBack={() => setSelectedCaseId(null)} />
              </ErrorBoundary>
            );
        }
        return (
          <ErrorBoundary>
            <CaseManager onSelectCase={(id) => setSelectedCaseId(id)} />
          </ErrorBoundary>
        );
      case 'personas':
        return (
          <ErrorBoundary>
            <Personas />
          </ErrorBoundary>
        );
      case 'simulation':
        return (
          <ErrorBoundary>
            <Simulation />
          </ErrorBoundary>
        );
      case 'tutorial':
        return (
          <ErrorBoundary>
            <Tutorial />
          </ErrorBoundary>
        );
      case 'settings':
        return (
          <ErrorBoundary>
            <Settings />
          </ErrorBoundary>
        );
      default:
        return (
          <ErrorBoundary>
            <CaseManager onSelectCase={(id) => setSelectedCaseId(id)} />
          </ErrorBoundary>
        );
    }
  };

  const handleViewChange = (view: string) => {
    setActiveView(view);
    if (view !== 'cases') {
        setSelectedCaseId(null);
    }
  };

  // State Machine Render
  switch (appState) {
    case 'HOME':
        return (
          <ErrorBoundary>
            <Home onStart={handleStart} />
          </ErrorBoundary>
        );
    case 'ONBOARDING_KEY':
        return (
          <ErrorBoundary>
            <Onboarding step="API_KEY" onComplete={handleKeySubmit} />
          </ErrorBoundary>
        );
    case 'ONBOARDING_NAME':
        return (
          <ErrorBoundary>
            <Onboarding step="USER_NAME" onComplete={handleNameSubmit} />
          </ErrorBoundary>
        );
    case 'APP':
        return (
            <Layout activeView={activeView} onChangeView={handleViewChange}>
              {renderContent()}
            </Layout>
        );
  }
};

export default App;