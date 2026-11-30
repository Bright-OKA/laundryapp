import React, { useMemo, useRef, useState } from 'react';
import { useLuxeWash } from '../context/LuxeWashContext';
import { GHS_PER_USD } from '../data/mockData';
import { TransactionType } from '../types/luxewash';

export const WalletLoyaltyView: React.FC = () => {
  const {
    walletBalanceUsd,
    loyaltyPoints,
    vouchers,
    redeemVoucherPoints,
    topUpWallet,
    transferBalance,
    transactions,
    autoReload,
    updateAutoReload,
    copyToClipboard,
    pushToast,
  } = useLuxeWash();

  const [txFilter, setTxFilter] = useState<'all' | TransactionType>('all');
  const [showAllTx, setShowAllTx] = useState(false);

  // Top Up Modal
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [depositAmt, setDepositAmt] = useState<number>(100);
  const [provider, setProvider] = useState<'mtn' | 'telecel' | 'card'>('mtn');
  const [phoneOrAccount, setPhoneOrAccount] = useState('24 412 8901');
  const [depositing, setDepositing] = useState(false);

  // Transfer Modal
  const [transferOpen, setTransferOpen] = useState(false);
  const [recipientId, setRecipientId] = useState('LX-4421-KM');
  const [transferAmt, setTransferAmt] = useState(25);

  // Auto-Reload Config Modal
  const [autoReloadOpen, setAutoReloadOpen] = useState(false);
  const [thresholdDraft, setThresholdDraft] = useState(autoReload.thresholdUsd);
  const [reloadDraft, setReloadDraft] = useState(autoReload.reloadAmountUsd);

  const autoReloadRef = useRef<HTMLDivElement | null>(null);

  const platinumTarget = 2000;
  const pointsProgress = Math.min(100, (loyaltyPoints / platinumTarget) * 100);
  const pointsRemaining = Math.max(0, platinumTarget - loyaltyPoints);

  const filteredTx = useMemo(() => {
    const list = txFilter === 'all' ? transactions : transactions.filter((t) => t.type === txFilter);
    return showAllTx ? list : list.slice(0, 4);
  }, [transactions, txFilter, showAllTx]);

  const vaultVouchers = vouchers.filter((v) => v.code !== 'LUXE20');

  const handleAuthorizeDeposit = () => {
    if (depositAmt <= 0) return;
    setDepositing(true);
    const providerLabel =
      provider === 'mtn' ? 'MTN MoMo' : provider === 'telecel' ? 'Telecel Cash' : 'Bank Card';
    setTimeout(() => {
      topUpWallet(depositAmt, providerLabel);
      setDepositing(false);
      setTopUpOpen(false);
    }, 650);
  };

  const handleExportStatement = () => {
    const rows = [
      'LUXEWASH VALET WALLET — ACCOUNT STATEMENT',
      'Member: Sarah Jenkins (LX-9082-SJ)',
      `Available Balance: $${walletBalanceUsd.toFixed(2)} (GHS ${(walletBalanceUsd * GHS_PER_USD).toFixed(2)})`,
      `Loyalty Points: ${loyaltyPoints} pts`,
      '------------------------------------------------------',
      ...transactions.map(
        (t) =>
          `${t.reference} | ${t.title} | ${t.status} | ${
            t.amountUsd >= 0 ? '+' : '-'
          }$${Math.abs(t.amountUsd).toFixed(2)}`
      ),
    ].join('\n');
    const blob = new Blob([rows], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'LuxeWash-Wallet-Statement.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    pushToast('Statement Exported', 'Your itemized wallet ledger has been downloaded.', 'success');
  };

  return (
    <div className="max-w-[1120px] w-full mx-auto px-4 lg:px-10 py-6 flex flex-col gap-8">
      {/* Header Title Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-tertiary text-[11px] font-bold uppercase tracking-wider mb-1">
            <span className="material-symbols-outlined material-symbols-filled text-[16px]">stars</span>
            <span>Member Privileges &amp; Vault</span>
          </div>
          <h1 className="text-[28px] font-semibold text-on-surface">Valet Wallet &amp; Rewards Hub</h1>
          <p className="text-[14px] text-on-surface-variant">
            Seamless payments, high-touch loyalty dividends, and concierge credits.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-surface-container-low px-4 py-2 rounded-full shadow-xs self-start md:self-auto">
          <span className="text-[12px] font-semibold text-on-surface-variant">
            Luxe Club ID: <strong className="text-on-surface font-mono">LX-9082-SJ</strong>
          </span>
        </div>
      </div>

      {/* Top Wallet Grid: Luxe Card + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Virtual Luxe Gold Card (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col justify-between relative overflow-hidden rounded-4xl p-6 shadow-xl bg-gradient-to-br from-tertiary-fixed via-tertiary-container to-tertiary text-on-tertiary-fixed min-h-[260px]">
          <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-tertiary-fixed-dim/40 blur-2xl pointer-events-none" />
          <div className="absolute -left-10 -bottom-10 w-44 h-44 rounded-full bg-tertiary-fixed/30 blur-xl pointer-events-none" />

          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[26px] text-on-tertiary-fixed">diamond</span>
              <span className="text-[18px] tracking-tight text-on-tertiary-fixed font-bold">LuxeWash</span>
              <span className="bg-surface-container-lowest/85 text-on-surface px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide ml-1">
                {loyaltyPoints >= platinumTarget ? 'PLATINUM' : 'GOLD'}
              </span>
            </div>
            <span className="text-[12px] text-on-tertiary-fixed/85 tracking-widest font-mono font-bold">
              VALET PASS
            </span>
          </div>

          <div className="relative z-10 my-4 flex items-center gap-4">
            <div className="w-11 h-8 rounded bg-surface-container-highest/90 shadow-inner flex items-center justify-center relative overflow-hidden">
              <div className="w-full h-[1px] bg-outline/30 absolute" />
              <div className="h-full w-[1px] bg-outline/30 absolute" />
              <div className="w-4 h-4 rounded-full border border-outline/30" />
            </div>
            <span className="material-symbols-outlined text-[20px] text-on-tertiary-fixed/75">contactless</span>
          </div>

          <div className="relative z-10 flex flex-col gap-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-on-tertiary-fixed/80">
              Available Garment Credit
            </span>
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <span className="text-[38px] leading-none font-bold text-on-tertiary-fixed tracking-tight tabular-nums">
                ${walletBalanceUsd.toFixed(2)}
              </span>
              <span className="text-[15px] text-on-tertiary-fixed/85 font-mono tabular-nums">
                (GHS {(walletBalanceUsd * GHS_PER_USD).toFixed(2)})
              </span>
            </div>
          </div>

          <div className="relative z-10 flex items-end justify-between pt-3 mt-1">
            <div>
              <span className="text-[10px] font-bold uppercase text-on-tertiary-fixed/70 block">Cardholder</span>
              <span className="text-[15px] font-semibold text-on-tertiary-fixed tracking-wide">
                Sarah Jenkins
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold uppercase text-on-tertiary-fixed/70 block">Tier Level</span>
              <span className="text-[13px] font-semibold text-on-tertiary-fixed">
                {loyaltyPoints >= platinumTarget ? 'Luxe Platinum' : 'Luxe Elite Gold'}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Actions & Top Up Banner (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-4 bg-surface-container-lowest p-6 rounded-4xl shadow-sm">
          <div className="bg-surface-container-low p-4 rounded-2xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center text-primary shrink-0">
                <span className="material-symbols-outlined text-[22px]">savings</span>
              </div>
              <div className="min-w-0">
                <h4 className="text-[15px] font-semibold text-on-surface truncate">Instant Reload Dividend</h4>
                <p className="text-[12px] text-on-surface-variant truncate">
                  Top up $100 or more today and receive a complimentary $10 instant credit.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTopUpOpen(true)}
              className="shrink-0 px-4 py-1.5 rounded-full bg-primary text-on-primary text-[12px] font-semibold shadow-xs hover:bg-primary-container transition-all active:scale-[0.98] whitespace-nowrap cursor-pointer"
            >
              Claim Offer
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => setTopUpOpen(true)}
              className="flex flex-col items-center justify-center text-center p-4 bg-surface-container-low hover:bg-surface-container rounded-2xl transition-all group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary flex items-center justify-center mb-2 shadow-xs group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[24px]">add_circle</span>
              </div>
              <span className="text-[12px] font-semibold text-on-surface">Top Up</span>
              <span className="text-[10px] text-secondary font-semibold mt-0.5">Bonus Active</span>
            </button>

            <button
              type="button"
              onClick={() => setTransferOpen(true)}
              className="flex flex-col items-center justify-center text-center p-4 bg-surface-container-low hover:bg-surface-container rounded-2xl transition-all group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-surface-container-highest text-primary flex items-center justify-center mb-2 shadow-xs group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[24px]">send_money</span>
              </div>
              <span className="text-[12px] font-semibold text-on-surface">Transfer</span>
              <span className="text-[10px] text-on-surface-variant mt-0.5">Family &amp; Staff</span>
            </button>

            <button
              type="button"
              onClick={() => autoReloadRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="flex flex-col items-center justify-center text-center p-4 bg-surface-container-low hover:bg-surface-container rounded-2xl transition-all group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-surface-container-highest text-primary flex items-center justify-center mb-2 shadow-xs group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[24px]">autorenew</span>
              </div>
              <span className="text-[12px] font-semibold text-on-surface">Auto-Reload</span>
              <span className="text-[10px] text-on-surface-variant mt-0.5 tabular-nums">
                {autoReload.enabled ? `Configured ($${autoReload.reloadAmountUsd})` : 'Paused'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleExportStatement}
              className="flex flex-col items-center justify-center text-center p-4 bg-surface-container-low hover:bg-surface-container rounded-2xl transition-all group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-surface-container-highest text-primary flex items-center justify-center mb-2 shadow-xs group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[24px]">receipt_long</span>
              </div>
              <span className="text-[12px] font-semibold text-on-surface">Statement</span>
              <span className="text-[10px] text-on-surface-variant mt-0.5">Export Ledger</span>
            </button>
          </div>

          <div className="flex items-center justify-between text-on-surface-variant text-[12px] font-semibold pt-1">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-tertiary">verified_user</span>
              <span>Escrow protected &amp; instant couture releases</span>
            </div>
            <button
              type="button"
              onClick={() => setAutoReloadOpen(true)}
              className="text-primary font-semibold hover:underline cursor-pointer"
            >
              Manage Limits
            </button>
          </div>
        </div>
      </div>

      {/* Loyalty & Gamification Tier Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Tier Gauge & Platinum Progress (7 Cols) */}
        <div className="lg:col-span-7 bg-surface-container-lowest rounded-4xl p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[10px] font-bold mb-2">
                <span className="material-symbols-outlined text-[14px]">workspace_premium</span>
                <span>
                  CURRENT STATUS: {loyaltyPoints >= platinumTarget ? 'LUXE PLATINUM' : 'LUXE ELITE GOLD'}
                </span>
              </div>
              <h2 className="text-[22px] font-semibold text-on-surface">Tier Milestones &amp; VIP Perks</h2>
            </div>
            <div className="text-right tabular-nums">
              <span className="text-[20px] font-bold text-primary">{loyaltyPoints.toLocaleString()}</span>
              <span className="text-[12px] text-on-surface-variant"> / 2,000 pts</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="w-full bg-surface-container rounded-full h-3 overflow-hidden p-0.5">
              <div
                className="bg-gradient-to-r from-tertiary-container via-primary to-secondary h-full rounded-full transition-all duration-700"
                style={{ width: `${pointsProgress}%` }}
              />
            </div>
            <div className="flex justify-between items-center text-[11px] font-semibold text-on-surface-variant tabular-nums">
              <span>Gold Tier (Unlocked)</span>
              <span className="text-primary">
                {pointsRemaining > 0 ? `${pointsRemaining} pts needed for Platinum` : 'Platinum Tier Unlocked'}
              </span>
              <span>Platinum Tier (2,000 pts)</span>
            </div>
          </div>

          <div className="pt-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant block mb-2.5">
              Upcoming Platinum Privileges:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { icon: 'bolt', title: 'Free Express', desc: '6-hr priority turnaround' },
                { icon: 'dry_cleaning', title: 'Shoe Revival', desc: 'Complimentary polish' },
                { icon: 'support_agent', title: '24/7 Concierge', desc: 'Direct bespoke valet line' },
              ].map((perk) => (
                <div key={perk.title} className="bg-surface-container-low p-3 rounded-2xl flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-surface-container-highest text-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[18px]">{perk.icon}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12px] text-on-surface font-semibold truncate">{perk.title}</p>
                    <p className="text-[11px] text-on-surface-variant truncate">{perk.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Referral Program Card (5 Cols) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-primary to-primary-container text-on-primary rounded-4xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-tertiary-fixed text-[10px] font-bold uppercase tracking-wider">
                Couture Referral Club
              </span>
              <span className="material-symbols-outlined text-[24px] text-tertiary-fixed">celebration</span>
            </div>
            <h3 className="text-[22px] font-semibold text-on-primary">Give $15, Get $15</h3>
            <p className="text-[13px] text-on-primary/85 mt-1 leading-relaxed">
              Introduce your inner circle to white-glove fabric valet. They enjoy $15 towards their initial
              booking; your wallet receives $15 when they complete their wash.
            </p>
          </div>

          <div className="my-4 flex flex-col gap-1.5">
            <span className="text-[10px] font-bold text-on-primary/75 uppercase">Personal VIP Link</span>
            <div className="flex items-center gap-2 bg-surface-container-lowest/15 backdrop-blur-md p-1.5 rounded-full pl-4">
              <span className="text-[12px] text-on-primary font-mono select-all truncate">
                luxewash.com/ref/SARAH99
              </span>
              <button
                type="button"
                onClick={() => copyToClipboard('luxewash.com/ref/SARAH99', 'Referral Link Copied')}
                className="ml-auto px-4 py-1.5 bg-surface-container-lowest text-primary rounded-full text-[12px] font-semibold hover:bg-surface-container transition-all active:scale-95 shrink-0 cursor-pointer"
              >
                Copy
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-on-primary/75">Share directly:</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => copyToClipboard('luxewash.com/ref/SARAH99', 'WhatsApp Invite Ready')}
                className="w-9 h-9 rounded-full bg-surface-container-lowest/20 flex items-center justify-center text-on-primary hover:bg-surface-container-lowest/35 transition-colors cursor-pointer"
                title="Share via WhatsApp"
              >
                <span className="material-symbols-outlined text-[18px]">chat</span>
              </button>
              <button
                type="button"
                onClick={() => copyToClipboard('luxewash.com/ref/SARAH99', 'Telegram Invite Ready')}
                className="w-9 h-9 rounded-full bg-surface-container-lowest/20 flex items-center justify-center text-on-primary hover:bg-surface-container-lowest/35 transition-colors cursor-pointer"
                title="Share via Telegram"
              >
                <span className="material-symbols-outlined text-[18px]">send</span>
              </button>
              <button
                type="button"
                onClick={() => copyToClipboard('luxewash.com/ref/SARAH99', 'SMS Invite Ready')}
                className="w-9 h-9 rounded-full bg-surface-container-lowest/20 flex items-center justify-center text-on-primary hover:bg-surface-container-lowest/35 transition-colors cursor-pointer"
                title="Share via SMS"
              >
                <span className="material-symbols-outlined text-[18px]">sms</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Promo Vault & Reward Vouchers */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-[22px] font-semibold text-on-surface">Available Vouchers &amp; Promo Vault</h3>
            <p className="text-[14px] text-on-surface-variant">
              Active perks and point redemption opportunities ready for instant checkout application.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {vaultVouchers.map((v) => (
            <div
              key={v.id}
              className="bg-surface-container-lowest p-5 rounded-3xl shadow-sm border border-outline-variant/25 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div
                    className={`flex items-center gap-1.5 text-[10px] font-bold uppercase ${
                      v.accentTone === 'secondary' ? 'text-secondary' : 'text-tertiary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {v.type === 'promo' ? 'local_offer' : 'stars'}
                    </span>
                    <span>{v.tagLabel}</span>
                  </div>
                  <span className="text-[11px] font-bold text-primary tabular-nums">{v.badgeLabel}</span>
                </div>
                <h4 className="text-[16px] font-bold text-on-surface">{v.title}</h4>
                <p className="text-[12px] text-on-surface-variant mt-1 leading-relaxed">{v.description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-surface-container-high flex items-center justify-between gap-2">
                {v.type === 'promo' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(v.code, 'Promo Code Copied')}
                      className="font-mono font-bold text-[12px] bg-surface-container-low px-3 py-1.5 rounded-lg text-primary hover:bg-surface-container transition-colors cursor-pointer"
                    >
                      {v.code}
                    </button>
                    <span className="text-[12px] text-on-surface-variant">Tap code to copy</span>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={v.redeemed}
                    onClick={() => redeemVoucherPoints(v.id)}
                    className={`w-full py-2 rounded-full text-[12px] font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                      v.redeemed
                        ? 'bg-surface-container text-primary cursor-default'
                        : 'bg-primary text-on-primary hover:bg-primary-container'
                    }`}
                  >
                    {v.redeemed ? `Redeemed (${v.code} Active)` : `Redeem for ${v.pointsCost} pts`}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Auto-Reload Settings Panel */}
      <div
        ref={autoReloadRef}
        className="bg-surface-container-lowest p-6 rounded-4xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-4"
      >
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-secondary-fixed flex items-center justify-center text-primary shrink-0">
            <span className="material-symbols-outlined text-[26px]">credit_score</span>
          </div>
          <div>
            <h4 className="text-[18px] font-semibold text-on-surface">
              Auto-Reload Preference: {autoReload.enabled ? 'Active' : 'Paused'}
            </h4>
            <p className="text-[14px] text-on-surface-variant">
              Whenever balance drops below <strong className="tabular-nums">${autoReload.thresholdUsd.toFixed(2)}</strong>,
              automatically add <strong className="tabular-nums">${autoReload.reloadAmountUsd.toFixed(2)}</strong> using{' '}
              {autoReload.providerLabel}.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setThresholdDraft(autoReload.thresholdUsd);
              setReloadDraft(autoReload.reloadAmountUsd);
              setAutoReloadOpen(true);
            }}
            className="px-4 py-2 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface text-[13px] font-semibold transition-colors cursor-pointer"
          >
            Change Parameters
          </button>
          <button
            type="button"
            onClick={() => updateAutoReload({ ...autoReload, enabled: !autoReload.enabled })}
            className={`px-4 py-2 rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${
              autoReload.enabled
                ? 'text-error hover:bg-error-container/25'
                : 'bg-primary text-on-primary hover:bg-primary-container'
            }`}
          >
            {autoReload.enabled ? 'Pause' : 'Resume'}
          </button>
        </div>
      </div>

      {/* Transaction & Usage Ledger */}
      <div className="bg-surface-container-lowest rounded-4xl shadow-sm overflow-hidden flex flex-col">
        <div className="p-6 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-[18px] font-semibold text-on-surface">Transaction &amp; Usage Ledger</h3>
            <p className="text-[12px] text-on-surface-variant">
              Audit trail for laundry debits, top-ups, cashback bonuses, and refunds.
            </p>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'deposit', label: 'Deposits' },
                { id: 'payment', label: 'Laundry' },
                { id: 'cashback', label: 'Cashback' },
                { id: 'refund', label: 'Refunds' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setTxFilter(btn.id)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  txFilter === btn.id
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-on-surface-variant text-[10px] font-bold uppercase tracking-wider">
                <th className="py-3 px-6">Date &amp; Details</th>
                <th className="py-3 px-4">Reference</th>
                <th className="py-3 px-4">Payment Method</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="text-[14px] text-on-surface divide-y divide-surface-container">
              {filteredTx.map((tx) => (
                <tr key={tx.id} className="hover:bg-surface-container-low/50 transition-colors">
                  <td className="py-4 px-6 flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        tx.type === 'cashback'
                          ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                          : tx.type === 'deposit'
                            ? 'bg-secondary-fixed text-primary'
                            : 'bg-surface-container-high text-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]">{tx.icon}</span>
                    </div>
                    <div>
                      <span className="text-[15px] font-semibold block text-on-surface">{tx.title}</span>
                      <span className="text-[12px] text-on-surface-variant">{tx.subtitle}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 font-mono text-[12px] font-semibold text-on-surface-variant">
                    {tx.reference}
                  </td>
                  <td className="py-4 px-4">
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-on-surface">
                      <span className="material-symbols-outlined text-[16px] text-tertiary">
                        {tx.methodIcon}
                      </span>
                      <span>{tx.method}</span>
                    </span>
                  </td>
                  <td className="py-4 px-4 text-[12px] font-semibold text-primary">{tx.status}</td>
                  <td
                    className={`py-4 px-6 text-right text-[18px] font-semibold tabular-nums ${
                      tx.amountUsd >= 0 ? 'text-secondary' : 'text-on-surface'
                    }`}
                  >
                    {tx.amountUsd >= 0
                      ? `+$${tx.amountUsd.toFixed(2)}`
                      : `-$${Math.abs(tx.amountUsd).toFixed(2)}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-surface-container-low flex items-center justify-between text-[12px] font-semibold text-on-surface-variant">
          <span className="tabular-nums">
            Showing {filteredTx.length} of {transactions.length} valet transactions
          </span>
          <button
            type="button"
            onClick={() => setShowAllTx((prev) => !prev)}
            className="text-primary font-semibold hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>{showAllTx ? 'Show recent 4' : 'View complete historical archive'}</span>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          </button>
        </div>
      </div>

      {/* Top-Up Modal */}
      {topUpOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-inverse-surface/45 backdrop-blur-xs">
          <div className="bg-surface-container-lowest w-full max-w-lg rounded-4xl shadow-2xl overflow-hidden flex flex-col">
            <div className="p-6 bg-surface-container-low flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">account_balance_wallet</span>
                </div>
                <div>
                  <h3 className="text-[18px] font-semibold text-on-surface">Deposit Garment Funds</h3>
                  <p className="text-[12px] text-on-surface-variant">
                    Top up via Mobile Money or International Card
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTopUpOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block mb-1.5">
                  Select Amount
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[50, 100, 200, 300].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setDepositAmt(amt)}
                      className={`py-2 rounded-xl text-[15px] font-semibold transition-colors text-center cursor-pointer tabular-nums ${
                        depositAmt === amt
                          ? 'bg-primary text-on-primary shadow-sm'
                          : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                      }`}
                    >
                      ${amt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px] font-semibold">
                  $
                </span>
                <input
                  type="number"
                  min={10}
                  value={depositAmt}
                  onChange={(e) => setDepositAmt(Math.max(0, Number(e.target.value)))}
                  className="w-full bg-surface-container-low pl-8 pr-36 py-2.5 rounded-xl text-[18px] font-semibold text-on-surface focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary outline-none tabular-nums"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[12px] font-semibold text-on-surface-variant font-mono tabular-nums">
                  ≈ GHS {(depositAmt * GHS_PER_USD).toFixed(2)}
                </span>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block mb-2">
                  Select Provider
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'mtn' as const, label: 'MTN MoMo', sub: 'Instant', icon: 'cell_tower', color: 'text-tertiary' },
                    { id: 'telecel' as const, label: 'Telecel Cash', sub: 'Instant', icon: 'wifi_calling', color: 'text-error' },
                    { id: 'card' as const, label: 'Bank Card', sub: 'Visa/Mastercard', icon: 'credit_card', color: 'text-primary' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setProvider(p.id)}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl bg-surface-container-low border-2 cursor-pointer transition-all ${
                        provider === p.id ? 'border-primary' : 'border-transparent hover:border-surface-container-high'
                      }`}
                    >
                      <span className={`material-symbols-outlined text-[24px] mb-1 ${p.color}`}>{p.icon}</span>
                      <span className="text-[12px] font-bold text-on-surface">{p.label}</span>
                      <span className="text-[10px] text-secondary font-medium">{p.sub}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                  {provider === 'card' ? 'Card Last 4 / Reference' : 'Mobile Money Phone Number'}
                </label>
                <div className="flex items-center bg-surface-container-low rounded-xl px-3.5 py-2.5">
                  {provider !== 'card' && (
                    <span className="text-[12px] font-semibold text-on-surface-variant mr-2">+233</span>
                  )}
                  <input
                    type="tel"
                    value={phoneOrAccount}
                    onChange={(e) => setPhoneOrAccount(e.target.value)}
                    className="bg-transparent w-full text-[14px] font-semibold text-on-surface outline-none tabular-nums"
                  />
                </div>
              </div>

              {depositAmt >= 100 && (
                <div className="bg-tertiary-fixed/30 p-3 rounded-xl flex items-center gap-2 text-on-tertiary-fixed">
                  <span className="material-symbols-outlined text-[18px]">card_membership</span>
                  <span className="text-[12px]">
                    Qualifies for <strong>+$10.00 Free Valet Bonus</strong> credited instantly!
                  </span>
                </div>
              )}

              <button
                type="button"
                disabled={depositing}
                onClick={handleAuthorizeDeposit}
                className="w-full py-3 rounded-full bg-primary text-on-primary text-[14px] font-semibold hover:bg-primary-container shadow transition-all active:scale-[0.98] cursor-pointer disabled:opacity-60"
              >
                {depositing ? 'Authorizing via Carrier...' : 'Authorize Deposit & Credit Wallet'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Transfer Modal */}
      {transferOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-inverse-surface/45 backdrop-blur-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              transferBalance(recipientId, transferAmt);
              setTransferOpen(false);
            }}
            className="bg-surface-container-lowest w-full max-w-md rounded-4xl p-6 shadow-2xl space-y-4"
          >
            <h3 className="text-lg font-semibold text-on-surface">Transfer Valet Credit</h3>
            <p className="text-xs text-on-surface-variant">
              Send garment credit instantly to family members or household staff.
            </p>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-on-surface block mb-1">Recipient Luxe Club ID</label>
                <input
                  required
                  type="text"
                  value={recipientId}
                  onChange={(e) => setRecipientId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm font-mono focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-on-surface block mb-1">Amount (USD)</label>
                <input
                  required
                  type="number"
                  min={5}
                  max={walletBalanceUsd}
                  value={transferAmt}
                  onChange={(e) => setTransferAmt(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm tabular-nums focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTransferOpen(false)}
                className="px-4 py-2 rounded-full bg-surface-container text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-primary text-on-primary text-sm font-semibold cursor-pointer"
              >
                Send Credit
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Auto-Reload Parameters Modal */}
      {autoReloadOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-inverse-surface/45 backdrop-blur-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateAutoReload({
                ...autoReload,
                thresholdUsd: thresholdDraft,
                reloadAmountUsd: reloadDraft,
              });
              setAutoReloadOpen(false);
            }}
            className="bg-surface-container-lowest w-full max-w-md rounded-4xl p-6 shadow-2xl space-y-4"
          >
            <h3 className="text-lg font-semibold text-on-surface">Configure Auto-Reload</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-on-surface block mb-1">
                  Trigger When Balance Drops Below ($)
                </label>
                <input
                  type="number"
                  min={10}
                  max={200}
                  value={thresholdDraft}
                  onChange={(e) => setThresholdDraft(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm tabular-nums focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-on-surface block mb-1">
                  Auto-Reload Amount ($)
                </label>
                <input
                  type="number"
                  min={25}
                  max={500}
                  value={reloadDraft}
                  onChange={(e) => setReloadDraft(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-sm tabular-nums focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAutoReloadOpen(false)}
                className="px-4 py-2 rounded-full bg-surface-container text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-primary text-on-primary text-sm font-semibold cursor-pointer"
              >
                Save Rules
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
