export type AppRoute =
  | 'dashboard'
  | 'services-and-pricing'
  | 'book-pickup'
  | 'order-tracking'
  | 'wallet-and-loyalty'
  | 'support';

export type ServiceCategory =
  | 'all'
  | 'wash-fold'
  | 'wash-iron'
  | 'dry-clean'
  | 'bedding'
  | 'express'
  | 'footwear';

export type StarchLevel = 'None' | 'Light' | 'Medium' | 'Crisp';

export interface ServiceCatalogItem {
  id: string;
  number: number;
  category: Exclude<ServiceCategory, 'all'>;
  name: string;
  shortName: string;
  turnaround: string;
  highlightTag: string;
  priceUsd: number;
  unit: string;
  description: string;
  features: string[];
  badgeText: string;
  badgeTone: 'primary' | 'tertiary' | 'secondary' | 'neutral' | 'error';
  imageUrl: string;
  imageAlt: string;
  hasStarchSelector?: boolean;
}

export interface HamperItem {
  id: string;
  serviceId: string;
  name: string;
  unitPriceUsd: number;
  unitLabel: string;
  quantity: number;
  meta?: string;
}

export interface DispatchAddress {
  id: string;
  label: string;
  street: string;
  district: string;
  phone: string;
  instructions: string;
  type: 'home' | 'office';
  isDefault?: boolean;
}

export interface LifecycleStage {
  stageNumber: number;
  title: string;
  timeLabel: string;
  description: string;
  status: 'completed' | 'active' | 'pending';
  icon: string;
}

export interface GarmentInspectionItem {
  id: string;
  tagId: string;
  name: string;
  fabric: string;
  statusLabel: string;
  statusTag: string;
  statusIcon: string;
  notesTitle: string;
  notesBody: string;
  packaging: string;
  imageUrl: string;
  imageAlt: string;
}

export interface OrderManifestRow {
  qtyLabel: string;
  title: string;
  subtitle: string;
  priceGhs: number;
}

export interface TrackedOrder {
  id: string;
  createdDate: string;
  title: string;
  facility: string;
  currentStage: number; // 1..12
  etaText: string;
  etaMinutes: number;
  distanceRemainingKm: number;
  routeOrigin: string;
  routeDestination: string;
  fleetName: string;
  courier: {
    name: string;
    role: string;
    rating: string;
    deliveries: number;
    vehicle: string;
    plate: string;
    climate: string;
    phone: string;
    avatarUrl: string;
  };
  weightKg: number;
  garmentCount: number;
  paymentLabel: string;
  subtotalGhs: number;
  stainTreatmentGhs: number;
  expressFeeGhs: number;
  courierFeeGhs: number;
  loyaltyDiscountGhs: number;
  totalGhs: number;
  vatGhs: number;
  manifest: OrderManifestRow[];
  inspections: GarmentInspectionItem[];
}

export interface PastOrderRecord {
  id: string;
  service: string;
  date: string;
  itemsSummary: string;
  totalUsd: number;
  status: string;
  reorderItems: Omit<HamperItem, 'id'>[];
}

export type TransactionType = 'deposit' | 'payment' | 'cashback' | 'refund';

export interface WalletTransaction {
  id: string;
  title: string;
  subtitle: string;
  reference: string;
  method: string;
  methodIcon: string;
  status: string;
  amountUsd: number; // negative for debit, positive for credit
  type: TransactionType;
  icon: string;
}

export interface LoyaltyVoucher {
  id: string;
  code: string;
  type: 'promo' | 'redemption';
  tagLabel: string;
  badgeLabel: string;
  title: string;
  description: string;
  pointsCost?: number;
  discountType: 'percent' | 'flat' | 'express';
  discountValue: number;
  redeemed?: boolean;
  accentTone: 'secondary' | 'tertiary' | 'gold';
}

export interface CarePreferences {
  detergent: 'Nordic Eco pH-Neutral' | 'Hypoallergenic Zero-Scent' | 'Botanical Cedar & Lavender';
  defaultStarch: StarchLevel;
  packaging: 'Cedar Hangers + Breathable Cover' | 'Precision Folded Moisture-Lock' | 'Mixed (Hang Shirts, Fold Casuals)';
  waterTemp: 'Cold Delicate (20°C)' | 'Eco Warm (30°C)' | 'Sanitizing (40°C)';
  smsAlerts: boolean;
  doorstepContactless: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  message?: string;
  tone?: 'info' | 'success' | 'warning' | 'error';
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'valet';
  senderName: string;
  text: string;
  time: string;
}
