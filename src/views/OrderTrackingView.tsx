import React, { useState } from 'react';
import { useLuxeWash } from '../context/LuxeWashContext';
import { ASSETS, LIFECYCLE_STAGE_TEMPLATES } from '../data/mockData';
import { GarmentInspectionItem } from '../types/luxewash';
import { ResilientImage } from '../components/ResilientImage';

export const OrderTrackingView: React.FC = () => {
  const {
    activeOrder,
    allActiveOrders,
    selectTrackedOrder,
    advanceOrderStage,
    rescheduleDelivery,
    reportOrderIssue,
    copyToClipboard,
    setChatOpen,
    pushToast,
  } = useLuxeWash();

  const [inspectedItem, setInspectedItem] = useState<GarmentInspectionItem | null>(null);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [rescheduleSlot, setRescheduleSlot] = useState('Today at 06:30 PM');
  const [issueOpen, setIssueOpen] = useState(false);
  const [issueCategory, setIssueCategory] = useState('Garment Care Note');
  const [issueDetails, setIssueDetails] = useState('');

  const stages = LIFECYCLE_STAGE_TEMPLATES.map((tpl) => ({
    ...tpl,
    status:
      tpl.stageNumber < activeOrder.currentStage
        ? ('completed' as const)
        : tpl.stageNumber === activeOrder.currentStage
          ? ('active' as const)
          : ('pending' as const),
  }));

  const transitPercent = Math.min(100, Math.max(12, Math.round((activeOrder.currentStage / 12) * 100)));

  const handleDownloadInvoice = () => {
    const lines = [
      `LUXEWASH ATELIER — OFFICIAL TAX INVOICE`,
      `Order: ${activeOrder.id}`,
      `Date: ${activeOrder.createdDate}`,
      `Facility: ${activeOrder.facility}`,
      `Weight: ${activeOrder.weightKg} kg (${activeOrder.garmentCount} garments)`,
      `----------------------------------------`,
      ...activeOrder.manifest.map((m) => `${m.qtyLabel} ${m.title} — GH₵ ${m.priceGhs.toFixed(2)}`),
      `----------------------------------------`,
      `Subtotal: GH₵ ${activeOrder.subtotalGhs.toFixed(2)}`,
      `Pre-spotting: GH₵ ${activeOrder.stainTreatmentGhs.toFixed(2)}`,
      `Priority Express: GH₵ ${activeOrder.expressFeeGhs.toFixed(2)}`,
      `Eco-Valet Courier: GH₵ ${activeOrder.courierFeeGhs.toFixed(2)}`,
      `Gold Tier Credit: -GH₵ ${activeOrder.loyaltyDiscountGhs.toFixed(2)}`,
      `Total Charged (${activeOrder.paymentLabel}): GH₵ ${activeOrder.totalGhs.toFixed(2)}`,
      `Incl. VAT/NHIL: GH₵ ${activeOrder.vatGhs.toFixed(2)}`,
      `GRA VAT Verified · TIN: P002891240`,
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `LuxeWash-Invoice-${activeOrder.id.replace('#', '')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    pushToast('Tax Invoice Downloaded', `GRA-verified receipt for ${activeOrder.id} saved.`, 'success');
  };

  return (
    <div className="flex flex-col w-full">
      {/* Top Tracking Context & Hero Grid */}
      <section className="max-w-[1120px] mx-auto w-full px-4 lg:px-10 pt-5 pb-8">
        {allActiveOrders.length > 1 && (
          <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1">
            <span className="text-xs font-semibold text-on-surface-variant shrink-0">Active Orders:</span>
            {allActiveOrders.map((ord) => (
              <button
                key={ord.id}
                type="button"
                onClick={() => selectTrackedOrder(ord.id)}
                className={`px-3 py-1 rounded-full text-xs font-semibold font-mono transition-colors cursor-pointer shrink-0 ${
                  ord.id === activeOrder.id
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                }`}
              >
                {ord.id} (Stage {ord.currentStage}/12)
              </button>
            ))}
          </div>
        )}

        {/* Header Sub-Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-on-primary text-[11px] font-bold shadow-xs">
                LIVE TRACKING
              </span>
              <span className="text-[18px] font-semibold text-primary tracking-tight font-mono">
                Order {activeOrder.id}
              </span>
              <span className="text-[12px] text-on-surface-variant font-medium">
                {activeOrder.createdDate}
              </span>
            </div>
            <p className="text-[14px] text-on-surface-variant">
              {activeOrder.title} · Handled by {activeOrder.facility}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <button
              type="button"
              onClick={advanceOrderStage}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[12px] font-semibold hover:bg-tertiary-fixed-dim transition-all active:scale-95 shadow-xs whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">fast_forward</span>
              <span>Simulate Next Stage</span>
            </button>
            <button
              type="button"
              onClick={() =>
                copyToClipboard(
                  `https://luxewash.com/track/${activeOrder.id.replace('#', '')}`,
                  'Tracking Link Copied'
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container text-on-surface text-[12px] font-semibold hover:bg-surface-container-high transition-all active:scale-95 shadow-xs whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">share</span>
              <span>Share Status</span>
            </button>
            <button
              type="button"
              onClick={() => setChatOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary text-[12px] font-semibold hover:bg-primary-container transition-all active:scale-95 shadow-md whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">support_agent</span>
              <span>Concierge Live Desk</span>
            </button>
          </div>
        </div>

        {/* Dual Bento Top Hero: Map / Real-Time Dispatch + Valet Specialist Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Live Transit & Route Visualization (8 cols) */}
          <div className="lg:col-span-8 flex flex-col rounded-4xl bg-surface-container-lowest shadow-md overflow-hidden relative min-h-[360px]">
            <div className="w-full h-full min-h-[360px] relative">
              <ResilientImage
                src={ASSETS.mapRouteBackdrop}
                alt="Cantonments to Airport Residential live transit map"
                className="w-full h-full object-cover absolute inset-0"
                fallbackIcon="map"
                fallbackLabel="Accra Metro Live Dispatch Route"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/85 via-inverse-surface/35 to-transparent" />

              {/* Top Float: Live Telemetry Indicator */}
              <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                <div className="backdrop-blur-xl bg-surface-container-lowest/95 px-3.5 py-2 rounded-full shadow-md flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[18px]">route</span>
                  <span className="text-[12px] font-semibold text-on-surface">
                    {activeOrder.routeOrigin} → {activeOrder.routeDestination}
                  </span>
                </div>
                <div className="backdrop-blur-xl bg-primary/95 text-on-primary px-3.5 py-2 rounded-full shadow-md flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px] text-tertiary-fixed">electric_bolt</span>
                  <span className="text-[12px] font-semibold">{activeOrder.fleetName}</span>
                </div>
              </div>

              {/* Bottom Telemetry HUD Card */}
              <div className="absolute bottom-4 left-4 right-4 backdrop-blur-xl bg-surface-container-lowest/95 rounded-2xl p-4 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-primary shadow-inner shrink-0">
                    <span className="material-symbols-outlined text-[26px]">local_shipping</span>
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="text-[18px] font-semibold text-primary tabular-nums">
                        {activeOrder.etaMinutes === 0 ? 'Arrived' : `${activeOrder.etaMinutes} Minutes`}
                      </span>
                      <span className="text-[11px] font-semibold text-secondary">Optimal Route</span>
                    </div>
                    <span className="text-[12px] text-on-surface-variant tabular-nums">
                      Estimated Delivery: {activeOrder.etaText} · {activeOrder.distanceRemainingKm} km remaining
                    </span>
                  </div>
                </div>

                <div className="w-full sm:w-48 flex flex-col gap-1">
                  <div className="flex justify-between text-[10px] font-bold text-on-surface-variant">
                    <span>Facility</span>
                    <span className="text-primary">Stage {activeOrder.currentStage}/12</span>
                    <span>Destination</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary via-secondary to-tertiary-container rounded-full transition-all duration-500"
                      style={{ width: `${transitPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Valet Specialist Dossier Card (4 cols) */}
          <div className="lg:col-span-4 rounded-4xl bg-surface-container-lowest p-6 shadow-md flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-2 mb-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                  Designated Valet
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-tertiary">
                  <span className="material-symbols-outlined material-symbols-filled text-[14px]">verified</span>
                  <span>Certified Courier</span>
                </span>
              </div>

              <div className="flex items-center gap-4 mb-6">
                <div className="relative shrink-0">
                  <ResilientImage
                    src={activeOrder.courier.avatarUrl}
                    alt={activeOrder.courier.name}
                    className="w-16 h-16 rounded-full object-cover shadow-xs ring-2 ring-tertiary-container/30"
                    fallbackIcon="person"
                  />
                  <span className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-secondary ring-2 ring-surface-container-lowest" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[18px] font-semibold text-on-surface">{activeOrder.courier.name}</span>
                  <div className="flex items-center gap-1.5 text-[12px] font-medium text-on-surface-variant">
                    <span className="material-symbols-outlined material-symbols-filled text-[16px] text-tertiary-container">
                      star
                    </span>
                    <span className="font-bold text-on-surface tabular-nums">{activeOrder.courier.rating}</span>
                    <span>· {activeOrder.courier.deliveries.toLocaleString()} deliveries</span>
                  </div>
                </div>
              </div>

              <div className="bg-surface-container-low rounded-2xl p-3.5 mb-6 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] text-on-surface-variant">Vehicle</span>
                  <span className="text-[12px] font-semibold text-on-surface">{activeOrder.courier.vehicle}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[12px] text-on-surface-variant">License Plate</span>
                  <span className="px-2 py-0.5 rounded font-mono font-bold text-xs bg-surface-container-lowest text-primary shadow-xs">
                    {activeOrder.courier.plate}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[12px] text-on-surface-variant">Van Climate Care</span>
                  <span className="text-[11px] font-semibold text-secondary flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">thermostat</span>
                    <span>{activeOrder.courier.climate}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <a
                href={`tel:${activeOrder.courier.phone}`}
                onClick={() => pushToast('Calling Courier', `Dialing ${activeOrder.courier.name}...`, 'info')}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-primary-container text-on-primary text-[14px] font-semibold shadow-sm hover:bg-primary transition-all active:scale-[0.98]"
              >
                <span className="material-symbols-outlined text-[18px]">call</span>
                <span>Call Driver</span>
              </a>
              <button
                type="button"
                onClick={() => setChatOpen(true)}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-surface-container text-on-surface text-[14px] font-semibold hover:bg-surface-container-high transition-all active:scale-[0.98] cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">chat_bubble</span>
                <span>In-App Direct Message</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: 12-Stage Visual Progress Timeline */}
      <section className="w-full bg-surface-container-low py-8">
        <div className="max-w-[1120px] mx-auto px-4 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 mb-6">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-secondary block">
                Detailed Care Protocol
              </span>
              <h2 className="text-[28px] font-semibold text-on-surface">12-Stage Atelier Lifecycle</h2>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[12px] font-semibold">
                <span className="material-symbols-outlined text-[16px]">hourglass_top</span>
                <span>
                  Stage {activeOrder.currentStage} {activeOrder.currentStage === 12 ? 'Completed' : 'in Progress'}
                </span>
              </span>
              <span className="text-[12px] text-on-surface-variant">Updated 3m ago</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stages.map((st) => {
              const isCompleted = st.status === 'completed';
              const isActive = st.status === 'active';
              return (
                <div
                  key={st.stageNumber}
                  className={`rounded-2xl p-4 flex items-start gap-3 relative overflow-hidden transition-all ${
                    isActive
                      ? 'bg-surface-container-lowest shadow-xl ring-2 ring-tertiary-container/60 bg-gradient-to-br from-surface-container-lowest via-tertiary-fixed/10 to-surface-container-lowest'
                      : isCompleted
                        ? 'bg-surface-container-lowest shadow-sm'
                        : 'bg-surface-container-lowest/60 shadow-xs opacity-75'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-tertiary-container text-on-tertiary-container shadow-md'
                        : isCompleted
                          ? 'bg-surface-container text-secondary'
                          : 'bg-surface-container text-outline'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        isCompleted ? 'material-symbols-filled' : ''
                      }`}
                    >
                      {isCompleted ? 'check_circle' : st.icon}
                    </span>
                  </div>
                  <div className="flex flex-col flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-bold tabular-nums ${
                          isActive ? 'text-tertiary' : 'text-on-surface-variant'
                        }`}
                      >
                        {String(st.stageNumber).padStart(2, '0')} · {isActive ? 'ACTIVE NOW' : st.timeLabel}
                      </span>
                      <span
                        className={`text-[10px] font-bold ${
                          isActive
                            ? 'text-tertiary'
                            : isCompleted
                              ? 'text-secondary'
                              : 'text-on-surface-variant'
                        }`}
                      >
                        {isActive ? 'In Progress' : isCompleted ? 'Completed' : 'Pending'}
                      </span>
                    </div>
                    <span
                      className={`text-[15px] mt-0.5 ${
                        isActive ? 'font-bold text-on-surface' : 'font-semibold text-on-surface'
                      }`}
                    >
                      {st.title}
                    </span>
                    <p className="text-[12px] text-on-surface-variant mt-1">{st.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 3: Digital Garment Inspection Hub */}
      <section className="max-w-[1120px] mx-auto w-full px-4 lg:px-10 py-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="material-symbols-outlined text-secondary text-[20px]">camera_enhance</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                Digital Inspection Hub
              </span>
            </div>
            <h2 className="text-[28px] font-semibold text-on-surface">Itemized Fiber Proof &amp; Condition Logs</h2>
            <p className="text-[14px] text-on-surface-variant">
              High-magnification intake photography, fiber health index, and stain intervention reports.
            </p>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-surface-container text-on-surface text-[12px] font-semibold flex items-center gap-1.5 self-start md:self-auto">
            <span className="material-symbols-outlined text-[16px] text-tertiary">verified_user</span>
            <span className="tabular-nums">
              {activeOrder.garmentCount} of {activeOrder.garmentCount} Garments Inspected
            </span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeOrder.inspections.map((item) => (
            <div
              key={item.id}
              className="rounded-4xl bg-surface-container-lowest shadow-md overflow-hidden flex flex-col group"
            >
              <div className="relative h-60 bg-surface-container overflow-hidden">
                <ResilientImage
                  src={item.imageUrl}
                  alt={item.imageAlt}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  fallbackIcon="checkroom"
                  fallbackLabel={item.name}
                />
                <div className="absolute top-3 left-3 bg-inverse-surface/85 backdrop-blur-md text-inverse-on-surface px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 font-mono">
                  <span className="material-symbols-outlined text-[14px] text-tertiary-fixed">
                    center_focus_strong
                  </span>
                  <span>{item.tagId}</span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 bg-surface-container-lowest/95 backdrop-blur-md rounded-2xl p-2.5 flex items-center justify-between shadow-sm">
                  <span className="text-[11px] text-on-surface font-bold">{item.statusLabel}</span>
                  <span className="text-tertiary text-[11px] font-semibold flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">{item.statusIcon}</span>
                    <span>{item.statusTag}</span>
                  </span>
                </div>
              </div>

              <div className="p-4 flex flex-col flex-1 justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[16px] font-semibold text-on-surface">{item.name}</h3>
                    <span className="text-[11px] text-on-surface-variant font-mono shrink-0">{item.fabric}</span>
                  </div>
                  <div className="mt-2.5 p-2.5 rounded-xl bg-surface-container-low text-on-surface-variant text-[12px] flex items-start gap-2">
                    <span className="material-symbols-outlined text-[18px] text-primary shrink-0 mt-0.5">
                      task_alt
                    </span>
                    <span>
                      <strong className="text-on-surface font-semibold">{item.notesTitle}</strong> {item.notesBody}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3 mt-3">
                  <span className="text-[11px] text-on-surface-variant">{item.packaging}</span>
                  <button
                    type="button"
                    onClick={() => setInspectedItem(item)}
                    className="text-primary text-[12px] font-semibold hover:underline inline-flex items-center gap-0.5 cursor-pointer shrink-0"
                  >
                    <span>Inspect High-Res</span>
                    <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Manifest Breakdown, Receipt & Support Actions */}
      <section className="max-w-[1120px] mx-auto w-full px-4 lg:px-10 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Order Manifest Table (7 cols) */}
          <div className="lg:col-span-7 bg-surface-container-lowest rounded-4xl p-6 shadow-md flex flex-col">
            <div className="flex items-center justify-between pb-2 mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">inventory_2</span>
                <h3 className="text-[18px] font-semibold text-on-surface">Manifest Breakdown</h3>
              </div>
              <span className="text-[12px] font-semibold text-on-surface-variant tabular-nums">
                {activeOrder.garmentCount} Garments Total · {activeOrder.weightKg} kg
              </span>
            </div>

            <div className="flex flex-col gap-2 mb-4">
              {activeOrder.manifest.map((row, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between py-2.5 px-3 rounded-2xl bg-surface-container-low"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-primary font-bold text-xs tabular-nums">
                      {row.qtyLabel}
                    </span>
                    <div className="flex flex-col">
                      <span className="text-[14px] font-semibold text-on-surface">{row.title}</span>
                      <span className="text-[12px] text-on-surface-variant">{row.subtitle}</span>
                    </div>
                  </div>
                  <span className="text-[15px] font-semibold text-on-surface tabular-nums shrink-0">
                    GH₵ {row.priceGhs.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 mt-auto">
              <button
                type="button"
                onClick={handleDownloadInvoice}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface-container text-on-surface text-[12px] font-semibold hover:bg-surface-container-high transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">download</span>
                <span>Download Tax Invoice</span>
              </button>
              <span className="text-[12px] text-on-surface-variant font-mono">
                GRA VAT Verified · TIN: P002891240
              </span>
            </div>
          </div>

          {/* Financial Summary & Delivery Adjustment (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-surface-container-lowest rounded-4xl p-6 shadow-md flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-2 mb-2">
                  <h3 className="text-[18px] font-semibold text-on-surface">Payment Summary</h3>
                  <span className="text-[11px] text-secondary font-bold">{activeOrder.paymentLabel}</span>
                </div>
                <div className="space-y-2 py-2 text-[12px]">
                  <div className="flex justify-between text-on-surface-variant">
                    <span>Subtotal ({activeOrder.garmentCount} items)</span>
                    <span className="text-on-surface tabular-nums">GH₵ {activeOrder.subtotalGhs.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-on-surface-variant">
                    <span>Pre-spotting Stain Treatment</span>
                    <span className="text-on-surface tabular-nums">
                      GH₵ {activeOrder.stainTreatmentGhs.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-on-surface-variant">
                    <span>Priority Express Turnaround</span>
                    <span className="text-on-surface tabular-nums">GH₵ {activeOrder.expressFeeGhs.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-on-surface-variant">
                    <span>Eco-Valet Electric Courier</span>
                    <span className="text-on-surface tabular-nums">GH₵ {activeOrder.courierFeeGhs.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-on-surface-variant">
                    <span>LuxeLoyalty Gold Tier Credit Applied</span>
                    <span className="text-tertiary font-semibold tabular-nums">
                      - GH₵ {activeOrder.loyaltyDiscountGhs.toFixed(2)}
                    </span>
                  </div>
                </div>
                <div className="pt-3 mt-3 bg-surface-container-low rounded-2xl p-3 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block">
                      Total Charged
                    </span>
                    <span className="text-[12px] text-on-surface-variant tabular-nums">
                      Incl. GH₵ {activeOrder.vatGhs.toFixed(2)} VAT/NHIL
                    </span>
                  </div>
                  <span className="text-[22px] text-primary font-bold tabular-nums">
                    GH₵ {activeOrder.totalGhs.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-surface-container-lowest rounded-4xl p-6 shadow-md flex flex-col gap-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                Delivery Adjustment
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRescheduleOpen(true)}
                  className="py-3 px-3 rounded-full bg-surface-container text-on-surface text-[12px] font-semibold hover:bg-surface-container-high transition-all flex items-center justify-center gap-1.5 shadow-xs active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">calendar_clock</span>
                  <span>Reschedule Delivery</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIssueOpen(true)}
                  className="py-3 px-3 rounded-full bg-error-container text-on-error-container text-[12px] font-semibold hover:opacity-90 transition-all flex items-center justify-center gap-1.5 shadow-xs active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">flag</span>
                  <span>Report an Issue</span>
                </button>
              </div>
              <p className="text-[12px] text-on-surface-variant text-center mt-1">
                Need contactless drop-off? Add instructions in live chat anytime before 04:30 PM.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* High-Res Garment Inspection Lightbox */}
      {inspectedItem && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-inverse-surface/55 backdrop-blur-xs">
          <div className="bg-surface-container-lowest w-full max-w-xl rounded-4xl overflow-hidden shadow-2xl">
            <div className="relative h-72 bg-surface-container">
              <ResilientImage
                src={inspectedItem.imageUrl}
                alt={inspectedItem.imageAlt}
                className="w-full h-full object-cover"
                fallbackIcon="checkroom"
              />
              <button
                type="button"
                onClick={() => setInspectedItem(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-inverse-surface/80 text-white flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-on-surface">{inspectedItem.name}</h3>
                <span className="text-xs font-mono text-primary font-semibold">{inspectedItem.tagId}</span>
              </div>
              <p className="text-sm text-on-surface-variant">
                <strong>{inspectedItem.notesTitle}</strong> {inspectedItem.notesBody}
              </p>
              <div className="flex items-center justify-between pt-2 text-xs text-on-surface-variant">
                <span>Fabric: {inspectedItem.fabric}</span>
                <span>{inspectedItem.packaging}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-inverse-surface/45 backdrop-blur-xs">
          <div className="bg-surface-container-lowest w-full max-w-md rounded-4xl p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-semibold text-on-surface">Reschedule Delivery Window</h3>
            <p className="text-xs text-on-surface-variant">
              Select a preferred arrival window for {activeOrder.id}.
            </p>
            <div className="space-y-2">
              {['Today at 06:30 PM', 'Today at 08:00 PM', 'Tomorrow · 09:00 AM', 'Tomorrow · 01:00 PM'].map(
                (slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setRescheduleSlot(slot)}
                    className={`w-full text-left px-4 py-3 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                      rescheduleSlot === slot
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    {slot}
                  </button>
                )
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRescheduleOpen(false)}
                className="px-4 py-2 rounded-full bg-surface-container text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  rescheduleDelivery(rescheduleSlot);
                  setRescheduleOpen(false);
                }}
                className="px-5 py-2 rounded-full bg-primary text-on-primary text-sm font-semibold cursor-pointer"
              >
                Confirm Slot
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Issue Modal */}
      {issueOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-inverse-surface/45 backdrop-blur-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              reportOrderIssue(issueCategory, issueDetails);
              setIssueOpen(false);
              setIssueDetails('');
            }}
            className="bg-surface-container-lowest w-full max-w-md rounded-4xl p-6 shadow-2xl space-y-4"
          >
            <h3 className="text-lg font-semibold text-on-surface">Report an Issue or Care Request</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-on-surface block mb-1">Topic</label>
                <select
                  value={issueCategory}
                  onChange={(e) => setIssueCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm focus:outline-none"
                >
                  <option>Garment Care Note</option>
                  <option>Delivery Handover Update</option>
                  <option>Stain Inspection Query</option>
                  <option>Missing Item / Tag Check</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-on-surface block mb-1">Details</label>
                <textarea
                  rows={3}
                  value={issueDetails}
                  onChange={(e) => setIssueDetails(e.target.value)}
                  placeholder="Describe your request for our Master Care Lead..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIssueOpen(false)}
                className="px-4 py-2 rounded-full bg-surface-container text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-error text-on-error text-sm font-semibold cursor-pointer"
              >
                Submit Escalation
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
