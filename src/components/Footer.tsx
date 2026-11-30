import React from 'react';
import { useLuxeWash } from '../context/LuxeWashContext';
import { ASSETS } from '../data/mockData';
import { ResilientImage } from './ResilientImage';

export const Footer: React.FC = () => {
  const { setRoute } = useLuxeWash();

  return (
    <footer className="w-full bg-surface-container-low mt-8 shadow-[0_-1px_4px_rgba(0,0,0,0.02)]">
      <div className="max-w-[1120px] mx-auto px-4 lg:px-10 py-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => setRoute('dashboard')}
          className="flex items-center gap-2 cursor-pointer"
        >
          <ResilientImage
            src={ASSETS.logo}
            alt="LuxeWash Logo"
            className="h-6 w-6 object-contain opacity-80 rounded"
            fallbackIcon="dry_cleaning"
          />
          <span className="text-[18px] font-semibold text-on-surface tracking-tight">LuxeWash</span>
        </button>

        <p className="text-[12px] text-on-surface-variant text-center">
          © 2025 LuxeWash Valet Garment Care. Elevated bespoke laundry &amp; couture pressing.
        </p>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setRoute('support')}
            className="text-[12px] font-semibold text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
          >
            Concierge Support
          </button>
          <button
            type="button"
            onClick={() => setRoute('services-and-pricing')}
            className="text-[12px] font-semibold text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
          >
            Terms of Care
          </button>
        </div>
      </div>
    </footer>
  );
};
