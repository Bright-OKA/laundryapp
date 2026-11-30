import React, { useState } from 'react';
import { useLuxeWash } from '../context/LuxeWashContext';
import { ASSETS } from '../data/mockData';
import { CarePreferences, StarchLevel } from '../types/luxewash';
import { ResilientImage } from '../components/ResilientImage';

const FAQS = [
  {
    q: 'How is garment weight verified before billing?',
    a: 'Every sealed LuxeBag is weighed on a GRA-calibrated digital scale at intake (Stage 4). You receive a timestamped photo and exact kilogram receipt before final capture.',
  },
  {
    q: 'What if a delicate silk or cashmere garment has a stubborn stain?',
    a: 'Our Master Spot Triage specialists photograph the area under magnification, apply pH-neutral botanical enzymes, and upload before/after proof to your Digital Inspection Hub.',
  },
  {
    q: 'How does Valet Insurance up to $1,500 work?',
    a: 'All Gold & Platinum members automatically receive full replacement protection against transit loss or thermal damage across every pickup.',
  },
];

export const SupportPreferencesView: React.FC = () => {
  const { preferences, updatePreferences, setChatOpen, setRoute, pushToast, loyaltyPoints } = useLuxeWash();
  const [draft, setDraft] = useState<CarePreferences>(preferences);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [ticketTopic, setTicketTopic] = useState('Bespoke Stain Consultation');
  const [ticketMessage, setTicketMessage] = useState('');

  const handleSavePrefs = (e: React.FormEvent) => {
    e.preventDefault();
    updatePreferences(draft);
  };

  const handleSendSupport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketMessage.trim()) return;
    pushToast(
      'Concierge Request Logged',
      `Ticket for "${ticketTopic}" assigned to Cantonments Atelier Lead.`,
      'success'
    );
    setTicketMessage('');
  };

  return (
    <div className="max-w-[1120px] w-full mx-auto px-4 lg:px-10 py-6 space-y-8">
      {/* Header Profile Summary */}
      <div className="bg-surface-container-lowest rounded-4xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <ResilientImage
            src={ASSETS.sarahAvatar}
            alt="Sarah Jenkins"
            className="w-16 h-16 rounded-full object-cover shadow-sm"
            fallbackIcon="person"
          />
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-tertiary block">
              Concierge Desk &amp; Atelier Profile
            </span>
            <h1 className="text-[24px] font-semibold text-on-surface">Sarah Jenkins · LX-9082-SJ</h1>
            <p className="text-[13px] text-on-surface-variant tabular-nums">
              Gold Member ({loyaltyPoints.toLocaleString()} pts) · Airport Residential Area, Accra
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary text-[13px] font-semibold shadow-sm hover:bg-primary-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">support_agent</span>
            <span>Open Live Valet Chat</span>
          </button>
          <button
            type="button"
            onClick={() => setRoute('book-pickup')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-surface-container text-on-surface text-[13px] font-semibold hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            <span>Book Pickup</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Garment Care Preferences Form */}
        <form
          onSubmit={handleSavePrefs}
          className="lg:col-span-7 bg-surface-container-lowest rounded-4xl p-6 shadow-sm space-y-5"
        >
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary block">
              Saved Atelier Profile
            </span>
            <h2 className="text-[20px] font-semibold text-on-surface">Default Garment Care Preferences</h2>
            <p className="text-[13px] text-on-surface-variant">
              Automatically applied to every pickup unless overridden at checkout.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-on-surface block mb-1.5">Detergent Formula</label>
              <select
                value={draft.detergent}
                onChange={(e) =>
                  setDraft({ ...draft, detergent: e.target.value as CarePreferences['detergent'] })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option>Nordic Eco pH-Neutral</option>
                <option>Hypoallergenic Zero-Scent</option>
                <option>Botanical Cedar &amp; Lavender</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-on-surface block mb-1.5">Default Shirt Starch</label>
              <select
                value={draft.defaultStarch}
                onChange={(e) => setDraft({ ...draft, defaultStarch: e.target.value as StarchLevel })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option>None</option>
                <option>Light</option>
                <option>Medium</option>
                <option>Crisp</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-on-surface block mb-1.5">Packaging Standard</label>
              <select
                value={draft.packaging}
                onChange={(e) =>
                  setDraft({ ...draft, packaging: e.target.value as CarePreferences['packaging'] })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option>Mixed (Hang Shirts, Fold Casuals)</option>
                <option>Cedar Hangers + Breathable Cover</option>
                <option>Precision Folded Moisture-Lock</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-on-surface block mb-1.5">Wash Temperature</label>
              <select
                value={draft.waterTemp}
                onChange={(e) =>
                  setDraft({ ...draft, waterTemp: e.target.value as CarePreferences['waterTemp'] })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option>Cold Delicate (20°C)</option>
                <option>Eco Warm (30°C)</option>
                <option>Sanitizing (40°C)</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <label className="flex items-center justify-between p-3 rounded-2xl bg-surface-container-low cursor-pointer">
              <div>
                <span className="text-sm font-semibold text-on-surface block">SMS &amp; WhatsApp Arrival Alerts</span>
                <span className="text-xs text-on-surface-variant">
                  Receive live valet ETA updates 15 mins prior to arrival
                </span>
              </div>
              <input
                type="checkbox"
                checked={draft.smsAlerts}
                onChange={(e) => setDraft({ ...draft, smsAlerts: e.target.checked })}
                className="w-5 h-5 accent-primary"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-2xl bg-surface-container-low cursor-pointer">
              <div>
                <span className="text-sm font-semibold text-on-surface block">Contactless Concierge Handover</span>
                <span className="text-xs text-on-surface-variant">
                  Authorize doorman or building reception sign-off by default
                </span>
              </div>
              <input
                type="checkbox"
                checked={draft.doorstepContactless}
                onChange={(e) => setDraft({ ...draft, doorstepContactless: e.target.checked })}
                className="w-5 h-5 accent-primary"
              />
            </label>
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-primary text-on-primary text-[14px] font-semibold hover:bg-primary-container transition-colors cursor-pointer"
          >
            Save Care Preferences
          </button>
        </form>

        {/* Direct Concierge Ticket + FAQ */}
        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleSendSupport}
            className="bg-surface-container-lowest rounded-4xl p-6 shadow-sm space-y-4"
          >
            <h3 className="text-[18px] font-semibold text-on-surface">Message Concierge Desk</h3>
            <div>
              <label className="text-xs font-semibold text-on-surface block mb-1">Inquiry Topic</label>
              <select
                value={ticketTopic}
                onChange={(e) => setTicketTopic(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm focus:outline-none"
              >
                <option>Bespoke Stain Consultation</option>
                <option>Corporate Wardrobe Billing</option>
                <option>Pickup Window Adjustment</option>
                <option>Shoe &amp; Leather Restoration</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-on-surface block mb-1">Message</label>
              <textarea
                rows={3}
                required
                value={ticketMessage}
                onChange={(e) => setTicketMessage(e.target.value)}
                placeholder="How can our Cantonments Atelier team assist you today?"
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-primary-container text-on-primary text-sm font-semibold hover:bg-primary transition-colors cursor-pointer"
            >
              Send to Master Concierge
            </button>
          </form>

          <div className="bg-surface-container-lowest rounded-4xl p-6 shadow-sm space-y-3">
            <h3 className="text-[18px] font-semibold text-on-surface">Terms of Care &amp; FAQ</h3>
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="rounded-2xl bg-surface-container-low overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full text-left px-4 py-3 flex items-center justify-between gap-2 text-sm font-semibold text-on-surface cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <span className="material-symbols-outlined text-[18px] shrink-0">
                      {isOpen ? 'expand_less' : 'expand_more'}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="px-4 pb-3.5 text-xs text-on-surface-variant leading-relaxed">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
