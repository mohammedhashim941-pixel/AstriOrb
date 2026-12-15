import React, { Suspense, useCallback, useEffect, useState } from 'react';
import ProfileCard from './component/ProfileCard';
import ActionToolbar from './component/ActionToolbar';
import Toast from './component/Toast';
import ErrorBoundary from './component/ErrorBoundary';
import { usePrefersReducedMotion } from './utils/usePrefersReducedMotion';
import { useMediaQuery } from './utils/useMediaQuery';
import { preloadVCardPhoto } from './utils/vcard';
import { initAnalytics } from './utils/analytics';
import logo from './assets/logo.svg';
import { grain } from './assets/textures';
import './App.css';

const loadQRCodeModal = () => import('./component/QRCodeModal');
const QRCodeModal = React.lazy(loadQRCodeModal);

// Wide screens get a save panel beside the card; phones never load it.
const SavePanel = React.lazy(() => import('./component/SavePanel'));
const WIDE_QUERY = '(min-width: 900px)';

const whenIdle = (callback) => {
  if ('requestIdleCallback' in window) window.requestIdleCallback(callback, { timeout: 2000 });
  else setTimeout(callback, 300);
};

function App() {
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success' });
  const [isFlipped, setIsFlipped] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const isWide = useMediaQuery(WIDE_QUERY);

  // The card paints first; everything optional loads when the browser is free.
  useEffect(() => {
    whenIdle(() => {
      loadQRCodeModal().catch(() => {});
      preloadVCardPhoto();
      initAnalytics();
    });
  }, []);

  const handleShowToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  const handleCloseToast = useCallback(() => {
    setToast((current) => ({ ...current, message: '' }));
  }, []);

  const handleToggleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const handleOpenQR = useCallback(() => {
    setIsQRModalOpen(true);
  }, []);

  const handleCloseQR = useCallback(() => {
    setIsQRModalOpen(false);
  }, []);

  return (
    <div className="App">
      {/* Quiet backdrop: a deep field and two slow orbit rings, pure CSS. */}
      <div className="app-backdrop" aria-hidden="true">
        <div className="app-orbit app-orbit-outer" />
        <div className="app-orbit app-orbit-inner" />
      </div>

      <main className="card-container-flex">
        <div className="card-column">
          <ProfileCard
            key="v2-star-pattern"
            avatarUrl={logo}
            grainUrl={grain}
            enableTilt={!reducedMotion}
            enableMobileTilt={!reducedMotion}
            behindGlowEnabled={true}
            isFlipped={isFlipped}
          />

          <ActionToolbar
            onOpenQR={handleOpenQR}
            onShowToast={handleShowToast}
            onFlip={handleToggleFlip}
            isFlipped={isFlipped}
          />
        </div>

        {isWide && (
          <ErrorBoundary>
            <Suspense fallback={null}>
              <SavePanel onShowToast={handleShowToast} />
            </Suspense>
          </ErrorBoundary>
        )}
      </main>

      {isQRModalOpen && (
        <ErrorBoundary>
          <Suspense fallback={null}>
            <QRCodeModal isOpen onClose={handleCloseQR} onShowToast={handleShowToast} />
          </Suspense>
        </ErrorBoundary>
      )}

      <Toast message={toast.message} type={toast.type} onClose={handleCloseToast} />
    </div>
  );
}

export default App;
