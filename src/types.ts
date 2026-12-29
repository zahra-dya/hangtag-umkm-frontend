export type ProductCategory = 'hangtag' | 'envelope';

export type OrderStatus =
  | 'Menunggu Konfirmasi'
  | 'Menunggu Pembayaran'
  | 'Diproses'
  | 'Selesai'
  | 'Dibatalkan';

export const ORDER_STATUSES: OrderStatus[] = [
  'Menunggu Konfirmasi',
  'Menunggu Pembayaran',
  'Diproses',
  'Selesai',
  'Dibatalkan',
];

export interface OptionChoice {
  label: string;
  priceDelta: number;
}

export interface QtyTier {
  minQty: number;
  discountPercent: number;
}

export interface ProductOptions {
  shapes?: OptionChoice[];
  papers: OptionChoice[];
  sizes: OptionChoice[];
  finishes?: OptionChoice[];
  colors?: OptionChoice[];
  designs?: OptionChoice[];
  qtyPresets: number[];
  qtyTiers: QtyTier[];
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  category: ProductCategory;
  description: string;
  image_url: string;
  base_price: number;
  min_qty: number;
  is_featured: boolean;
  is_active: boolean;
  options: ProductOptions;
  created_at?: string;
}

export interface UploadedFileMeta {
  id: number;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}

export interface OrderItemSpecs {
  shape?: string;
  paper: string;
  size: string;
  finish?: string;
  color?: string;
  designStyle?: string;
  notes?: string;
}

export interface CartItem {
  cartId: string;
  product: Product;
  quantity: number;
  specs: OrderItemSpecs;
  designFile: UploadedFileMeta | null;
  unitPrice: number;
  subtotal: number;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  phone: string;
  address: string;
  business_name: string;
  created_at?: string;
}

export interface OrderItemRecord {
  id: number;
  order_id: number;
  product_id: number | null;
  product_name: string;
  category: ProductCategory;
  quantity: number;
  unit_price: number;
  subtotal: number;
  specs: OrderItemSpecs;
  design_file_id: number | null;
  design_file_name: string;
}

export interface OrderRecord {
  id: number;
  order_code: string;
  user_id: number | null;
  customer_name: string;
  customer_whatsapp: string;
  customer_address: string;
  order_notes: string;
  status: OrderStatus;
  total_amount: number;
  created_at: string;
  updated_at: string;
  items: OrderItemRecord[];
  has_review?: boolean;
}

export interface Testimonial {
  id: number;
  order_id: number;
  customer_name: string;
  business_name: string;
  product_summary: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface AdminSummary {
  totalOrders: number;
  pendingOrders: number;
  processingOrders: number;
  completedOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  totalProducts: number;
}

export interface AdminCustomerRecord extends User {
  order_count: number;
  total_spent: number;
}
