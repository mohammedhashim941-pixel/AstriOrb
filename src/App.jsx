import React, { Suspense, useCallback, useEffect, useState } from 'react';
import ProfileCard from './component/ProfileCard';
import ActionToolbar from './component/ActionToolbar';
import Toast from './component/Toast';
import ErrorBoundary from './component/ErrorBoundary';
import { usePrefersReducedMotion } from './utils/usePrefersReducedMotion';
import { preloadVCardPhoto } from './utils/vcard';
import { initAnalytics } from './utils/analytics';
import logo from './assets/logo.svg';
import { grain, shape } from './assets/textures';
import './App.css';

const loadQRCodeModal = () => import('./component/QRCodeModal');
const QRCodeModal = React.lazy(loadQRCodeModal);

const whenIdle = (callback) => {
  if ('requestIdleCallback' in window) window.requestIdleCallback(callback, { timeout: 2000 });
  else setTimeout(callback, 300);
};

function App() {
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success' });
  const [isFlipped, setIsFlipped] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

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
        <ProfileCard
          key="v2-star-pattern"
          avatarUrl={logo}
          grainUrl={grain}
          iconUrl={shape}
          enableTilt={!reducedMotion}
          enableMobileTilt={!reducedMotion}
          behindGlowEnabled={true}
          behindGlowColor="rgba(234, 146, 22, 0.45)"
          innerGradient="linear-gradient(135deg, rgba(234, 146, 22, 0.12) 0%, rgba(29, 44, 47, 0.6) 45%, rgba(7, 22, 22, 0.85) 100%)"
          isFlipped={isFlipped}
        />

        <ActionToolbar
          onOpenQR={handleOpenQR}
          onShowToast={handleShowToast}
          onFlip={handleToggleFlip}
          isFlipped={isFlipped}
        />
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
