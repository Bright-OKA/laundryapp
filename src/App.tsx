/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ToastContainer } from './components/ToastContainer';
import { ValetChatDrawer } from './components/ValetChatDrawer';
import { LuxeWashProvider, useLuxeWash } from './context/LuxeWashContext';
import { BookPickupView } from './views/BookPickupView';
import { DashboardView } from './views/DashboardView';
import { OrderTrackingView } from './views/OrderTrackingView';
import { ServicesPricingView } from './views/ServicesPricingView';
import { SupportPreferencesView } from './views/SupportPreferencesView';
import { WalletLoyaltyView } from './views/WalletLoyaltyView';

const LuxeWashShell: React.FC = () => {
  const { route, toasts, dismissToast } = useLuxeWash();

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Header />
      <main className="w-full pt-20 flex-1 bg-surface">
        {route === 'dashboard' && <DashboardView />}
        {route === 'services-and-pricing' && <ServicesPricingView />}
        {route === 'book-pickup' && <BookPickupView />}
        {route === 'order-tracking' && <OrderTrackingView />}
        {route === 'wallet-and-loyalty' && <WalletLoyaltyView />}
        {route === 'support' && <SupportPreferencesView />}
      </main>
      <Footer />
      <ValetChatDrawer />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};

export default function App() {
  return (
    <LuxeWashProvider>
      <LuxeWashShell />
    </LuxeWashProvider>
  );
}
