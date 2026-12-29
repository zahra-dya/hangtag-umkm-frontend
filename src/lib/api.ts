import type {
  AdminCustomerRecord,
  AdminSummary,
  OrderItemSpecs,
  OrderRecord,
  OrderStatus,
  Product,
  ProductCategory,
  ProductOptions,
  Testimonial,
  UploadedFileMeta,
  User,
} from '../types.ts';

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Permintaan gagal (${res.status}).`);
  }
  return data as T;
}

export const WHATSAPP_ADMIN_NUMBER =
  (import.meta.env.VITE_WHATSAPP_ADMIN_NUMBER as string | undefined)?.replace(/\D/g, '') ||
  '6281234567890';

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_ADMIN_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const api = {
  getProducts(category?: ProductCategory) {
    const query = category ? `?category=${encodeURIComponent(category)}` : '';
    return requestJson<{ products: Product[] }>(`/api/products${query}`);
  },

  getTestimonials() {
    return requestJson<{ testimonials: Testimonial[] }>('/api/testimonials');
  },

  async uploadDesignFile(file: File, token?: string | null): Promise<UploadedFileMeta> {
    const formData = new FormData();
    formData.append('designFile', file);
    const data = await requestJson<{ file: UploadedFileMeta }>(
      '/api/uploads',
      { method: 'POST', body: formData },
      token,
    );
    return data.file;
  },

  createOrder(
    payload: {
      customerName: string;
      customerWhatsapp: string;
      customerAddress: string;
      orderNotes: string;
      items: Array<{
        productId: number;
        quantity: number;
        specs: OrderItemSpecs;
        designFileId: number | null;
      }>;
    },
    token?: string | null,
  ) {
    return requestJson<{ order: OrderRecord }>(
      '/api/orders',
      { method: 'POST', body: JSON.stringify(payload) },
      token,
    );
  },

  register(payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
    business_name?: string;
  }) {
    return requestJson<{ token: string; user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: { email: string; password: string }) {
    return requestJson<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getAdminStatus() {
    return requestJson<{ claimed: boolean; hasEnvPasscode: boolean }>('/api/auth/admin-status');
  },

  claimAdmin(payload: { name: string; email: string; password: string }) {
    return requestJson<{ token: string; user: User }>('/api/auth/admin-claim', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  adminLogin(payload: { email?: string; password: string }) {
    return requestJson<{ token: string; user: User }>('/api/auth/admin-login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateProfile(
    payload: { name: string; phone: string; address: string; business_name: string },
    token: string,
  ) {
    return requestJson<{ user: User }>(
      '/api/auth/profile',
      { method: 'PUT', body: JSON.stringify(payload) },
      token,
    );
  },

  getMyOrders(token: string) {
    return requestJson<{ orders: OrderRecord[] }>('/api/orders/my', {}, token);
  },

  submitOrderReview(orderId: number, payload: { rating: number; comment: string }, token: string) {
    return requestJson<{ testimonial: Testimonial }>(
      `/api/orders/${orderId}/review`,
      { method: 'POST', body: JSON.stringify(payload) },
      token,
    );
  },

  adminGetSummary(token: string) {
    return requestJson<{ summary: AdminSummary }>('/api/admin/summary', {}, token);
  },

  adminGetOrders(token: string, status?: string, q?: string) {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (q) params.set('q', q);
    const qs = params.toString();
    return requestJson<{ orders: OrderRecord[] }>(
      `/api/admin/orders${qs ? `?${qs}` : ''}`,
      {},
      token,
    );
  },

  adminUpdateOrderStatus(orderId: number, status: OrderStatus, token: string) {
    return requestJson<{ order: OrderRecord }>(
      `/api/admin/orders/${orderId}/status`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      token,
    );
  },

  adminGetCustomers(token: string) {
    return requestJson<{ customers: AdminCustomerRecord[] }>('/api/admin/customers', {}, token);
  },

  adminGetProducts(token: string) {
    return requestJson<{ products: Product[] }>('/api/admin/products', {}, token);
  },

  adminCreateProduct(
    payload: {
      name: string;
      category: ProductCategory;
      description: string;
      image_url: string;
      base_price: number;
      min_qty: number;
      is_featured: boolean;
      is_active: boolean;
      options: ProductOptions;
    },
    token: string,
  ) {
    return requestJson<{ product: Product }>(
      '/api/admin/products',
      { method: 'POST', body: JSON.stringify(payload) },
      token,
    );
  },

  adminUpdateProduct(
    productId: number,
    payload: Partial<{
      name: string;
      category: ProductCategory;
      description: string;
      image_url: string;
      base_price: number;
      min_qty: number;
      is_featured: boolean;
      is_active: boolean;
      options: ProductOptions;
    }>,
    token: string,
  ) {
    return requestJson<{ product: Product }>(
      `/api/admin/products/${productId}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token,
    );
  },

  adminDeleteProduct(productId: number, token: string) {
    return requestJson<{ deleted?: boolean; archived?: boolean }>(
      `/api/admin/products/${productId}`,
      { method: 'DELETE' },
      token,
    );
  },

  async adminDownloadFile(fileId: number, fileName: string, token: string) {
    const res = await fetch(`/api/admin/files/${fileId}/download`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Gagal mengunduh file desain.');
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName || `design-${fileId}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
};
