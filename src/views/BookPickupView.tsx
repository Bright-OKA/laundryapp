import React, { useMemo, useState } from 'react';
import { useLuxeWash } from '../context/LuxeWashContext';
import { GHS_PER_USD } from '../data/mockData';

const HAMPER_VOLUMES = [
  { id: 'petite', name: 'Petite Tote', desc: '~3 kg (8-10 pcs)', icon: 'shopping_bag' },
  { id: 'medium', name: 'Medium Hamper', desc: '~7 kg (Standard)', icon: 'inventory_2' },
  { id: 'grand', name: 'Grand Wardrobe', desc: '~12 kg (Bulk load)', icon: 'luggage' },
];

const PICKUP_DAYS = [
  { id: 'Today · Oct 23', top: 'Today', day: '23', month: 'Oct' },
  { id: 'Tomorrow · Oct 24', top: 'Tomorrow', day: '24', month: 'Oct' },
  { id: 'Fri · Oct 25', top: 'Fri', day: '25', month: 'Oct' },
  { id: 'Sat · Oct 26', top: 'Sat', day: '26', month: 'Oct' },
];

const TIME_WINDOWS = [
  { id: '08:00 - 10:00 AM', period: 'Morning', icon: 'wb_twilight' },
  { id: '10:00 - 12:00 PM', period: 'Midday', icon: 'wb_sunny' },
  { id: '02:00 - 04:00 PM', period: 'Afternoon', icon: 'light_mode' },
  { id: '05:00 - 07:00 PM', period: 'Evening', icon: 'nights_stay' },
];

const CARE_PREF_TAGS = [
  'Separate whites',
  'Hypoallergenic detergent',
  'Light starch on business shirts',
  'Fold shirts / Hang dresses',
  'Zero fragrance rinse',
];

export const BookPickupView: React.FC = () => {
  const {
    setRoute,
    hamper,
    hamperSubtotalUsd,
    specialInstructions,
    setSpecialInstructions,
    addresses,
    addAddress,
    walletBalanceUsd,
    activeVoucherCode,
    setActiveVoucherCode,
    vouchers,
    placeBookingOrder,
    pushToast,
  } = useLuxeWash();

  const [selectedVolume, setSelectedVolume] = useState('medium');
  const [selectedDay, setSelectedDay] = useState(PICKUP_DAYS[1].id);
  const [selectedWindow, setSelectedWindow] = useState(TIME_WINDOWS[3].id);
  const [turnaround, setTurnaround] = useState<'standard' | 'express'>('standard');
  const [selectedAddressId, setSelectedAddressId] = useState(addresses[0]?.id || 'addr-home');
  const [selectedCareTags, setSelectedCareTags] = useState<string[]>([
    'Separate whites',
    'Hypoallergenic detergent',
  ]);
  const [paymentChannel, setPaymentChannel] = useState<'momo' | 'vault' | 'card' | 'pod'>('momo');
  const [momoPhone, setMomoPhone] = useState('24 412 8990');
  const [cardLast4, setCardLast4] = useState('4242');
  const [promoInput, setPromoInput] = useState(activeVoucherCode || 'LUXE20');

  // Add Address Modal
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newStreet, setNewStreet] = useState('');
  const [newDistrict, setNewDistrict] = useState('');
  const [newPhone, setNewPhone] = useState('+233 24 ');
  const [newInstructions, setNewInstructions] = useState('Leave with reception concierge');

  const toggleCareTag = (tag: string) => {
    setSelectedCareTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const baseSubtotalUsd = hamper.length > 0 ? hamperSubtotalUsd : 36.0;
  const expressFeeUsd = turnaround === 'express' ? 2.33 : 0; // ~35 GHS
  const returnDeliveryUsd = 2.5;

  const matchedVoucher = useMemo(
    () => vouchers.find((v) => v.code.toUpperCase() === activeVoucherCode.trim().toUpperCase()),
    [vouchers, activeVoucherCode]
  );

  const discountUsd = useMemo(() => {
    if (!matchedVoucher) return 0;
    if (matchedVoucher.discountType === 'percent') {
      return Number(((baseSubtotalUsd * matchedVoucher.discountValue) / 100).toFixed(2));
    }
    if (matchedVoucher.discountType === 'express') {
      return expressFeeUsd;
    }
    return Math.min(baseSubtotalUsd, matchedVoucher.discountValue);
  }, [matchedVoucher, baseSubtotalUsd, expressFeeUsd]);

  const totalDueUsd = Math.max(0, Number((baseSubtotalUsd + returnDeliveryUsd + expressFeeUsd - discountUsd).toFixed(2)));
  const totalDueGhs = Number((totalDueUsd * GHS_PER_USD).toFixed(2));

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    const found = vouchers.find((v) => v.code === code);
    if (!found) {
      pushToast('Invalid Voucher Code', 'Try LUXE20 or LUXEHOME10 for instant savings.', 'warning');
      return;
    }
    setActiveVoucherCode(code);
    pushToast('Voucher Applied', `${found.title} (${found.code}) applied to your summary.`, 'success');
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim() || !newStreet.trim()) return;
    addAddress({
      label: newLabel.trim(),
      street: newStreet.trim(),
      district: newDistrict.trim() || 'Cantonments, Accra',
      phone: newPhone.trim(),
      instructions: newInstructions.trim(),
      type: 'home',
    });
    setAddressModalOpen(false);
    setNewLabel('');
    setNewStreet('');
    setNewDistrict('');
  };

  const handleConfirmBooking = () => {
    if (paymentChannel === 'vault' && walletBalanceUsd < totalDueUsd) {
      pushToast(
        'Insufficient Vault Balance',
        `Balance $${walletBalanceUsd.toFixed(2)} is below $${totalDueUsd.toFixed(2)}. Please top up or select MoMo.`,
        'error'
      );
      return;
    }
    placeBookingOrder({
      hamperVolume: selectedVolume,
      pickupDay: selectedDay,
      pickupWindow: selectedWindow,
      turnaround,
      addressId: selectedAddressId,
      careTags: selectedCareTags,
      notes: specialInstructions,
      paymentChannel,
      momoPhone,
      appliedVoucherCode: matchedVoucher?.code,
      totalUsd: totalDueUsd,
    });
  };

  return (
    <div className="w-full max-w-[1120px] mx-auto px-4 lg:px-10 py-8">
      {/* Top Progress Breadcrumb Stepper */}
      <div className="w-full mb-8 bg-surface-container-lowest rounded-4xl p-4 lg:p-6 shadow-sm">
        <div className="flex items-center justify-between overflow-x-auto gap-3 pb-1 no-scrollbar">
          <div className="flex items-center gap-2 min-w-max">
            <span className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center text-[11px] font-bold">
              <span className="material-symbols-outlined text-[16px]">check</span>
            </span>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-on-surface uppercase tracking-wider">Step 1 &amp; 2</span>
              <span className="text-[12px] text-primary font-semibold">Care &amp; Weight</span>
            </div>
          </div>
          <span className="w-8 h-[2px] bg-primary/20 shrink-0" />
          <div className="flex items-center gap-2 min-w-max">
            <span className="w-7 h-7 rounded-full bg-primary-container text-on-primary flex items-center justify-center text-[11px] font-bold shadow-sm ring-4 ring-tertiary-fixed/40">
              3
            </span>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-primary uppercase tracking-wider">Step 3</span>
              <span className="text-[12px] text-on-surface font-semibold">Schedule Valet</span>
            </div>
          </div>
          <span className="w-8 h-[2px] bg-outline-variant/30 shrink-0" />
          <div className="flex items-center gap-2 min-w-max">
            <span className="w-7 h-7 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center text-[11px] font-bold">
              4
            </span>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Step 4</span>
              <span className="text-[12px] text-on-surface-variant font-semibold">Pickup Address</span>
            </div>
          </div>
          <span className="w-8 h-[2px] bg-outline-variant/30 shrink-0" />
          <div className="flex items-center gap-2 min-w-max">
            <span className="w-7 h-7 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center text-[11px] font-bold">
              5
            </span>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Step 5</span>
              <span className="text-[12px] text-on-surface-variant font-semibold">Couture Care</span>
            </div>
          </div>
          <span className="w-8 h-[2px] bg-outline-variant/30 shrink-0" />
          <div className="flex items-center gap-2 min-w-max">
            <span className="w-7 h-7 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center text-[11px] font-bold">
              6
            </span>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Step 6</span>
              <span className="text-[12px] text-on-surface-variant font-semibold">Review &amp; Pay</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form & Scheduling Wizard (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-8">
          {/* Section: Item Manifest & Bag Estimator */}
          <div className="bg-surface-container-lowest rounded-4xl p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-tertiary uppercase tracking-widest">Garment Roster</span>
              <button
                type="button"
                onClick={() => setRoute('services-and-pricing')}
                className="text-[12px] font-semibold text-secondary hover:text-primary transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>Modify Selection</span>
                <span className="material-symbols-outlined text-[16px]">edit</span>
              </button>
            </div>
            <h1 className="text-[22px] font-semibold text-on-surface">Selected Services &amp; Fabrics</h1>

            {/* Selected Items Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {(hamper.length > 0
                ? hamper.slice(0, 6)
                : [
                    {
                      id: 'd-1',
                      serviceId: 'wash-fold',
                      name: 'Daily Laundry',
                      unitPriceUsd: 3,
                      unitLabel: 'kg',
                      quantity: 6,
                      meta: 'Wash & Steam Press',
                    },
                    {
                      id: 'd-2',
                      serviceId: 'dry-clean',
                      name: 'Dry Cleaning',
                      unitPriceUsd: 6,
                      unitLabel: 'piece',
                      quantity: 2,
                      meta: '2x Bespoke Suits',
                    },
                    {
                      id: 'd-3',
                      serviceId: 'bedding',
                      name: 'Bedding Care',
                      unitPriceUsd: 6,
                      unitLabel: 'set',
                      quantity: 1,
                      meta: '1x Queen Down Duvet',
                    },
                  ]
              ).map((item) => (
                <div key={item.id} className="p-3.5 rounded-2xl bg-surface-container-low flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-semibold text-on-surface truncate">{item.name}</span>
                    <span className="material-symbols-outlined text-primary text-[18px] shrink-0">
                      {item.serviceId === 'dry-clean'
                        ? 'dry_cleaning'
                        : item.serviceId === 'bedding'
                          ? 'bed'
                          : 'local_laundry_service'}
                    </span>
                  </div>
                  <p className="text-[12px] text-on-surface-variant truncate">{item.meta}</p>
                  <div className="mt-1 flex items-center justify-between text-[12px]">
                    <span className="font-semibold text-primary tabular-nums">
                      {item.quantity} {item.unitLabel}
                    </span>
                    <span className="font-semibold text-on-surface tabular-nums">
                      ${(item.unitPriceUsd * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Bag Size Visual Estimator */}
            <div className="mt-2 pt-2">
              <span className="text-[14px] font-semibold text-on-surface mb-2.5 block">
                Estimated Hamper Volume
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {HAMPER_VOLUMES.map((vol) => {
                  const active = selectedVolume === vol.id;
                  return (
                    <button
                      key={vol.id}
                      type="button"
                      onClick={() => setSelectedVolume(vol.id)}
                      className={`p-3.5 rounded-2xl text-left transition-all flex flex-col gap-2 relative cursor-pointer ${
                        active
                          ? 'bg-surface-container-high shadow-sm ring-2 ring-primary'
                          : 'bg-surface hover:bg-surface-container'
                      }`}
                    >
                      {active && (
                        <span className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-tertiary-fixed-dim text-on-tertiary-fixed flex items-center justify-center">
                          <span className="material-symbols-outlined text-[12px] font-bold">check</span>
                        </span>
                      )}
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          active ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface-variant'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px]">{vol.icon}</span>
                      </div>
                      <div>
                        <div className={`text-[13px] font-semibold ${active ? 'text-primary' : 'text-on-surface'}`}>
                          {vol.name}
                        </div>
                        <div className="text-[12px] text-on-surface-variant">{vol.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Section: Schedule Date & Slot Selection */}
          <div className="bg-surface-container-lowest rounded-4xl p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[22px] font-semibold text-on-surface">Valet Pickup Schedule</h2>
              <span className="text-[11px] font-semibold text-primary">Accra Metro Zone 1</span>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-semibold text-on-surface-variant">Select Day</span>
              <div className="grid grid-cols-4 gap-2 sm:gap-3">
                {PICKUP_DAYS.map((d) => {
                  const active = selectedDay === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSelectedDay(d.id)}
                      className={`p-3 rounded-2xl text-center transition-all relative cursor-pointer ${
                        active
                          ? 'bg-primary text-on-primary shadow-md'
                          : 'bg-surface text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      <span
                        className={`block text-[10px] font-bold uppercase ${
                          active ? 'text-primary-fixed' : 'text-on-surface-variant'
                        }`}
                      >
                        {d.top}
                      </span>
                      <span className="block text-[18px] font-bold mt-0.5 tabular-nums">{d.day}</span>
                      <span
                        className={`block text-[12px] ${
                          active ? 'text-primary-fixed' : 'text-on-surface-variant'
                        }`}
                      >
                        {d.month}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2 mt-1">
              <span className="text-[13px] font-semibold text-on-surface-variant">Pick Concierge Window</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {TIME_WINDOWS.map((slot) => {
                  const active = selectedWindow === slot.id;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setSelectedWindow(slot.id)}
                      className={`px-4 py-3 rounded-full flex items-center justify-between text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-primary-container text-on-primary shadow-sm'
                          : 'bg-surface text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`material-symbols-outlined text-[18px] ${
                            active ? 'text-tertiary-fixed' : 'text-on-surface-variant'
                          }`}
                        >
                          {slot.icon}
                        </span>
                        <span className="text-[13px] font-semibold tabular-nums whitespace-nowrap">
                          {slot.id}
                        </span>
                      </div>
                      {active ? (
                        <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-primary-fixed">
                          Selected
                          <span className="material-symbols-outlined text-[16px] text-tertiary-fixed">
                            check_circle
                          </span>
                        </span>
                      ) : (
                        <span className="text-[12px] text-on-surface-variant">{slot.period}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Turnaround Speed */}
            <div className="mt-2 bg-surface-container-low rounded-2xl p-4 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[15px] font-semibold text-on-surface">Turnaround Speed</span>
                  <span className="material-symbols-outlined text-tertiary text-[18px]">verified</span>
                </div>
                <p className="text-[12px] text-on-surface-variant mt-0.5">
                  Choose standard white-glove cadence or rapid express turnaround.
                </p>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setTurnaround('standard')}
                  className={`flex-1 sm:flex-initial px-4 py-2 rounded-full text-[12px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    turnaround === 'standard'
                      ? 'bg-surface-container-lowest text-on-surface shadow-sm ring-1 ring-primary/20'
                      : 'bg-surface text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Standard 24h
                </button>
                <button
                  type="button"
                  onClick={() => setTurnaround('express')}
                  className={`flex-1 sm:flex-initial px-4 py-2 rounded-full text-[12px] font-semibold transition-all flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
                    turnaround === 'express'
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'bg-surface text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <span>Express 6h</span>
                  <span className={`text-[11px] font-bold ${turnaround === 'express' ? 'text-tertiary-fixed' : 'text-primary'}`}>
                    (+GHS 35)
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Section: Address Selection */}
          <div className="bg-surface-container-lowest rounded-4xl p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[22px] font-semibold text-on-surface">Valet Dispatch Address</h2>
              <button
                type="button"
                onClick={() => setAddressModalOpen(true)}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-secondary hover:text-primary transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">add_circle</span>
                <span>Add New Address</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {addresses.map((addr) => {
                const active = selectedAddressId === addr.id;
                return (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => setSelectedAddressId(addr.id)}
                    className={`text-left p-4 rounded-2xl flex flex-col justify-between relative transition-all cursor-pointer ${
                      active
                        ? 'bg-surface-container shadow-sm ring-2 ring-primary'
                        : 'bg-surface hover:bg-surface-container'
                    }`}
                  >
                    {addr.isDefault && (
                      <span className="absolute top-3.5 right-3.5 px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[10px] font-bold uppercase tracking-wider">
                        Default
                      </span>
                    )}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`material-symbols-outlined text-[20px] ${
                            active ? 'text-primary' : 'text-on-surface-variant'
                          }`}
                        >
                          {addr.type === 'office' ? 'business' : 'home'}
                        </span>
                        <span
                          className={`text-[16px] font-bold ${active ? 'text-primary' : 'text-on-surface'}`}
                        >
                          {addr.label}
                        </span>
                      </div>
                      <p className="text-[14px] text-on-surface mt-1.5">{addr.street}</p>
                      <p className="text-[12px] text-on-surface-variant">{addr.district}</p>
                      <p className="text-[12px] text-on-surface-variant mt-1 flex items-center gap-1 tabular-nums">
                        <span className="material-symbols-outlined text-[14px]">call</span>
                        <span>{addr.phone}</span>
                      </p>
                    </div>
                    <div className="mt-4 pt-2 flex items-center justify-between">
                      <span
                        className={`text-[11px] font-semibold flex items-center gap-1 ${
                          active ? 'text-primary' : 'text-on-surface-variant'
                        }`}
                      >
                        {active && <span className="material-symbols-outlined text-[15px]">check_circle</span>}
                        <span>{addr.instructions}</span>
                      </span>
                      <span
                        className={`material-symbols-outlined text-[18px] ${
                          active ? 'text-primary' : 'text-outline'
                        }`}
                      >
                        {active ? 'radio_button_checked' : 'radio_button_unchecked'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section: Special Garment Instructions */}
          <div className="bg-surface-container-lowest rounded-4xl p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[22px] font-semibold text-on-surface">Couture Care &amp; Preferences</h2>
                <p className="text-[12px] text-on-surface-variant">
                  Select quick valet tags or describe individual fabric requirements.
                </p>
              </div>
              <span className="material-symbols-outlined text-tertiary text-[24px]">dry_cleaning</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {CARE_PREF_TAGS.map((tag) => {
                const selected = selectedCareTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleCareTag(tag)}
                    className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                      selected
                        ? 'bg-primary-container text-on-primary'
                        : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {selected ? (
                      <span className="material-symbols-outlined text-[15px]">check</span>
                    ) : (
                      <span>+</span>
                    )}
                    <span>{tag}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-semibold text-on-surface" htmlFor="garment-notes">
                Specific Item Details or Stain Warnings
              </label>
              <textarea
                id="garment-notes"
                rows={3}
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="E.g., Please treat espresso drop on left cuff of Canali charcoal blazer. Hand wash silk scarf in cold water."
                className="w-full p-4 rounded-2xl bg-surface text-on-surface text-[14px] placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-inner"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary & Payment Gateway (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-surface-container-lowest rounded-4xl p-6 shadow-md flex flex-col gap-4 lg:sticky lg:top-24">
            <div className="flex items-center justify-between pb-1">
              <h3 className="text-[18px] font-semibold text-on-surface">Order Summary</h3>
              <span className="text-[11px] font-semibold text-primary font-mono">Order #LX-8492</span>
            </div>

            {/* Cost Line Items */}
            <div className="flex flex-col gap-2 text-[14px]">
              <div className="flex items-center justify-between text-on-surface">
                <span>Subtotal ({hamper.length || 3} Services)</span>
                <span className="font-semibold tabular-nums">
                  ${baseSubtotalUsd.toFixed(2)}{' '}
                  <span className="text-[12px] text-on-surface-variant font-normal">
                    (GHS {(baseSubtotalUsd * GHS_PER_USD).toFixed(2)})
                  </span>
                </span>
              </div>
              <div className="flex items-center justify-between text-on-surface">
                <span className="flex items-center gap-1">
                  <span>Doorstep Valet Pickup</span>
                  <span className="material-symbols-outlined text-[14px] text-tertiary">star</span>
                </span>
                <span className="text-[12px] text-primary font-bold uppercase">
                  FREE <span className="text-on-surface-variant font-normal normal-case">(Gold Perk)</span>
                </span>
              </div>
              <div className="flex items-center justify-between text-on-surface">
                <span>Dedicated Return Delivery</span>
                <span className="font-semibold tabular-nums">
                  ${returnDeliveryUsd.toFixed(2)}{' '}
                  <span className="text-[12px] text-on-surface-variant font-normal">
                    (GHS {(returnDeliveryUsd * GHS_PER_USD).toFixed(2)})
                  </span>
                </span>
              </div>
              {turnaround === 'express' && (
                <div className="flex items-center justify-between text-on-surface">
                  <span>Express 6h Priority</span>
                  <span className="font-semibold tabular-nums">+${expressFeeUsd.toFixed(2)} (GHS 35.00)</span>
                </div>
              )}
              {discountUsd > 0 && matchedVoucher && (
                <div className="flex items-center justify-between text-primary">
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">sell</span>
                    <span>VIP Voucher: {matchedVoucher.code}</span>
                  </span>
                  <span className="font-semibold tabular-nums">-${discountUsd.toFixed(2)}</span>
                </div>
              )}
            </div>

            {/* Promo Code Input */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Promo code (e.g. LUXE20)"
                className="flex-1 px-3.5 py-2 rounded-full bg-surface-container-low text-xs font-mono uppercase text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                className="px-4 py-2 rounded-full bg-surface-container-high hover:bg-surface-container-highest text-primary text-xs font-semibold transition-colors cursor-pointer"
              >
                Apply
              </button>
            </div>

            {/* Total Due Box */}
            <div className="p-4 rounded-2xl bg-surface-container-low flex flex-col gap-1">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                Estimated Total Due
              </span>
              <div className="flex items-baseline justify-between">
                <span className="text-[36px] font-bold text-primary leading-none tabular-nums">
                  ${totalDueUsd.toFixed(2)}
                </span>
                <span className="text-[18px] text-on-surface font-bold tabular-nums">
                  GHS {totalDueGhs.toFixed(2)}
                </span>
              </div>
              <p className="text-[12px] text-on-surface-variant mt-1">
                Final billed weight calibrated upon arrival at LuxeWash facility.
              </p>
            </div>

            {/* Payment Method Selector */}
            <div className="flex flex-col gap-2.5 pt-1">
              <span className="text-[14px] font-semibold text-on-surface">Select Payment Channel</span>

              {/* Channel 1: Mobile Money */}
              <div
                onClick={() => setPaymentChannel('momo')}
                className={`p-4 rounded-2xl flex flex-col gap-3 cursor-pointer transition-all ${
                  paymentChannel === 'momo'
                    ? 'bg-surface-container ring-2 ring-primary'
                    : 'bg-surface hover:bg-surface-container'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[10px] font-black flex items-center justify-center">
                      MoMo
                    </span>
                    <div>
                      <span className="text-[15px] font-semibold text-on-surface block leading-tight">
                        Mobile Money
                      </span>
                      <span className="text-[12px] text-on-surface-variant">
                        MTN MoMo, Telecel Cash, AT Money
                      </span>
                    </div>
                  </div>
                  <span
                    className={`material-symbols-outlined text-[20px] ${
                      paymentChannel === 'momo' ? 'text-primary' : 'text-outline'
                    }`}
                  >
                    {paymentChannel === 'momo' ? 'radio_button_checked' : 'radio_button_unchecked'}
                  </span>
                </div>

                {paymentChannel === 'momo' && (
                  <div className="flex flex-col gap-1.5 pt-1" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center bg-surface-container-lowest rounded-full px-4 py-1.5">
                      <span className="text-[12px] font-semibold text-on-surface-variant mr-2">+233</span>
                      <input
                        type="tel"
                        value={momoPhone}
                        onChange={(e) => setMomoPhone(e.target.value)}
                        placeholder="Mobile Number"
                        className="w-full bg-transparent text-[14px] font-semibold text-on-surface focus:outline-none tabular-nums"
                      />
                      <span className="material-symbols-outlined text-[18px] text-tertiary">bolt</span>
                    </div>
                    <span className="text-[11px] text-on-surface-variant flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">info</span>
                      <span>An approval prompt will be sent directly to your handset.</span>
                    </span>
                  </div>
                )}
              </div>

              {/* Channel 2: LuxeWash Vault */}
              <button
                type="button"
                onClick={() => setPaymentChannel('vault')}
                className={`p-4 rounded-2xl flex items-center justify-between text-left transition-all cursor-pointer ${
                  paymentChannel === 'vault'
                    ? 'bg-surface-container ring-2 ring-primary'
                    : 'bg-surface hover:bg-surface-container'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-primary text-[22px]">
                    account_balance_wallet
                  </span>
                  <div>
                    <span className="text-[15px] font-semibold text-on-surface block leading-tight">
                      LuxeWash Vault
                    </span>
                    <span className="text-[12px] text-on-surface-variant tabular-nums">
                      Balance: ${walletBalanceUsd.toFixed(2)} (GHS {(walletBalanceUsd * GHS_PER_USD).toFixed(2)})
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high text-primary text-[11px] font-semibold">
                  1-Tap Pay
                </span>
              </button>

              {/* Channel 3: Card */}
              <div
                onClick={() => setPaymentChannel('card')}
                className={`p-4 rounded-2xl flex flex-col gap-2 cursor-pointer transition-all ${
                  paymentChannel === 'card'
                    ? 'bg-surface-container ring-2 ring-primary'
                    : 'bg-surface hover:bg-surface-container'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-on-surface-variant text-[22px]">
                      credit_card
                    </span>
                    <div>
                      <span className="text-[15px] font-semibold text-on-surface block leading-tight">
                        Credit or Debit Card
                      </span>
                      <span className="text-[12px] text-on-surface-variant">Visa, Mastercard, Amex</span>
                    </div>
                  </div>
                  <span
                    className={`material-symbols-outlined text-[20px] ${
                      paymentChannel === 'card' ? 'text-primary' : 'text-outline'
                    }`}
                  >
                    {paymentChannel === 'card' ? 'radio_button_checked' : 'radio_button_unchecked'}
                  </span>
                </div>
                {paymentChannel === 'card' && (
                  <div className="pt-1" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="text"
                      maxLength={4}
                      value={cardLast4}
                      onChange={(e) => setCardLast4(e.target.value)}
                      aria-label="Card ending digits"
                      className="w-full px-3.5 py-2 rounded-full bg-surface-container-lowest text-xs font-mono text-on-surface focus:outline-none"
                      placeholder="Card ending (e.g. 4242)"
                    />
                  </div>
                )}
              </div>

              {/* Channel 4: Pay on Delivery */}
              <button
                type="button"
                onClick={() => setPaymentChannel('pod')}
                className={`p-4 rounded-2xl flex items-center justify-between text-left transition-all cursor-pointer ${
                  paymentChannel === 'pod'
                    ? 'bg-surface-container ring-2 ring-primary'
                    : 'bg-surface hover:bg-surface-container'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-on-surface-variant text-[22px]">payments</span>
                  <div>
                    <span className="text-[15px] font-semibold text-on-surface block leading-tight">
                      Pay on Delivery
                    </span>
                    <span className="text-[12px] text-on-surface-variant">Cash or Doorstep POS</span>
                  </div>
                </div>
                <span
                  className={`material-symbols-outlined text-[20px] ${
                    paymentChannel === 'pod' ? 'text-primary' : 'text-outline'
                  }`}
                >
                  {paymentChannel === 'pod' ? 'radio_button_checked' : 'radio_button_unchecked'}
                </span>
              </button>
            </div>

            {/* Trust & Security Badges */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="flex items-center gap-2 p-2.5 rounded-2xl bg-surface">
                <span className="material-symbols-outlined text-primary text-[18px]">lock</span>
                <div className="flex flex-col">
                  <span className="text-[11px] text-on-surface font-semibold">256-Bit SSL</span>
                  <span className="text-[11px] text-on-surface-variant">Bank Grade Security</span>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-2xl bg-surface">
                <span className="material-symbols-outlined text-tertiary text-[18px]">shield</span>
                <div className="flex flex-col">
                  <span className="text-[11px] text-on-surface font-semibold">100% Care Guard</span>
                  <span className="text-[11px] text-on-surface-variant">Full Replacement Cover</span>
                </div>
              </div>
            </div>

            {/* Primary Checkout Button */}
            <button
              type="button"
              onClick={handleConfirmBooking}
              className="w-full py-4 px-6 rounded-full bg-primary-container text-on-primary text-[14px] font-bold flex items-center justify-center gap-2 shadow-lg hover:bg-primary transition-all active:scale-[0.98] mt-1 relative overflow-hidden group cursor-pointer"
            >
              <span>Confirm Booking &amp; Schedule Pickup</span>
              <span className="material-symbols-outlined text-[20px] text-tertiary-fixed">arrow_forward</span>
            </button>

            <p className="text-[12px] text-on-surface-variant text-center">
              By booking, you agree to our{' '}
              <button
                type="button"
                onClick={() => setRoute('services-and-pricing')}
                className="underline hover:text-on-surface cursor-pointer"
              >
                Terms of Care
              </button>{' '}
              and valet inspection protocols.
            </p>
          </div>
        </div>
      </div>

      {/* Add Address Modal */}
      {addressModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-inverse-surface/40 backdrop-blur-xs">
          <form
            onSubmit={handleSaveAddress}
            className="bg-surface-container-lowest w-full max-w-md rounded-4xl p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-on-surface">Add Valet Dispatch Address</h3>
              <button
                type="button"
                onClick={() => setAddressModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-on-surface block mb-1">Label</label>
                <input
                  required
                  type="text"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="e.g. East Legon Villa"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-on-surface block mb-1">Street / Residence</label>
                <input
                  required
                  type="text"
                  value={newStreet}
                  onChange={(e) => setNewStreet(e.target.value)}
                  placeholder="e.g. 14 Ambassadorial Enclave"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-on-surface block mb-1">District / City</label>
                <input
                  type="text"
                  value={newDistrict}
                  onChange={(e) => setNewDistrict(e.target.value)}
                  placeholder="East Legon, Accra"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-on-surface block mb-1">Contact Phone</label>
                <input
                  type="tel"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-on-surface block mb-1">Handover Note</label>
                <input
                  type="text"
                  value={newInstructions}
                  onChange={(e) => setNewInstructions(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddressModalOpen(false)}
                className="px-4 py-2 rounded-full bg-surface-container text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-primary text-on-primary text-sm font-semibold cursor-pointer"
              >
                Save Address
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
