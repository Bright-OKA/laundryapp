import React, { useState } from 'react';
import { useLuxeWash } from '../context/LuxeWashContext';
import { ASSETS, GHS_PER_USD, PAST_ORDERS } from '../data/mockData';
import { ResilientImage } from '../components/ResilientImage';

const QUICK_SERVICES = [
  {
    id: 'wash-fold',
    title: 'Wash & Fold',
    subtitle: 'Everyday wear, sheets & towels.',
    turnaround: '24 hrs',
    price: '$1.50',
    unit: '/kg',
    icon: 'laundry',
    isExpress: false,
  },
  {
    id: 'wash-iron',
    title: 'Wash & Iron',
    subtitle: 'Crisp business shirts & dresses.',
    turnaround: '24 hrs',
    price: '$2.20',
    unit: '/kg',
    icon: 'iron',
    isExpress: false,
  },
  {
    id: 'dry-clean',
    title: 'Dry Cleaning',
    subtitle: 'Suits, silks, woolens & couture.',
    turnaround: '48 hrs',
    price: '$4.50',
    unit: '/item',
    icon: 'dry_cleaning',
    isExpress: false,
  },
  {
    id: 'express',
    title: 'Express Valet',
    subtitle: 'Priority express cycle turnaround.',
    turnaround: 'Ready in 6 hrs',
    price: '+30%',
    unit: 'surcharge',
    icon: 'bolt',
    isExpress: true,
  },
  {
    id: 'bedding',
    title: 'Duvets & Bedding',
    subtitle: 'Heavy comforters & down quilts.',
    turnaround: '36 hrs',
    price: '$8.00',
    unit: '/set',
    icon: 'bed',
    isExpress: false,
  },
  {
    id: 'footwear',
    title: 'Shoe & Leather Spa',
    subtitle: 'Deep conditioning & suede restoration.',
    turnaround: '48 hrs',
    price: '$12.00',
    unit: '/pair',
    icon: 'roller_skating',
    isExpress: false,
  },
];

const PROMOS = [
  {
    id: 'promo-1',
    kicker: 'LIMITED TIME PROMO',
    title: '20% OFF First Dry Clean',
    desc: 'Apply promo code at checkout for delicate hand-treated wear.',
    code: 'LUXE20',
    icon: 'loyalty',
    tone: 'tertiary' as const,
  },
  {
    id: 'promo-2',
    kicker: 'MEMBER BONUS',
    title: 'Refer a Friend & Earn 250 Pts',
    desc: 'Gift your inner circle $10 off. You receive 250 points immediately.',
    code: 'luxewash.com/ref/SARAH99',
    icon: 'group_add',
    tone: 'primary' as const,
  },
  {
    id: 'promo-3',
    kicker: 'SEASONAL CODE',
    title: '$10 OFF Bedding & Curtains',
    desc: 'Applies to delicate duvet care, silk sheets & heavy drapery steam.',
    code: 'LUXEHOME10',
    icon: 'bed',
    tone: 'tertiary' as const,
  },
];

export const DashboardView: React.FC = () => {
  const {
    setRoute,
    loyaltyPoints,
    activeOrder,
    incrementServiceInHamper,
    reorderPastOrder,
    walletBalanceUsd,
    copyToClipboard,
    setChatOpen,
    pushToast,
    addresses,
  } = useLuxeWash();

  const [promoOffset, setPromoOffset] = useState(0);
  const [phoneTab, setPhoneTab] = useState<'home' | 'orders' | 'wallet' | 'profile'>('home');

  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
  const visiblePromos = [PROMOS[promoOffset % PROMOS.length], PROMOS[(promoOffset + 1) % PROMOS.length]];

  // Compute 5-stage mapping from activeOrder's 12-stage lifecycle
  const stage5Index =
    activeOrder.currentStage <= 2
      ? 1
      : activeOrder.currentStage <= 4
        ? 2
        : activeOrder.currentStage <= 7
          ? 3
          : activeOrder.currentStage <= 10
            ? 4
            : 5;

  const progressPercent = Math.min(100, Math.max(0, (stage5Index - 1) * 25));

  const stages5 = [
    { label: 'Pickup Done', icon: 'check', step: 1 },
    { label: 'Sorting', icon: 'check', step: 2 },
    { label: 'Washing', icon: 'water_drop', step: 3 },
    { label: 'Ironing', icon: 'iron', step: 4 },
    { label: 'Delivery', icon: 'check_circle', step: 5 },
  ];

  const handleQuickServiceSelect = (serviceId: string) => {
    incrementServiceInHamper(serviceId);
    pushToast('Added to Valet Hamper', 'Opening Services & Pricing catalog to customize batch.', 'success');
    setRoute('services-and-pricing');
  };

  return (
    <div className="max-w-[1120px] mx-auto w-full px-4 lg:px-10 py-5 lg:py-6 space-y-8">
      {/* User Welcome Bar with VIP Gold Badge */}
      <div className="bg-surface-container-lowest rounded-4xl p-4 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <ResilientImage
              src={ASSETS.sarahAvatar}
              alt="Sarah Jenkins"
              className="w-14 h-14 rounded-full object-cover shadow-sm"
              fallbackIcon="person"
            />
            <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-tertiary-container rounded-full ring-2 ring-surface-container-lowest" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[22px] leading-[28px] font-semibold tracking-[-0.015em] text-on-surface">
                Good morning, Sarah Jenkins!
              </h1>
              <button
                type="button"
                onClick={() => setRoute('wallet-and-loyalty')}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-bold shadow-xs hover:bg-tertiary-fixed-dim transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined material-symbols-filled text-[14px]">
                  workspace_premium
                </span>
                <span className="tabular-nums">Gold Member ({loyaltyPoints.toLocaleString()} pts)</span>
              </button>
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-on-surface-variant text-[12px]">
              <span className="material-symbols-outlined text-[16px] text-primary">near_me</span>
              <span>
                Default Pickup:{' '}
                <strong className="text-on-surface font-semibold">
                  {defaultAddr ? `${defaultAddr.district}` : 'Airport Residential Area, Accra'}
                </strong>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setRoute('order-tracking')}
            aria-label="Live order alerts"
            className="relative p-2.5 rounded-full bg-surface-container-low hover:bg-surface-container transition-colors text-on-surface-variant cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full" />
          </button>
          <button
            type="button"
            onClick={() => setRoute('support')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-low hover:bg-surface-container text-primary text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">tune</span>
            <span>Preferences</span>
          </button>
        </div>
      </div>

      {/* Main Studio Split: Left Dashboard Deck & Right Mobile Phone Companion Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Primary Operational Console (8 cols) */}
        <div className="lg:col-span-8 flex flex-col space-y-8">
          {/* Hero Card: Navy to Royal Gradient with Gold Accents */}
          <div className="relative overflow-hidden rounded-4xl bg-gradient-to-r from-primary via-primary-container to-secondary text-on-primary p-6 sm:p-8 shadow-md">
            <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-tertiary-fixed/10 blur-3xl pointer-events-none" />
            <div className="absolute right-6 bottom-4 opacity-10 text-on-primary pointer-events-none select-none">
              <span className="material-symbols-outlined text-[140px]">dry_cleaning</span>
            </div>
            <div className="relative z-10 max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-tertiary-fixed text-[10px] font-bold uppercase tracking-wider mb-2">
                <span className="material-symbols-outlined text-[14px]">eco</span>
                <span>Couture &amp; Eco-Conscious Care</span>
              </div>
              <h2 className="text-[28px] leading-[34px] font-semibold text-white mb-1.5 tracking-tight">
                Your Laundry, Fresh &amp; Pristine
              </h2>
              <p className="text-[14px] text-primary-fixed leading-relaxed mb-6">
                Eco-friendly premium garment care, picked up and delivered right to your doorstep within 24 hours.
                Hand-inspected with artisan care.
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setRoute('book-pickup')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-tertiary-fixed hover:bg-tertiary-fixed-dim text-on-tertiary-fixed text-[14px] font-semibold shadow-sm transition-transform active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">local_shipping</span>
                  <span>Book Pickup Now</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRoute('services-and-pricing')}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-[14px] font-semibold backdrop-blur-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">calculate</span>
                  <span>Calculate Instant Price</span>
                </button>
              </div>
            </div>
          </div>

          {/* Live Tracking Snapshot Card */}
          <div className="bg-surface-container-lowest rounded-4xl p-4 sm:p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-bold tracking-widest uppercase">
                  <span className="text-primary">Active Order Tracking</span>
                  <span className="text-outline">·</span>
                  <span className="text-on-surface-variant font-mono">{activeOrder.id}</span>
                </div>
                <h3 className="text-[16px] font-semibold text-on-surface mt-0.5">{activeOrder.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRoute('order-tracking')}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-primary text-[11px] font-bold hover:bg-surface-container-high transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px] text-tertiary">autorenew</span>
                  <span>Stage {activeOrder.currentStage} of 12 Active</span>
                </button>
              </div>
            </div>

            {/* 5-Stage Visual Progress Bar */}
            <div className="py-2">
              <div className="relative flex items-center justify-between">
                <div className="absolute left-4 right-4 top-4 h-1 bg-surface-container">
                  <div
                    className="h-full bg-primary transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                {stages5.map((st) => {
                  const isCompleted = st.step < stage5Index;
                  const isActive = st.step === stage5Index;
                  return (
                    <div key={st.label} className="flex flex-col items-center gap-1 z-10">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shadow-xs transition-all ${
                          isCompleted
                            ? 'bg-primary text-on-primary'
                            : isActive
                              ? 'bg-tertiary-container text-on-tertiary-container ring-4 ring-tertiary-fixed/50'
                              : 'bg-surface-container text-on-surface-variant'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {isCompleted ? 'check' : st.icon}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-bold text-center ${
                          isActive ? 'text-tertiary' : isCompleted ? 'text-on-surface' : 'text-on-surface-variant'
                        }`}
                      >
                        {st.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Courier & ETA Sub-card */}
            <div className="mt-4 bg-surface-container-low rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ResilientImage
                  src={ASSETS.courierKwame}
                  alt={activeOrder.courier.name}
                  className="w-11 h-11 rounded-full object-cover shadow-xs"
                  fallbackIcon="person"
                />
                <div>
                  <p className="text-[12px] font-semibold text-on-surface">
                    {activeOrder.courier.name}{' '}
                    <span className="font-normal text-on-surface-variant">(Valet Lead)</span>
                  </p>
                  <div className="flex items-center gap-1.5 text-on-surface-variant text-[12px]">
                    <span className="material-symbols-outlined text-[14px] text-primary">schedule</span>
                    <span>
                      Estimated Delivery:{' '}
                      <strong className="text-on-surface">{activeOrder.etaText}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 w-full sm:w-auto justify-end">
                <a
                  href={`tel:${activeOrder.courier.phone}`}
                  onClick={() => pushToast('Calling Valet', `Connecting to ${activeOrder.courier.name}...`, 'info')}
                  className="p-2 rounded-full bg-surface-container hover:bg-surface-container-high text-primary transition-colors"
                  title="Call Courier"
                >
                  <span className="material-symbols-outlined text-[18px]">call</span>
                </a>
                <button
                  type="button"
                  onClick={() => setChatOpen(true)}
                  className="p-2 rounded-full bg-surface-container hover:bg-surface-container-high text-primary transition-colors cursor-pointer"
                  title="Chat with Valet"
                >
                  <span className="material-symbols-outlined text-[18px]">chat</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRoute('order-tracking')}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-primary text-on-primary text-[12px] font-semibold ml-1 hover:bg-primary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>View Full Map</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Action Services Grid (6 Cards) */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-[10px] font-bold text-primary uppercase tracking-widest block">
                  Select &amp; Schedule
                </span>
                <h3 className="text-[18px] font-semibold text-on-surface">Garment Care Services</h3>
              </div>
              <button
                type="button"
                onClick={() => setRoute('services-and-pricing')}
                className="text-[12px] font-semibold text-primary hover:text-primary-container flex items-center gap-0.5 cursor-pointer"
              >
                <span>View Full Menu</span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {QUICK_SERVICES.map((svc) => (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => handleQuickServiceSelect(svc.id)}
                  className="text-left bg-surface-container-lowest hover:bg-surface-container-low transition-all duration-200 rounded-2xl p-4 shadow-xs hover:shadow-sm group cursor-pointer flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between w-full">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center group-hover:scale-105 transition-transform ${
                        svc.isExpress
                          ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                          : 'bg-surface-container text-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]">{svc.icon}</span>
                    </div>
                    <span
                      className={`text-[11px] font-semibold ${
                        svc.isExpress ? 'text-tertiary' : 'text-on-surface-variant'
                      }`}
                    >
                      {svc.turnaround}
                    </span>
                  </div>
                  <div className="mt-4 w-full">
                    <h4 className="text-[16px] font-semibold text-on-surface">{svc.title}</h4>
                    <p className="text-[12px] text-on-surface-variant mt-0.5">{svc.subtitle}</p>
                    <div className="mt-3 flex items-center justify-between pt-1">
                      <span
                        className={`text-[16px] font-semibold tabular-nums ${
                          svc.isExpress ? 'text-tertiary' : 'text-primary'
                        }`}
                      >
                        {svc.price}{' '}
                        <span className="text-[12px] font-normal text-on-surface-variant">{svc.unit}</span>
                      </span>
                      <span className="material-symbols-outlined text-primary opacity-0 group-hover:opacity-100 transition-opacity text-[20px]">
                        add_circle
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* VIP Privileges & Rewards Carousel */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[18px] font-semibold text-on-surface">VIP Privileges &amp; Rewards</h3>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPromoOffset((prev) => (prev - 1 + PROMOS.length) % PROMOS.length)}
                  aria-label="Previous offer"
                  className="w-8 h-8 rounded-full bg-surface-container-low hover:bg-surface-container text-on-surface flex items-center justify-center transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPromoOffset((prev) => (prev + 1) % PROMOS.length)}
                  aria-label="Next offer"
                  className="w-8 h-8 rounded-full bg-surface-container-low hover:bg-surface-container text-on-surface flex items-center justify-center transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {visiblePromos.map((promo) => (
                <div
                  key={promo.id}
                  className="relative overflow-hidden bg-gradient-to-br from-surface-container-high to-surface-container rounded-2xl p-4 shadow-xs"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-xs ${
                        promo.tone === 'tertiary'
                          ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                          : 'bg-primary-fixed text-on-primary-fixed'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[24px]">{promo.icon}</span>
                    </div>
                    <div>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider ${
                          promo.tone === 'tertiary' ? 'text-tertiary' : 'text-primary'
                        }`}
                      >
                        {promo.kicker}
                      </span>
                      <h4 className="text-[16px] font-semibold text-on-surface mt-0.5">{promo.title}</h4>
                      <p className="text-[12px] text-on-surface-variant mt-1">{promo.desc}</p>
                      {promo.id === 'promo-2' ? (
                        <button
                          type="button"
                          onClick={() => copyToClipboard(promo.code, 'Referral Link Copied')}
                          className="mt-2.5 inline-flex items-center gap-1 text-primary hover:text-primary-container text-[12px] font-semibold cursor-pointer"
                        >
                          <span>Invite Neighbors</span>
                          <span className="material-symbols-outlined text-[14px]">share</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => copyToClipboard(promo.code, 'Promo Code Copied')}
                          className="mt-2.5 inline-flex items-center gap-2 bg-surface-container-lowest px-3 py-1 rounded-full text-[11px] font-bold text-primary shadow-xs hover:bg-surface-container-low transition-colors cursor-pointer"
                        >
                          <code className="font-mono">{promo.code}</code>
                          <span className="material-symbols-outlined text-[14px]">content_copy</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* How It Works 3-Step Visual Guide */}
          <div className="bg-surface-container-lowest rounded-4xl p-5 sm:p-6 shadow-sm">
            <div className="text-center max-w-lg mx-auto mb-6">
              <span className="text-[10px] font-bold text-primary uppercase tracking-widest block">
                White Glove Protocol
              </span>
              <h3 className="text-[18px] font-semibold text-on-surface mt-0.5">
                Effortless Laundry in 3 Steps
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-full bg-surface-container-low text-primary flex items-center justify-center mb-3 shadow-xs relative">
                  <span className="material-symbols-outlined text-[24px]">touch_app</span>
                  <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-primary text-on-primary text-[10px] font-bold flex items-center justify-center">
                    1
                  </span>
                </div>
                <h4 className="text-[16px] font-semibold text-on-surface">Schedule via App</h4>
                <p className="text-[12px] text-on-surface-variant mt-1">
                  Select convenient 30-min pickup windows and custom detergent notes.
                </p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-full bg-surface-container-low text-primary flex items-center justify-center mb-3 shadow-xs relative">
                  <span className="material-symbols-outlined text-[24px]">doorbell</span>
                  <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-primary text-on-primary text-[10px] font-bold flex items-center justify-center">
                    2
                  </span>
                </div>
                <h4 className="text-[16px] font-semibold text-on-surface">Doorstep Pickup</h4>
                <p className="text-[12px] text-on-surface-variant mt-1">
                  Our uniformed valet collects your garments in weatherproof LuxeBags.
                </p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-full bg-surface-container-low text-tertiary flex items-center justify-center mb-3 shadow-xs relative">
                  <span className="material-symbols-outlined text-[24px]">inventory_2</span>
                  <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-tertiary-container text-on-tertiary-container text-[10px] font-bold flex items-center justify-center">
                    3
                  </span>
                </div>
                <h4 className="text-[16px] font-semibold text-on-surface">Crisp, Fresh Delivery</h4>
                <p className="text-[12px] text-on-surface-variant mt-1">
                  Returned perfectly folded or on cedar hangers in under 24 hours.
                </p>
              </div>
            </div>
          </div>

          {/* Recent Laundry History Mini-Table */}
          <div className="bg-surface-container-lowest rounded-4xl p-4 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-[10px] font-bold text-primary uppercase tracking-widest block">Archive</span>
                <h3 className="text-[18px] font-semibold text-on-surface">Recent Garment History</h3>
              </div>
              <button
                type="button"
                onClick={() => setRoute('order-tracking')}
                className="text-[12px] font-semibold text-primary hover:text-primary-container cursor-pointer"
              >
                View All Orders
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-surface-container-low text-on-surface-variant text-[10px] font-bold uppercase tracking-wider">
                    <th className="py-2.5 px-3 rounded-l-lg">Order ID</th>
                    <th className="py-2.5 px-3">Service</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Items</th>
                    <th className="py-2.5 px-3">Total</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right rounded-r-lg">Action</th>
                  </tr>
                </thead>
                <tbody className="text-[12px] text-on-surface divide-y divide-surface-container-low">
                  {PAST_ORDERS.map((row) => (
                    <tr key={row.id} className="hover:bg-surface-container-low/40 transition-colors">
                      <td className="py-3 px-3 font-semibold text-primary font-mono tabular-nums">{row.id}</td>
                      <td className="py-3 px-3 font-medium">{row.service}</td>
                      <td className="py-3 px-3 text-on-surface-variant">{row.date}</td>
                      <td className="py-3 px-3">{row.itemsSummary}</td>
                      <td className="py-3 px-3 font-semibold tabular-nums">${row.totalUsd.toFixed(2)}</td>
                      <td className="py-3 px-3 text-primary font-semibold">{row.status}</td>
                      <td className="py-3 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => reorderPastOrder(row)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-container-high hover:bg-surface-container-highest text-primary text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[14px]">replay</span>
                          <span>Reorder 1-Click</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Mobile Phone Companion Preview Frame (4 cols) */}
        <div className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="text-center mb-2">
            <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-surface-container-high text-primary text-[10px] font-bold uppercase tracking-wider">
              <span className="material-symbols-outlined text-[13px]">phone_iphone</span>
              <span>Mobile App Live View</span>
            </span>
          </div>

          {/* Phone Hardware Chassis Mockup */}
          <div className="mx-auto w-[340px] max-w-full h-[690px] bg-inverse-surface rounded-[44px] p-3 shadow-2xl relative flex flex-col justify-between">
            {/* Dynamic Island */}
            <div className="absolute top-5 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-30 flex items-center justify-end px-2">
              <div className="w-2.5 h-2.5 rounded-full bg-surface-variant/30" />
            </div>

            {/* Phone Inner Screen Container */}
            <div className="w-full h-full bg-surface rounded-[34px] overflow-hidden flex flex-col relative">
              {/* Mobile App Status Bar */}
              <div className="h-10 pt-2 px-6 flex items-center justify-between text-on-surface text-[11px] font-bold select-none z-20">
                <span>9:41</span>
                <div className="flex items-center gap-1 text-on-surface">
                  <span className="material-symbols-outlined text-[14px]">signal_cellular_alt</span>
                  <span className="material-symbols-outlined text-[14px]">wifi</span>
                  <span className="material-symbols-outlined text-[14px]">battery_full</span>
                </div>
              </div>

              {/* Mobile Screen Scrollable Content */}
              <div className="flex-1 overflow-y-auto px-4 pb-20 pt-1 space-y-3 no-scrollbar">
                {phoneTab === 'home' && (
                  <>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[10px] font-bold text-on-surface-variant">Welcome Back</p>
                        <p className="text-[15px] font-semibold text-on-surface">Sarah Jenkins</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[10px] font-bold">
                          Gold
                        </span>
                        <button
                          type="button"
                          onClick={() => setRoute('order-tracking')}
                          className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface cursor-pointer"
                          aria-label="Mobile alerts"
                        >
                          <span className="material-symbols-outlined text-[16px]">notifications</span>
                        </button>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-primary to-secondary text-on-primary rounded-2xl p-3 shadow-xs relative overflow-hidden">
                      <span className="text-tertiary-fixed text-[10px] font-bold uppercase">24-Hour Valet</span>
                      <h4 className="text-[17px] font-semibold text-white leading-tight">Fresh Laundry Fast</h4>
                      <p className="text-[11px] text-primary-fixed mt-1">
                        Book pickup at {defaultAddr ? defaultAddr.label : 'Airport Res.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setRoute('book-pickup')}
                        className="mt-2.5 px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-bold shadow-xs cursor-pointer"
                      >
                        Book Now
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setRoute('order-tracking')}
                      className="w-full text-left bg-surface-container-lowest rounded-2xl p-3 shadow-xs cursor-pointer hover:bg-surface-container-low transition-colors"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[11px] font-bold text-primary font-mono">
                          {activeOrder.id} Active
                        </span>
                        <span className="text-tertiary font-bold text-[11px]">
                          Stage {activeOrder.currentStage}/12
                        </span>
                      </div>
                      <div className="w-full bg-surface-container h-1.5 rounded-full mt-2 overflow-hidden">
                        <div
                          className="bg-primary h-full rounded-full transition-all duration-500"
                          style={{ width: `${Math.round((activeOrder.currentStage / 12) * 100)}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between mt-2 pt-1 text-[11px] text-on-surface-variant">
                        <span>ETA: {activeOrder.etaMinutes}m</span>
                        <span className="text-primary font-semibold">Track Valet →</span>
                      </div>
                    </button>

                    <div>
                      <p className="text-[10px] font-bold text-on-surface-variant mb-1.5">Quick Services</p>
                      <div className="grid grid-cols-4 gap-2 text-center">
                        {[
                          { id: 'wash-fold', label: 'Fold', icon: 'laundry', gold: false },
                          { id: 'wash-iron', label: 'Iron', icon: 'iron', gold: false },
                          { id: 'dry-clean', label: 'Clean', icon: 'dry_cleaning', gold: false },
                          { id: 'express', label: 'Express', icon: 'bolt', gold: true },
                        ].map((qs) => (
                          <button
                            key={qs.id}
                            type="button"
                            onClick={() => handleQuickServiceSelect(qs.id)}
                            className="bg-surface-container-lowest hover:bg-surface-container-low p-2 rounded-xl flex flex-col items-center cursor-pointer transition-colors"
                          >
                            <span
                              className={`material-symbols-outlined text-[20px] ${
                                qs.gold ? 'text-tertiary' : 'text-primary'
                              }`}
                            >
                              {qs.icon}
                            </span>
                            <span className="text-[10px] font-semibold mt-1 text-on-surface">{qs.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => copyToClipboard('LUXE20', 'Promo Code Copied')}
                      className="w-full bg-tertiary-fixed/35 hover:bg-tertiary-fixed/50 rounded-2xl p-2.5 flex items-center justify-between text-on-tertiary-fixed transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-tertiary text-[18px]">loyalty</span>
                        <span className="text-[11px]">
                          Use <strong>LUXE20</strong> for 20% off
                        </span>
                      </div>
                      <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                    </button>
                  </>
                )}

                {phoneTab === 'orders' && (
                  <div className="space-y-3">
                    <h4 className="text-[15px] font-semibold text-on-surface">Live Valet Orders</h4>
                    <div className="bg-surface-container-lowest rounded-2xl p-3 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-primary font-mono">{activeOrder.id}</span>
                        <span className="text-[11px] font-semibold text-tertiary">
                          Stage {activeOrder.currentStage}/12
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant">{activeOrder.title}</p>
                      <button
                        type="button"
                        onClick={() => setRoute('order-tracking')}
                        className="w-full py-1.5 rounded-full bg-primary text-on-primary text-xs font-semibold cursor-pointer"
                      >
                        Open Live Map
                      </button>
                    </div>
                    {PAST_ORDERS.map((p) => (
                      <div key={p.id} className="bg-surface-container-lowest rounded-2xl p-3 shadow-xs">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="font-mono text-primary">{p.id}</span>
                          <span>${p.totalUsd.toFixed(2)}</span>
                        </div>
                        <p className="text-[11px] text-on-surface-variant mt-0.5">{p.itemsSummary}</p>
                      </div>
                    ))}
                  </div>
                )}

                {phoneTab === 'wallet' && (
                  <div className="space-y-3">
                    <h4 className="text-[15px] font-semibold text-on-surface">Luxe Gold Vault</h4>
                    <div className="rounded-2xl p-4 bg-gradient-to-br from-tertiary-fixed via-tertiary-container to-tertiary text-on-tertiary-fixed shadow-md">
                      <span className="text-[10px] font-bold uppercase tracking-wider">Available Balance</span>
                      <p className="text-2xl font-bold tabular-nums mt-0.5">${walletBalanceUsd.toFixed(2)}</p>
                      <p className="text-[11px] font-mono opacity-85 tabular-nums">
                        GHS {(walletBalanceUsd * GHS_PER_USD).toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-surface-container-lowest rounded-2xl p-3 shadow-xs flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-on-surface">Loyalty Points</p>
                        <p className="text-[11px] text-on-surface-variant tabular-nums">
                          {loyaltyPoints.toLocaleString()} / 2,000 pts
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setRoute('wallet-and-loyalty')}
                        className="px-3 py-1 rounded-full bg-primary text-on-primary text-xs font-semibold cursor-pointer"
                      >
                        Top Up
                      </button>
                    </div>
                  </div>
                )}

                {phoneTab === 'profile' && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 bg-surface-container-lowest rounded-2xl p-3 shadow-xs">
                      <ResilientImage
                        src={ASSETS.sarahAvatar}
                        alt="Sarah Jenkins"
                        className="w-11 h-11 rounded-full object-cover"
                        fallbackIcon="person"
                      />
                      <div>
                        <p className="text-sm font-semibold text-on-surface">Sarah Jenkins</p>
                        <p className="text-[11px] text-on-surface-variant font-mono">LX-9082-SJ</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoute('support')}
                      className="w-full py-2 rounded-full bg-surface-container text-primary text-xs font-semibold cursor-pointer"
                    >
                      Open Care Preferences
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile Persistent Frosted Acrylic Bottom Navigation Bar */}
              <div className="absolute bottom-3 left-2.5 right-2.5 rounded-full bg-white/95 backdrop-blur-xl shadow-lg px-4 py-2 flex items-center justify-between z-30">
                <button
                  type="button"
                  onClick={() => setPhoneTab('home')}
                  className={`flex flex-col items-center relative cursor-pointer ${
                    phoneTab === 'home' ? 'text-primary' : 'text-on-surface-variant'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[18px] ${
                      phoneTab === 'home' ? 'material-symbols-filled' : ''
                    }`}
                  >
                    home
                  </span>
                  <span className="text-[9px] font-bold">Home</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPhoneTab('orders')}
                  className={`flex flex-col items-center cursor-pointer ${
                    phoneTab === 'orders' ? 'text-primary' : 'text-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">inventory_2</span>
                  <span className="text-[9px] font-semibold">Orders</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRoute('book-pickup')}
                  aria-label="Book Quick Laundry"
                  className="-mt-4 w-10 h-10 rounded-full bg-primary-container text-on-primary flex items-center justify-center shadow-md active:scale-95 transition-transform cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[22px]">add</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPhoneTab('wallet')}
                  className={`flex flex-col items-center cursor-pointer ${
                    phoneTab === 'wallet' ? 'text-primary' : 'text-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">account_balance_wallet</span>
                  <span className="text-[9px] font-semibold">Wallet</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPhoneTab('profile')}
                  className={`flex flex-col items-center cursor-pointer ${
                    phoneTab === 'profile' ? 'text-primary' : 'text-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">person</span>
                  <span className="text-[9px] font-semibold">Profile</span>
                </button>
              </div>
              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-28 h-1 bg-on-surface-variant/30 rounded-full z-40" />
            </div>
          </div>
          <p className="text-center text-[12px] text-on-surface-variant mt-3">
            Interactive companion reflects real-time app sync
          </p>
        </div>
      </div>
    </div>
  );
};
