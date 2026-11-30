import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  ASSETS,
  GHS_PER_USD,
  INITIAL_ACTIVE_ORDER,
  INITIAL_ADDRESSES,
  INITIAL_HAMPER,
  INITIAL_PREFERENCES,
  INITIAL_TRANSACTIONS,
  INITIAL_VOUCHERS,
  PAST_ORDERS,
  SERVICE_CATALOG,
} from '../data/mockData';
import {
  AppRoute,
  CarePreferences,
  ChatMessage,
  DispatchAddress,
  HamperItem,
  LoyaltyVoucher,
  PastOrderRecord,
  StarchLevel,
  ToastMessage,
  TrackedOrder,
  WalletTransaction,
} from '../types/luxewash';

interface AutoReloadConfig {
  enabled: boolean;
  thresholdUsd: number;
  reloadAmountUsd: number;
  providerLabel: string;
}

interface LuxeWashContextValue {
  route: AppRoute;
  setRoute: (route: AppRoute) => void;
  hamper: HamperItem[];
  specialInstructions: string;
  setSpecialInstructions: (notes: string) => void;
  selectedStarch: StarchLevel;
  setSelectedStarch: (starch: StarchLevel) => void;
  incrementServiceInHamper: (serviceId: string) => void;
  decrementServiceInHamper: (serviceId: string) => void;
  addCustomEstimateToHamper: (kg: number, bags: number, ratePerKg: number, tierName: string) => void;
  removeHamperItem: (itemId: string) => void;
  reorderPastOrder: (order: PastOrderRecord) => void;
  clearHamper: () => void;
  hamperTotalCount: number;
  hamperSubtotalUsd: number;

  addresses: DispatchAddress[];
  addAddress: (addr: Omit<DispatchAddress, 'id'>) => void;

  activeOrder: TrackedOrder;
  allActiveOrders: TrackedOrder[];
  selectTrackedOrder: (orderId: string) => void;
  advanceOrderStage: () => void;
  rescheduleDelivery: (newSlot: string) => void;
  reportOrderIssue: (category: string, details: string) => void;

  walletBalanceUsd: number;
  loyaltyPoints: number;
  vouchers: LoyaltyVoucher[];
  activeVoucherCode: string;
  setActiveVoucherCode: (code: string) => void;
  redeemVoucherPoints: (voucherId: string) => void;
  topUpWallet: (amountUsd: number, providerLabel: string) => void;
  transferBalance: (recipientId: string, amountUsd: number) => void;
  transactions: WalletTransaction[];
  autoReload: AutoReloadConfig;
  updateAutoReload: (config: AutoReloadConfig) => void;

  preferences: CarePreferences;
  updatePreferences: (prefs: CarePreferences) => void;

  placeBookingOrder: (params: {
    hamperVolume: string;
    pickupDay: string;
    pickupWindow: string;
    turnaround: 'standard' | 'express';
    addressId: string;
    careTags: string[];
    notes: string;
    paymentChannel: 'momo' | 'vault' | 'card' | 'pod';
    momoPhone?: string;
    appliedVoucherCode?: string;
    totalUsd: number;
  }) => TrackedOrder;

  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  chatMessages: ChatMessage[];
  sendChatMessage: (text: string) => void;

  toasts: ToastMessage[];
  pushToast: (title: string, message?: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  copyToClipboard: (text: string, label?: string) => void;
}

const LuxeWashContext = createContext<LuxeWashContextValue | null>(null);

const STORAGE_KEY = 'luxewash_app_state_v1';

export const LuxeWashProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRouteState] = useState<AppRoute>('dashboard');
  const [hamper, setHamper] = useState<HamperItem[]>(INITIAL_HAMPER);
  const [specialInstructions, setSpecialInstructions] = useState<string>('');
  const [selectedStarch, setSelectedStarch] = useState<StarchLevel>('None');
  const [addresses, setAddresses] = useState<DispatchAddress[]>(INITIAL_ADDRESSES);
  const [orders, setOrders] = useState<TrackedOrder[]>([INITIAL_ACTIVE_ORDER]);
  const [selectedOrderId, setSelectedOrderId] = useState<string>(INITIAL_ACTIVE_ORDER.id);
  const [walletBalanceUsd, setWalletBalanceUsd] = useState<number>(142.5);
  const [loyaltyPoints, setLoyaltyPoints] = useState<number>(1450);
  const [vouchers, setVouchers] = useState<LoyaltyVoucher[]>(INITIAL_VOUCHERS);
  const [activeVoucherCode, setActiveVoucherCode] = useState<string>('LUXE20');
  const [transactions, setTransactions] = useState<WalletTransaction[]>(INITIAL_TRANSACTIONS);
  const [autoReload, setAutoReload] = useState<AutoReloadConfig>({
    enabled: true,
    thresholdUsd: 25,
    reloadAmountUsd: 50,
    providerLabel: 'MTN MoMo',
  });
  const [preferences, setPreferences] = useState<CarePreferences>(INITIAL_PREFERENCES);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [chatOpen, setChatOpen] = useState<boolean>(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'm-1',
      sender: 'valet',
      senderName: 'Kofi Mensah (Valet)',
      text: 'Good afternoon Ms. Jenkins! Your garments are currently at Stage 8 (Artisan Steam Press) and looking crisp.',
      time: '04:12 PM',
    },
  ]);

  // Hydrate persisted state safely
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.hamper)) setHamper(parsed.hamper);
        if (typeof parsed.walletBalanceUsd === 'number') setWalletBalanceUsd(parsed.walletBalanceUsd);
        if (typeof parsed.loyaltyPoints === 'number') setLoyaltyPoints(parsed.loyaltyPoints);
        if (Array.isArray(parsed.transactions)) setTransactions(parsed.transactions);
        if (Array.isArray(parsed.vouchers)) setVouchers(parsed.vouchers);
        if (Array.isArray(parsed.addresses)) setAddresses(parsed.addresses);
        if (Array.isArray(parsed.orders) && parsed.orders.length > 0) {
          setOrders(parsed.orders);
          setSelectedOrderId(parsed.orders[0].id);
        }
        if (parsed.preferences) setPreferences(parsed.preferences);
        if (parsed.autoReload) setAutoReload(parsed.autoReload);
      }
    } catch {
      // Ignore corrupt storage
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          hamper,
          walletBalanceUsd,
          loyaltyPoints,
          transactions,
          vouchers,
          addresses,
          orders,
          preferences,
          autoReload,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [hamper, walletBalanceUsd, loyaltyPoints, transactions, vouchers, addresses, orders, preferences, autoReload]);

  const setRoute = (nextRoute: AppRoute) => {
    setRouteState(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pushToast = (title: string, message?: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const copyToClipboard = (text: string, label = 'Copied to clipboard') => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    pushToast(label, `${text} is ready to paste.`, 'success');
  };

  const incrementServiceInHamper = (serviceId: string) => {
    const service = SERVICE_CATALOG.find((s) => s.id === serviceId);
    if (!service) return;
    setHamper((prev) => {
      const existing = prev.find((item) => item.serviceId === serviceId);
      if (existing) {
        return prev.map((item) =>
          item.serviceId === serviceId
            ? {
                ...item,
                quantity: item.quantity + 1,
                meta: `${item.quantity + 1} ${item.unitLabel} · $${service.priceUsd.toFixed(2)}/${service.unit}${
                  service.hasStarchSelector ? ` · ${selectedStarch} Starch` : ''
                }`,
              }
            : item
        );
      }
      return [
        ...prev,
        {
          id: `h-${Date.now()}`,
          serviceId: service.id,
          name: service.shortName,
          unitPriceUsd: service.priceUsd,
          unitLabel: service.unit,
          quantity: 1,
          meta: `1 ${service.unit} · $${service.priceUsd.toFixed(2)}/${service.unit}${
            service.hasStarchSelector ? ` · ${selectedStarch} Starch` : ''
          }`,
        },
      ];
    });
  };

  const decrementServiceInHamper = (serviceId: string) => {
    const service = SERVICE_CATALOG.find((s) => s.id === serviceId);
    setHamper((prev) =>
      prev
        .map((item) => {
          if (item.serviceId !== serviceId) return item;
          const nextQty = item.quantity - 1;
          if (nextQty <= 0) return null;
          return {
            ...item,
            quantity: nextQty,
            meta: `${nextQty} ${item.unitLabel} · $${(service?.priceUsd ?? item.unitPriceUsd).toFixed(2)}/${item.unitLabel}`,
          };
        })
        .filter(Boolean) as HamperItem[]
    );
  };

  const addCustomEstimateToHamper = (kg: number, bags: number, ratePerKg: number, tierName: string) => {
    setHamper((prev) => [
      {
        id: `est-${Date.now()}`,
        serviceId: 'custom-estimate',
        name: `Calculated Hamper (${tierName})`,
        unitPriceUsd: ratePerKg,
        unitLabel: 'kg',
        quantity: kg,
        meta: `${kg} kg · ${bags} ${bags === 1 ? 'Bag' : 'Bags'}`,
      },
      ...prev,
    ]);
    pushToast('Estimate Added to Hamper', `${kg} kg (${bags} bags) added at $${ratePerKg.toFixed(2)}/kg.`, 'success');
  };

  const removeHamperItem = (itemId: string) => {
    setHamper((prev) => prev.filter((item) => item.id !== itemId));
  };

  const clearHamper = () => setHamper([]);

  const reorderPastOrder = (order: PastOrderRecord) => {
    const mapped: HamperItem[] = order.reorderItems.map((item, idx) => ({
      ...item,
      id: `reorder-${Date.now()}-${idx}`,
    }));
    setHamper(mapped);
    pushToast(`Loaded ${order.id} into Hamper`, `${order.service} ready for pickup scheduling.`, 'success');
    setRoute('book-pickup');
  };

  const hamperTotalCount = useMemo(() => hamper.length, [hamper]);

  const hamperSubtotalUsd = useMemo(
    () => hamper.reduce((acc, item) => acc + item.unitPriceUsd * item.quantity, 0),
    [hamper]
  );

  const addAddress = (addr: Omit<DispatchAddress, 'id'>) => {
    const newAddr: DispatchAddress = {
      ...addr,
      id: `addr-${Date.now()}`,
    };
    setAddresses((prev) => [...prev, newAddr]);
    pushToast('Address Saved', `${addr.label} added to your dispatch roster.`, 'success');
  };

  const activeOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || orders[0] || INITIAL_ACTIVE_ORDER,
    [orders, selectedOrderId]
  );

  const selectTrackedOrder = (orderId: string) => setSelectedOrderId(orderId);

  const advanceOrderStage = () => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== activeOrder.id) return order;
        const nextStage = order.currentStage >= 12 ? 12 : order.currentStage + 1;
        const remainingEta = Math.max(0, Math.round(((12 - nextStage) / 4) * 18));
        const remainingKm = Math.max(0, Number(((12 - nextStage) * 0.9).toFixed(1)));
        return {
          ...order,
          currentStage: nextStage,
          etaMinutes: remainingEta,
          distanceRemainingKm: remainingKm,
          etaText: nextStage === 12 ? 'Delivered to Doorstep' : order.etaText,
        };
      })
    );
    pushToast(
      'Telemetry Updated',
      activeOrder.currentStage < 12
        ? `Order ${activeOrder.id} advanced to Stage ${activeOrder.currentStage + 1} of 12.`
        : `Order ${activeOrder.id} has completed all 12 Atelier stages.`,
      'success'
    );
  };

  const rescheduleDelivery = (newSlot: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === activeOrder.id ? { ...o, etaText: newSlot } : o))
    );
    pushToast('Delivery Window Updated', `Valet courier notified for ${newSlot}.`, 'success');
  };

  const reportOrderIssue = (category: string, details: string) => {
    pushToast(
      'Concierge Ticket #TKT-' + Math.floor(1000 + Math.random() * 8999),
      `Priority escalation logged for ${category}. Master Care Lead will reach out within 10 mins.`,
      'warning'
    );
    setChatMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        sender: 'valet',
        senderName: 'Atelier Care Desk',
        text: `We received your "${category}" note (${details || 'No extra detail'}). A Care Specialist is reviewing ${activeOrder.id} right now.`,
        time: 'Just now',
      },
    ]);
  };

  const topUpWallet = (amountUsd: number, providerLabel: string) => {
    const bonus = amountUsd >= 100 ? 10 : 0;
    const totalAdded = amountUsd + bonus;
    setWalletBalanceUsd((prev) => Number((prev + totalAdded).toFixed(2)));
    const newTx: WalletTransaction = {
      id: `tx-${Date.now()}`,
      title: `${providerLabel} Top-Up${bonus > 0 ? ' (+$10 Bonus)' : ''}`,
      subtitle: `Just now · Instant Reload${bonus > 0 ? ' · Dividend Applied' : ''}`,
      reference: `DEP-${Math.floor(1000 + Math.random() * 8999)}-LW`,
      method: providerLabel,
      methodIcon: providerLabel.includes('Card') ? 'credit_card' : 'phone_android',
      status: 'Successful',
      amountUsd: totalAdded,
      type: 'deposit',
      icon: providerLabel.includes('Card') ? 'credit_card' : 'phone_android',
    };
    setTransactions((prev) => [newTx, ...prev]);
    pushToast(
      'Deposit Credited',
      `$${amountUsd.toFixed(2)} added${bonus > 0 ? ' + $10.00 bonus' : ''}. New balance: $${(walletBalanceUsd + totalAdded).toFixed(2)}.`,
      'success'
    );
  };

  const transferBalance = (recipientId: string, amountUsd: number) => {
    if (amountUsd <= 0 || amountUsd > walletBalanceUsd) {
      pushToast('Transfer Declined', 'Please enter an amount within your available credit.', 'error');
      return;
    }
    setWalletBalanceUsd((prev) => Number((prev - amountUsd).toFixed(2)));
    const newTx: WalletTransaction = {
      id: `tx-${Date.now()}`,
      title: `Valet Transfer to ${recipientId}`,
      subtitle: `Just now · Family & Staff Share`,
      reference: `TRF-${Math.floor(1000 + Math.random() * 8999)}-LW`,
      method: 'Luxe Gold Card',
      methodIcon: 'send_money',
      status: 'Completed',
      amountUsd: -amountUsd,
      type: 'payment',
      icon: 'send_money',
    };
    setTransactions((prev) => [newTx, ...prev]);
    pushToast('Transfer Sent', `$${amountUsd.toFixed(2)} transferred to Luxe ID ${recipientId}.`, 'success');
  };

  const redeemVoucherPoints = (voucherId: string) => {
    const voucher = vouchers.find((v) => v.id === voucherId);
    if (!voucher || !voucher.pointsCost || voucher.redeemed) return;
    if (loyaltyPoints < voucher.pointsCost) {
      pushToast('Insufficient Points', `You need ${voucher.pointsCost} pts to unlock this reward.`, 'warning');
      return;
    }
    setLoyaltyPoints((prev) => prev - (voucher.pointsCost || 0));
    setVouchers((prev) =>
      prev.map((v) => (v.id === voucherId ? { ...v, redeemed: true, badgeLabel: 'Redeemed' } : v))
    );
    setActiveVoucherCode(voucher.code);
    pushToast(
      'Reward Redeemed!',
      `${voucher.pointsCost} pts deducted. Code ${voucher.code} is now active for your next booking.`,
      'success'
    );
  };

  const updateAutoReload = (config: AutoReloadConfig) => {
    setAutoReload(config);
    pushToast(
      config.enabled ? 'Auto-Reload Updated' : 'Auto-Reload Paused',
      config.enabled
        ? `Reload $${config.reloadAmountUsd.toFixed(2)} when below $${config.thresholdUsd.toFixed(2)}.`
        : 'Automatic wallet top-ups are currently paused.',
      'info'
    );
  };

  const updatePreferences = (prefs: CarePreferences) => {
    setPreferences(prefs);
    pushToast('Care Preferences Saved', `${prefs.detergent} · ${prefs.defaultStarch} Starch applied.`, 'success');
  };

  const placeBookingOrder: LuxeWashContextValue['placeBookingOrder'] = ({
    pickupDay,
    pickupWindow,
    turnaround,
    addressId,
    notes,
    paymentChannel,
    appliedVoucherCode,
    totalUsd,
  }) => {
    const addr = addresses.find((a) => a.id === addressId) || addresses[0];
    const orderNum = `#LW-${Math.floor(9100 + Math.random() * 899)}`;
    const earnedPoints = Math.max(25, Math.round(totalUsd * 4));
    const totalGhs = Number((totalUsd * GHS_PER_USD).toFixed(2));

    if (paymentChannel === 'vault') {
      setWalletBalanceUsd((prev) => Number(Math.max(0, prev - totalUsd).toFixed(2)));
    }

    const newTx: WalletTransaction = {
      id: `tx-${Date.now()}`,
      title: `Order ${orderNum} Pickup Booking`,
      subtitle: `Just now · ${pickupDay} (${pickupWindow})`,
      reference: `TXN-${orderNum.replace('#LW-', '')}-VAL`,
      method:
        paymentChannel === 'momo'
          ? 'MTN MoMo'
          : paymentChannel === 'vault'
            ? 'LuxeWash Vault'
            : paymentChannel === 'card'
              ? 'Visa / Mastercard'
              : 'Pay on Delivery',
      methodIcon: paymentChannel === 'vault' ? 'account_balance_wallet' : 'payments',
      status: paymentChannel === 'pod' ? 'Reserved' : 'Completed',
      amountUsd: -totalUsd,
      type: 'payment',
      icon: 'local_laundry_service',
    };
    setTransactions((prev) => [newTx, ...prev]);
    setLoyaltyPoints((prev) => prev + earnedPoints);

    const newOrder: TrackedOrder = {
      ...INITIAL_ACTIVE_ORDER,
      id: orderNum,
      createdDate: pickupDay,
      title:
        hamper.length > 0
          ? hamper.map((h) => h.name).slice(0, 2).join(' + ')
          : 'Bespoke Garment Care Order',
      currentStage: 2,
      etaText: `${pickupDay} · ${pickupWindow}`,
      etaMinutes: turnaround === 'express' ? 25 : 42,
      distanceRemainingKm: 6.4,
      routeOrigin: 'Cantonments Atelier',
      routeDestination: addr.label + ', ' + addr.district.split(',')[0],
      paymentLabel:
        paymentChannel === 'momo'
          ? 'PAID (MOMO)'
          : paymentChannel === 'vault'
            ? 'PAID (VAULT)'
            : paymentChannel === 'card'
              ? 'PAID (CARD)'
              : 'PAY ON DELIVERY',
      subtotalGhs: Number((hamperSubtotalUsd * GHS_PER_USD).toFixed(2)),
      stainTreatmentGhs: 0,
      expressFeeGhs: turnaround === 'express' ? 35 : 0,
      courierFeeGhs: 0,
      loyaltyDiscountGhs: appliedVoucherCode ? Number((totalGhs * 0.1).toFixed(2)) : 0,
      totalGhs,
      vatGhs: Number((totalGhs * 0.13).toFixed(2)),
      manifest:
        hamper.length > 0
          ? hamper.map((item) => ({
              qtyLabel: `${item.quantity}x`,
              title: item.name,
              subtitle: item.meta || notes || 'Artisan Valet Care',
              priceGhs: Number((item.unitPriceUsd * item.quantity * GHS_PER_USD).toFixed(2)),
            }))
          : INITIAL_ACTIVE_ORDER.manifest,
      courier: {
        ...INITIAL_ACTIVE_ORDER.courier,
        name: 'Kwame Mensah',
        avatarUrl: ASSETS.courierKwame,
      },
    };

    setOrders((prev) => [newOrder, ...prev]);
    setSelectedOrderId(newOrder.id);
    pushToast(
      `Booking ${orderNum} Confirmed!`,
      `Valet dispatched for ${pickupDay} (${pickupWindow}). +${earnedPoints} loyalty pts earned.`,
      'success'
    );
    setRoute('order-tracking');
    return newOrder;
  };

  const sendChatMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      sender: 'user',
      senderName: 'Sarah Jenkins',
      text: trimmed,
      time: 'Just now',
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now() + 1}`,
          sender: 'valet',
          senderName: `${activeOrder.courier.name} (Valet)`,
          text: `Noted! I have logged "${trimmed}" on ${activeOrder.id}. Our team at ${activeOrder.facility} will ensure white-glove handling.`,
          time: 'Just now',
        },
      ]);
    }, 650);
  };

  return (
    <LuxeWashContext.Provider
      value={{
        route,
        setRoute,
        hamper,
        specialInstructions,
        setSpecialInstructions,
        selectedStarch,
        setSelectedStarch,
        incrementServiceInHamper,
        decrementServiceInHamper,
        addCustomEstimateToHamper,
        removeHamperItem,
        reorderPastOrder,
        clearHamper,
        hamperTotalCount,
        hamperSubtotalUsd,
        addresses,
        addAddress,
        activeOrder,
        allActiveOrders: orders,
        selectTrackedOrder,
        advanceOrderStage,
        rescheduleDelivery,
        reportOrderIssue,
        walletBalanceUsd,
        loyaltyPoints,
        vouchers,
        activeVoucherCode,
        setActiveVoucherCode,
        redeemVoucherPoints,
        topUpWallet,
        transferBalance,
        transactions,
        autoReload,
        updateAutoReload,
        preferences,
        updatePreferences,
        placeBookingOrder,
        chatOpen,
        setChatOpen,
        chatMessages,
        sendChatMessage,
        toasts,
        pushToast,
        dismissToast,
        copyToClipboard,
      }}
    >
      {children}
    </LuxeWashContext.Provider>
  );
};

export function useLuxeWash() {
  const ctx = useContext(LuxeWashContext);
  if (!ctx) throw new Error('useLuxeWash must be used within LuxeWashProvider');
  return ctx;
}
