import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar } from './components/Layout/Navbar';
import { AppShell } from './components/Layout/AppShell';
import { LiveMapTab } from './components/Dashboard/LiveMapTab';
import { AlertsTab } from './components/Alerts/AlertsTab';
import { PredictionTab } from './components/Prediction/PredictionTab';
import { useGeolocation } from './hooks/useGeolocation';
import { useDisasterWebSocket } from './hooks/useDisasterWebSocket';
import { usePredictionWebSocket } from './hooks/usePredictionWebSocket';
import { useSettingsStore } from './stores/settingsStore';
import { LocationPermissionModal } from './components/LocationPermissionModal';

type Tab = 'map' | 'alerts' | 'prediction';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 30000,
    },
  },
});

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('map');
  const { isConnected } = useDisasterWebSocket();
  useGeolocation();
  usePredictionWebSocket();

  const tabComponents: Record<Tab, React.ReactNode> = {
    map: <LiveMapTab />,
    alerts: <AlertsTab />,
    prediction: <PredictionTab />,
  };

  const { uiScale } = useSettingsStore();

  return (
    <div style={{
      width: `${100 / uiScale}%`,
      height: `${100 / uiScale}%`,
      transform: `scale(${uiScale})`,
      transformOrigin: 'top left',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
    }}>
      <LocationPermissionModal />
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} isConnected={isConnected} />
      <AppShell>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', height: '100%' }}
          >
            {tabComponents[activeTab]}
          </motion.div>
        </AnimatePresence>
      </AppShell>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'var(--color-bg-card)',
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border)',
            fontFamily: 'var(--font-body)',
            fontSize: 13,
          },
        }}
      />
    </div>
  );
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}

export default App;
