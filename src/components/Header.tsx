import React, { useState } from 'react';
import { useLuxeWash } from '../context/LuxeWashContext';
import { ASSETS } from '../data/mockData';
import { AppRoute } from '../types/luxewash';
import { ResilientImage } from './ResilientImage';

const NAV_ITEMS: { id: AppRoute; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'services-and-pricing', label: 'Services & Pricing' },
  { id: 'book-pickup', label: 'Book Pickup' },
  { id: 'order-tracking', label: 'Order Tracking' },
  { id: 'wallet-and-loyalty', label: 'Wallet & Loyalty' },
  { id: 'support', label: 'Support' },
];

export const Header: React.FC = () => {
  const { route, setRoute, activeOrder, loyaltyPoints, hamperTotalCount } = useLuxeWash();
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (id: AppRoute) => {
    setRoute(id);
    setMobileMenuOpen(false);
    setNotifOpen(false);
  };

  return (
    <header className="fixed top-0 w-full z-50 bg-surface-container-lowest/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="h-20 max-w-[1120px] mx-auto px-4 lg:px-10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="flex items-center gap-2 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
          >
            <ResilientImage
              src={ASSETS.logo}
              alt="LuxeWash Logo"
              className="h-8 w-8 rounded-lg object-contain"
              fallbackIcon="dry_cleaning"
            />
            <span className="text-[18px] font-semibold text-primary tracking-tight whitespace-nowrap shrink-0">
              LuxeWash
            </span>
          </button>

          <nav className="hidden xl:flex items-center gap-1" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3.5 py-2 rounded-full text-[14px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-surface-container text-primary'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('book-pickup')}
            className="hidden sm:inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-full bg-primary-container text-on-primary text-[14px] font-semibold shadow-sm hover:bg-primary transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Book Pickup</span>
            {hamperTotalCount > 0 && (
              <span className="text-[11px] bg-white/20 px-1.5 py-0.5 rounded-full tabular-nums">
                {hamperTotalCount}
              </span>
            )}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Notifications"
              className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors relative cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">notifications</span>
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-error" />
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-surface-container-lowest rounded-2xl shadow-xl border border-outline-variant/30 p-4 z-50">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-on-surface">Valet Updates</span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-xs text-primary font-semibold hover:underline"
                  >
                    Close
                  </button>
                </div>
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => handleNav('order-tracking')}
                    className="w-full text-left p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors"
                  >
                    <p className="text-xs font-semibold text-primary">
                      {activeOrder.id} · Stage {activeOrder.currentStage}/12
                    </p>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {activeOrder.courier.name} ETA: {activeOrder.etaText}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('wallet-and-loyalty')}
                    className="w-full text-left p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors"
                  >
                    <p className="text-xs font-semibold text-tertiary">
                      Luxe Gold Balance · {loyaltyPoints.toLocaleString()} pts
                    </p>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Top up $100+ today for a $10 instant dividend.
                    </p>
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleNav('support')}
            aria-label="Profile and preferences"
            className="flex items-center pl-1 cursor-pointer"
          >
            <ResilientImage
              src={ASSETS.headerAvatar}
              alt="Sarah Jenkins Profile"
              className="w-8 h-8 rounded-full object-cover ring-2 ring-surface-container"
              fallbackIcon="person"
            />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="xl:hidden w-10 h-10 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors"
          >
            <span className="material-symbols-outlined text-[22px]">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="xl:hidden bg-surface-container-lowest border-t border-outline-variant/30 px-4 py-3 shadow-lg">
          <div className="flex flex-col gap-1 max-w-[1120px] mx-auto">
            {NAV_ITEMS.map((item) => {
              const isActive = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-surface-container text-primary'
                      : 'text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
