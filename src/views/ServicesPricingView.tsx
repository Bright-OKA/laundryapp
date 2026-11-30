import React, { useMemo, useState } from 'react';
import { useLuxeWash } from '../context/LuxeWashContext';
import { GHS_PER_USD, SERVICE_CATALOG } from '../data/mockData';
import { ServiceCategory, StarchLevel } from '../types/luxewash';
import { ResilientImage } from '../components/ResilientImage';

const CATEGORY_TABS: { id: ServiceCategory; label: string }[] = [
  { id: 'all', label: 'All Services' },
  { id: 'wash-fold', label: 'Wash & Fold' },
  { id: 'wash-iron', label: 'Wash & Iron' },
  { id: 'dry-clean', label: 'Dry Cleaning' },
  { id: 'bedding', label: 'Home & Bedding' },
  { id: 'express', label: 'Express' },
  { id: 'footwear', label: 'Footwear' },
];

const TIER_PRESETS = [
  { id: 'eco', label: 'Eco Wash & Fold ($1.80/kg)', rate: 1.8, short: 'Eco Wash' },
  { id: 'exec', label: 'Executive Steam Iron ($2.60/kg)', rate: 2.6, short: 'Executive Iron' },
  { id: 'couture', label: 'Couture Delicates ($4.20/kg)', rate: 4.2, short: 'Couture' },
];

const STARCH_LEVELS: StarchLevel[] = ['None', 'Light', 'Medium', 'Crisp'];

export const ServicesPricingView: React.FC = () => {
  const {
    setRoute,
    hamper,
    hamperTotalCount,
    hamperSubtotalUsd,
    specialInstructions,
    setSpecialInstructions,
    selectedStarch,
    setSelectedStarch,
    incrementServiceInHamper,
    decrementServiceInHamper,
    addCustomEstimateToHamper,
    removeHamperItem,
    setChatOpen,
  } = useLuxeWash();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');
  const [weightKg, setWeightKg] = useState(8);
  const [bagCount, setBagCount] = useState(2);
  const [selectedTier, setSelectedTier] = useState(TIER_PRESETS[0]);

  const calcTotalUsd = useMemo(() => weightKg * selectedTier.rate, [weightKg, selectedTier.rate]);
  const calcTotalGhs = useMemo(() => calcTotalUsd * GHS_PER_USD, [calcTotalUsd]);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SERVICE_CATALOG.filter((svc) => {
      const catMatch = activeCategory === 'all' || svc.category === activeCategory;
      const textMatch =
        !q ||
        svc.name.toLowerCase().includes(q) ||
        svc.description.toLowerCase().includes(q) ||
        svc.features.some((f) => f.toLowerCase().includes(q));
      return catMatch && textMatch;
    });
  }, [activeCategory, searchQuery]);

  const getServiceQty = (serviceId: string) =>
    hamper.find((h) => h.serviceId === serviceId)?.quantity ?? 0;

  return (
    <div className="max-w-[1120px] mx-auto px-4 lg:px-10 py-6 w-full">
      {/* Top Editorial Header & Discovery Bar */}
      <div className="flex flex-col gap-4 mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-tertiary block mb-1">
              Couture Standards · Master Pressing
            </span>
            <h1 className="text-[32px] sm:text-[38px] leading-[1.15] font-bold text-on-surface tracking-tight">
              Garment Care Atelier &amp; Pricing Catalog
            </h1>
            <p className="text-[16px] text-on-surface-variant max-w-2xl mt-1.5">
              Bespoke laundry, hydrocarbon dry-cleaning, and restorative couture maintenance with full price
              predictability.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-surface-container-high px-4 py-2 rounded-full shrink-0">
            <span className="material-symbols-outlined material-symbols-filled text-primary text-[20px]">
              verified_user
            </span>
            <span className="text-[12px] font-semibold text-on-surface whitespace-nowrap">
              Valet Insurance Up to $1,500
            </span>
          </div>
        </div>

        {/* Search & Category Filters */}
        <div className="flex flex-col lg:flex-row items-center gap-4 mt-2">
          <div className="relative w-full lg:w-96 shrink-0">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline text-[20px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search clothes, fabrics, duvets, shoes..."
              className="w-full pl-11 pr-4 py-3 rounded-full bg-surface-container-low text-on-surface placeholder:text-outline text-[14px] shadow-xs focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/30 transition-all"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto w-full pb-1 no-scrollbar">
            {CATEGORY_TABS.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`whitespace-nowrap shrink-0 px-4 py-2 rounded-full text-[12px] font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive Pricing Calculator Widget */}
      <section className="bg-surface-container-lowest rounded-4xl p-6 lg:p-8 shadow-md relative overflow-hidden mb-8">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-secondary-fixed/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-64 h-64 bg-tertiary-fixed/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          {/* Left: Estimation Sliders */}
          <div className="flex-1 flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[26px]">calculate</span>
                <h2 className="text-[22px] font-semibold text-on-surface">Interactive Estimate Calculator</h2>
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-tertiary">
                Real-time Rates
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-surface-container-low p-4 rounded-2xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[14px] font-semibold text-on-surface">Weight Estimate</span>
                  <span className="text-[18px] font-semibold text-primary tabular-nums">{weightKg} kg</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={30}
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full accent-primary h-2 bg-surface-container-highest rounded-lg cursor-pointer"
                  aria-label="Weight Estimate in kilograms"
                />
                <div className="flex justify-between text-[12px] text-outline mt-2">
                  <span>2 kg (~1 Hamper)</span>
                  <span>15 kg</span>
                  <span>30 kg (Full Suite)</span>
                </div>
              </div>

              <div className="bg-surface-container-low p-4 rounded-2xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[14px] font-semibold text-on-surface">Valet Moisture-Bags</span>
                  <span className="text-[18px] font-semibold text-primary tabular-nums">
                    {bagCount === 1 ? '1 Bag' : `${bagCount} Bags`}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={6}
                  value={bagCount}
                  onChange={(e) => setBagCount(Number(e.target.value))}
                  className="w-full accent-primary h-2 bg-surface-container-highest rounded-lg cursor-pointer"
                  aria-label="Valet Moisture Bags count"
                />
                <div className="flex justify-between text-[12px] text-outline mt-2">
                  <span>1 Standard Bag</span>
                  <span>3 Bags</span>
                  <span>6 Commercial</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-semibold text-on-surface-variant">Care Tier Preset:</span>
              {TIER_PRESETS.map((preset) => {
                const isSelected = selectedTier.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedTier(preset)}
                    className={`text-xs font-semibold px-3.5 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-primary text-on-primary shadow-xs'
                        : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Instant Quote Conversion Card */}
          <div className="lg:w-80 bg-surface-container rounded-3xl p-6 flex flex-col justify-between shadow-sm">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-outline block">
                Projected Quotation
              </span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-[38px] leading-none font-bold text-primary tabular-nums">
                  ${calcTotalUsd.toFixed(2)}
                </span>
                <span className="text-[12px] font-semibold text-on-surface-variant">USD</span>
              </div>
              <div className="flex items-center gap-2 mt-3 bg-surface-container-highest/60 rounded-xl px-3 py-2">
                <span className="material-symbols-outlined text-[18px] text-tertiary">currency_exchange</span>
                <div className="flex flex-col">
                  <span className="text-[17px] font-semibold text-on-surface tabular-nums">
                    GH₵ {calcTotalGhs.toFixed(2)}
                  </span>
                  <span className="text-[11px] text-outline">MoMo Rate: 1 USD = 15.50 GHS</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 bg-surface-container-lowest/75 rounded-2xl p-3 flex flex-col gap-1.5">
              <div className="flex justify-between text-[12px] text-on-surface-variant">
                <span>Included Valet Seal Bag:</span>
                <span className="font-semibold text-on-surface">$0.00 (Free)</span>
              </div>
              <div className="flex justify-between text-[12px] text-on-surface-variant">
                <span>Pickup &amp; Drop-off:</span>
                <span className="font-semibold text-tertiary">Complimentary</span>
              </div>
              <button
                type="button"
                onClick={() => addCustomEstimateToHamper(weightKg, bagCount, selectedTier.rate, selectedTier.short)}
                className="mt-2 w-full py-2.5 bg-primary-container hover:bg-primary text-on-primary rounded-full text-[13px] font-semibold transition-transform active:scale-[0.98] shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">add_shopping_cart</span>
                <span>Apply Quote to Hamper</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Layout: Catalog Grid + Sticky Booking Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Catalog Grid (8 Cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {filteredServices.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-4xl p-10 text-center shadow-sm">
              <span className="material-symbols-outlined text-4xl text-outline mb-2">search_off</span>
              <h3 className="text-lg font-semibold text-on-surface">No matching garment services</h3>
              <p className="text-sm text-on-surface-variant mt-1">
                Try clearing your search or switching back to All Services.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="mt-4 px-5 py-2 rounded-full bg-primary text-on-primary text-sm font-semibold cursor-pointer"
              >
                Show All Services
              </button>
            </div>
          ) : (
            filteredServices.map((svc) => {
              const count = getServiceQty(svc.id);
              const badgeStyles =
                svc.badgeTone === 'primary'
                  ? 'bg-primary/90 text-on-primary'
                  : svc.badgeTone === 'tertiary'
                    ? 'bg-tertiary-container text-on-tertiary-container'
                    : svc.badgeTone === 'secondary'
                      ? 'bg-secondary text-on-secondary'
                      : svc.badgeTone === 'error'
                        ? 'bg-error text-on-error'
                        : 'bg-surface-container-highest text-on-surface';

              return (
                <article
                  key={svc.id}
                  className="bg-surface-container-lowest rounded-4xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row gap-4 relative overflow-hidden"
                >
                  <div className="w-full md:w-48 h-48 rounded-2xl bg-surface-container-low overflow-hidden shrink-0 relative">
                    <ResilientImage
                      src={svc.imageUrl}
                      alt={svc.imageAlt}
                      className="w-full h-full object-cover"
                      fallbackIcon="dry_cleaning"
                      fallbackLabel={svc.shortName}
                    />
                    <span
                      className={`absolute top-2.5 left-2.5 backdrop-blur-md text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${badgeStyles}`}
                    >
                      {svc.badgeText}
                    </span>
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-[18px] font-semibold text-on-surface">{svc.name}</h3>
                          <div className="flex items-center gap-1.5 text-outline mt-0.5 text-[12px]">
                            <span className="material-symbols-outlined text-[16px]">schedule</span>
                            <span>{svc.turnaround}</span>
                            <span>·</span>
                            <span className="text-tertiary font-medium">{svc.highlightTag}</span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-[22px] font-semibold text-primary tabular-nums">
                            {svc.id === 'express' ? `+$${svc.priceUsd.toFixed(2)}` : `$${svc.priceUsd.toFixed(2)}`}
                          </span>
                          <span className="text-[12px] text-outline ml-1">/ {svc.unit}</span>
                        </div>
                      </div>

                      <p className="text-[14px] text-on-surface-variant mt-2.5 leading-relaxed">
                        {svc.description}
                      </p>

                      {svc.hasStarchSelector ? (
                        <div className="flex flex-wrap items-center gap-1.5 mt-3">
                          <span className="text-[10px] font-bold text-outline uppercase mr-1">Starch:</span>
                          {STARCH_LEVELS.map((lvl) => (
                            <button
                              key={lvl}
                              type="button"
                              onClick={() => setSelectedStarch(lvl)}
                              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                                selectedStarch === lvl
                                  ? 'bg-surface-container-highest text-primary'
                                  : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                              }`}
                            >
                              {lvl}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2 mt-3 text-[11px] font-medium text-on-surface-variant">
                          {svc.features.map((f, idx) => (
                            <React.Fragment key={f}>
                              {idx > 0 && <span aria-hidden="true">·</span>}
                              <span>{f}</span>
                            </React.Fragment>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-4 mt-2 border-t border-surface-container-low">
                      <span className="text-[12px] font-semibold text-outline">
                        Select Batch ({svc.unit})
                      </span>
                      <div className="flex items-center bg-surface-container-low rounded-full p-1 shadow-xs">
                        <button
                          type="button"
                          onClick={() => decrementServiceInHamper(svc.id)}
                          aria-label={`Decrease ${svc.shortName}`}
                          className="w-8 h-8 rounded-full bg-surface-container-lowest text-on-surface flex items-center justify-center hover:bg-surface-container-high transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">remove</span>
                        </button>
                        <span className="w-12 text-center text-[15px] font-semibold text-on-surface tabular-nums">
                          {count}
                        </span>
                        <button
                          type="button"
                          onClick={() => incrementServiceInHamper(svc.id)}
                          aria-label={`Increase ${svc.shortName}`}
                          className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center hover:bg-primary transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">add</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}

          {/* Fabric Care Assurance Badges Banner */}
          <section className="bg-surface-container-high/60 rounded-4xl p-6 flex flex-col gap-4 mt-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[24px]">verified</span>
              <h3 className="text-[18px] font-semibold text-on-surface">
                The LuxeWash Atelier Care Assurance
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { icon: 'palette', title: '100% Color Fast', desc: 'Zero bleeding or pigment decay', gold: false },
                {
                  icon: 'straighten',
                  title: 'Zero Shrinkage',
                  desc: 'Calibrated low-temp vapor cycles',
                  gold: false,
                },
                { icon: 'eco', title: 'Eco-Certified', desc: 'Biodegradable Nordic detergents', gold: true },
                {
                  icon: 'build_circle',
                  title: 'Free Repairs',
                  desc: 'Complimentary mother-of-pearl buttons',
                  gold: false,
                },
              ].map((badge) => (
                <div
                  key={badge.title}
                  className="bg-surface-container-lowest p-4 rounded-2xl shadow-xs flex flex-col items-center text-center"
                >
                  <span
                    className={`material-symbols-outlined text-[28px] mb-1 ${
                      badge.gold ? 'text-tertiary' : 'text-primary'
                    }`}
                  >
                    {badge.icon}
                  </span>
                  <span className="text-[15px] font-semibold text-on-surface">{badge.title}</span>
                  <span className="text-[12px] text-outline mt-0.5">{badge.desc}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky Booking Drawer / Side Panel (4 Cols) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-4">
          <div className="bg-surface-container-lowest rounded-4xl p-6 shadow-md flex flex-col gap-4">
            <div className="flex items-center justify-between bg-surface-container-low p-3 rounded-2xl">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">local_mall</span>
                <span className="text-[17px] font-semibold text-on-surface">Selected Hamper</span>
              </div>
              <span className="bg-primary text-on-primary text-[11px] font-bold px-2.5 py-0.5 rounded-full tabular-nums">
                {hamperTotalCount} {hamperTotalCount === 1 ? 'item' : 'items'}
              </span>
            </div>

            {/* Dynamic Itemized List */}
            <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
              {hamper.length === 0 ? (
                <div className="text-center py-6 text-on-surface-variant text-sm">
                  Your hamper is empty. Tap + on any service to add garments.
                </div>
              ) : (
                hamper.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between py-2 px-2.5 bg-surface-container-low/50 rounded-xl gap-2"
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="text-[13px] font-semibold text-on-surface truncate">{item.name}</span>
                      <span className="text-[11px] text-outline">
                        {item.meta || `${item.quantity} ${item.unitLabel} · $${item.unitPriceUsd.toFixed(2)}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[14px] font-semibold text-on-surface tabular-nums">
                        ${(item.unitPriceUsd * item.quantity).toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeHamperItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-outline hover:text-error transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">close</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Subtotal & Conversion Summary */}
            <div className="bg-surface-container-low rounded-2xl p-4 flex flex-col gap-2">
              <div className="flex justify-between text-[13px] text-on-surface-variant">
                <span>Estimated Laundry Care:</span>
                <span className="font-semibold text-on-surface tabular-nums">
                  ${hamperSubtotalUsd.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-[13px] text-on-surface-variant">
                <span>Valet Concierge Bag:</span>
                <span className="font-semibold text-tertiary">Complimentary</span>
              </div>
              <div className="flex justify-between text-[17px] font-semibold text-primary pt-2 bg-surface-container-highest/50 p-2.5 rounded-xl mt-1">
                <span>Total Est. USD:</span>
                <span className="tabular-nums">${hamperSubtotalUsd.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[12px] text-outline px-1">
                <span>Ghana Cedi (MoMo):</span>
                <span className="font-semibold text-on-surface tabular-nums">
                  GH₵ {(hamperSubtotalUsd * GHS_PER_USD).toFixed(2)}
                </span>
              </div>
            </div>

            <div>
              <label className="text-[12px] font-semibold text-on-surface block mb-1.5" htmlFor="special-instructions">
                Couture Instructions / Garment Alert
              </label>
              <textarea
                id="special-instructions"
                rows={2}
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="e.g. Red wine spot on linen lapel, light starch on shirts..."
                className="w-full bg-surface-container-low text-on-surface placeholder:text-outline rounded-xl p-2.5 text-[12px] focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/30 transition-all"
              />
            </div>

            <button
              type="button"
              onClick={() => setRoute('book-pickup')}
              className="w-full py-3.5 bg-primary hover:bg-primary-container text-on-primary rounded-full text-[14px] font-semibold shadow-md hover:shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Proceed to Schedule Pickup</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>

            <div className="flex items-center justify-center gap-1.5 text-outline text-center text-[12px]">
              <span className="material-symbols-outlined text-[16px]">lock</span>
              <span>Flexible payment upon digital weigh-in</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setChatOpen(true)}
            className="text-left bg-surface-container p-4 rounded-2xl shadow-xs hover:bg-surface-container-high transition-colors flex items-center gap-4 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-full bg-tertiary-fixed flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-on-tertiary-fixed text-[20px]">support_agent</span>
            </div>
            <div>
              <h4 className="text-[14px] font-semibold text-on-surface">Personal Wardrobe Concierge</h4>
              <p className="text-[12px] text-on-surface-variant">
                Questions about haute couture fabrics? Chat with our master pressing artisan.
              </p>
            </div>
          </button>
        </aside>
      </div>
    </div>
  );
};
