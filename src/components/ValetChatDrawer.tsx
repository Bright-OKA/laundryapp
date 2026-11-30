import React, { useState } from 'react';
import { useLuxeWash } from '../context/LuxeWashContext';
import { ResilientImage } from './ResilientImage';

export const ValetChatDrawer: React.FC = () => {
  const { chatOpen, setChatOpen, chatMessages, sendChatMessage, activeOrder } = useLuxeWash();
  const [draft, setDraft] = useState('');

  if (!chatOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendChatMessage(draft);
    setDraft('');
  };

  return (
    <div className="fixed inset-0 z-[65] flex justify-end bg-inverse-surface/35 backdrop-blur-xs">
      <div className="w-full max-w-md bg-surface-container-lowest h-full shadow-2xl flex flex-col">
        <div className="p-4 bg-surface-container-low flex items-center justify-between border-b border-outline-variant/20">
          <div className="flex items-center gap-3">
            <ResilientImage
              src={activeOrder.courier.avatarUrl}
              alt={activeOrder.courier.name}
              className="w-10 h-10 rounded-full object-cover"
              fallbackIcon="support_agent"
            />
            <div>
              <h3 className="text-sm font-semibold text-on-surface">{activeOrder.courier.name}</h3>
              <p className="text-xs text-on-surface-variant">
                Valet Desk · {activeOrder.id}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setChatOpen(false)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high transition-colors"
            aria-label="Close chat"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-surface">
          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <span className="text-[11px] text-on-surface-variant mb-1 px-1">
                {msg.senderName} · {msg.time}
              </span>
              <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-xs ${
                  msg.sender === 'user'
                    ? 'bg-primary text-on-primary rounded-br-sm'
                    : 'bg-surface-container-lowest text-on-surface rounded-bl-sm border border-outline-variant/20'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
        </div>

        <div className="p-3 bg-surface-container-low border-t border-outline-variant/20">
          <div className="flex flex-wrap gap-1.5 mb-2.5">
            {['Leave with concierge', 'Ring bell on arrival', 'Confirm ETA'].map((quick) => (
              <button
                key={quick}
                type="button"
                onClick={() => sendChatMessage(quick)}
                className="text-xs px-2.5 py-1 rounded-full bg-surface-container text-primary font-medium hover:bg-surface-container-high transition-colors"
              >
                {quick}
              </button>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Message your valet or atelier desk..."
              className="flex-1 px-3.5 py-2.5 rounded-full bg-surface-container-lowest text-sm text-on-surface placeholder:text-outline border border-outline-variant/30 focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              type="submit"
              className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container transition-colors shrink-0"
              aria-label="Send message"
            >
              <span className="material-symbols-outlined text-[18px]">send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
