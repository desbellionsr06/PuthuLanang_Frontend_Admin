export type MenuCategory = 'pusaka' | 'paling_laris' | 'besek' | 'paket_campur';

export type OrderStatus =
  | 'Menunggu Pembayaran'
  | 'Baru'
  | 'Diproses'
  | 'Sedang Dikukus'
  | 'Selesai'
  | 'Dibatalkan';

export const ORDER_STATUS_LIST: readonly OrderStatus[] = [
  'Menunggu Pembayaran',
  'Baru',
  'Diproses',
  'Sedang Dikukus',
  'Selesai',
  'Dibatalkan',
] as const;

export type PickupMethod = 'TAKEAWAY_NOW' | 'SCHEDULED_PICKUP';

export type AdminTab = 'dashboard' | 'users' | 'menu_crud';

export type UserRoleName = 'customer' | 'owner' | 'cashier' | 'manager';

export type UserRoleFilter = 'all' | UserRoleName;

export interface AdminOrderModel {
  id: string;
  userId?: number | null;
  customerName: string;
  customerPhone?: string;
  antrean?: number | null;
  itemsSummary: string;
  notes?: string;
  pickupMethod: PickupMethod;
  pickupTime: string;
  totalPrice: number;
  paymentMethod?: string;
  paymentStatus?: string;
  qrCodeToken?: string | null;
  status: OrderStatus;
  date: string;
  createdAt?: string;
  estimated_minutes?: number | null;
  estimated_ready_at?: string | null;
}

export interface AdminUserSummary {
  id: number;
  roleId: number;
  roleName: UserRoleName | string;
  nama: string;
  noWhatsapp: string;
  isVerified: boolean;
  createdAt: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderAt: string | null;
}

export interface MenuItemModel {
  id: string;
  name: string;
  category: MenuCategory;
  description: string;
  portionDetails: string;
  price: number;
  rating: number;
  reviewsCount: number;
  image: string;
  ingredients: string[];
  allergens: string[];
  isAvailable: boolean;
  stockRemaining: number;
  preparationTimeMins: number;
}

export interface AiPredictionData {
  weatherCondition: 'Hujan Sore' | 'Cerah' | 'Mendung';
  isHolidayOrWeekend: boolean;
  predictedDemandMultiplier: number;
  recommendedCoconutDoughKg: number;
  recommendedPalmSugarLiters: number;
  confidenceScore: number;
}

export interface AdminProfile {
  username: string;
  role: 'superadmin' | 'kitchen_manager';
  outletLocation: string;
}
