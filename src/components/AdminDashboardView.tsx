import { useEffect, useState, type FormEvent } from 'react';
import {
  Download,
  Edit3,
  LogOut,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  ORDER_STATUSES,
  type AdminCustomerRecord,
  type AdminSummary,
  type OptionChoice,
  type OrderRecord,
  type OrderStatus,
  type Product,
  type ProductCategory,
  type ProductOptions,
  type User,
} from '../types.ts';
import { formatIDR } from '../lib/pricing.ts';
import { api } from '../lib/api.ts';
import { OrderStatusLabel } from './OrderStatusLabel.tsx';

interface AdminDashboardViewProps {
  user: User;
  token: string;
  onLogout: () => void;
  onCatalogChanged: () => void;
}

import { BannerEditor } from './HomeBanner.tsx';
type AdminTab = 'banner' | 'orders' | 'catalog' | 'customers';

const PRESET_IMAGES = [
  {
    label: 'Hang Tag Persegi Panjang',
    url: '/src/assets/images/product_hangtag_rect_1796367631648.jpg',
  },
  {
    label: 'Hang Tag Persegi & Lingkaran',
    url: '/src/assets/images/product_hangtag_square_1796367633236.jpg',
  },
  {
    label: 'Hang Tag Die-Cut Hampers',
    url: '/src/assets/images/product_hangtag_custom_1796367632628.jpg',
  },
  {
    label: 'Amplop Bisnis DL / C6',
    url: '/src/assets/images/product_envelope_business_1796367634560.jpg',
  },
  {
    label: 'Amplop Hampers Square',
    url: '/src/assets/images/product_envelope_hampers_1796367634694.jpg',
  },
  {
    label: 'Studio Hero Showcase',
    url: '/src/assets/images/hero_tag_letter_studio_1796367631815.jpg',
  },
];

function parseChoiceLines(text: string): OptionChoice[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [labelPart, deltaPart] = line.split('|').map((s) => s.trim());
      return {
        label: labelPart || 'Opsi Standar',
        priceDelta: Number(deltaPart) || 0,
      };
    });
}

function formatChoiceLines(choices?: OptionChoice[]): string {
  if (!choices) return '';
  return choices.map((c) => `${c.label} | ${c.priceDelta}`).join('\n');
}

export function AdminDashboardView({
  user,
  token,
  onLogout,
  onCatalogChanged,
}: AdminDashboardViewProps) {
  const [tab, setTab] = useState<AdminTab>('orders');
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<AdminCustomerRecord[]>([]);

  const [statusFilter, setStatusFilter] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [actionError, setActionError] = useState('');
  const [downloadingFileId, setDownloadingFileId] = useState<number | null>(null);

  // Product Form Modal state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState<ProductCategory>('hangtag');
  const [pDesc, setPDesc] = useState('');
  const [pImage, setPImage] = useState(PRESET_IMAGES[0].url);
  const [pBasePrice, setPBasePrice] = useState(900);
  const [pMinQty, setPMinQty] = useState(100);
  const [pFeatured, setPFeatured] = useState(true);
  const [pActive, setPActive] = useState(true);
  const [pShapesText, setPShapesText] = useState('');
  const [pPapersText, setPPapersText] = useState('');
  const [pSizesText, setPSizesText] = useState('');
  const [pFinishesText, setPFinishesText] = useState('');
  const [pColorsText, setPColorsText] = useState('');
  const [pDesignsText, setPDesignsText] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);

  const loadAll = async () => {
    try {
      const [sumRes, ordRes, prodRes, custRes] = await Promise.all([
        api.adminGetSummary(token),
        api.adminGetOrders(token, statusFilter, orderSearch),
        api.adminGetProducts(token),
        api.adminGetCustomers(token),
      ]);
      setSummary(sumRes.summary);
      setOrders(ordRes.orders);
      setProducts(prodRes.products);
      setCustomers(custRes.customers);
      if (selectedOrder) {
        const refreshed = ordRes.orders.find((o) => o.id === selectedOrder.id) || null;
        setSelectedOrder(refreshed);
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Gagal memuat data admin.');
    }
  };

  useEffect(() => {
    loadAll();
  }, [token, statusFilter, orderSearch]);

  const handleStatusChange = async (orderId: number, nextStatus: OrderStatus) => {
    setActionError('');
    try {
      const res = await api.adminUpdateOrderStatus(orderId, nextStatus, token);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.order : o)));
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(res.order);
      }
      const sumRes = await api.adminGetSummary(token);
      setSummary(sumRes.summary);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Gagal memperbarui status.');
    }
  };

  const handleDownloadDesign = async (fileId: number, fileName: string) => {
    setDownloadingFileId(fileId);
    setActionError('');
    try {
      await api.adminDownloadFile(fileId, fileName, token);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Gagal mengunduh file desain.');
    } finally {
      setDownloadingFileId(null);
    }
  };

  const openCreateProduct = () => {
    setEditingProduct(null);
    setPName('');
    setPCategory('hangtag');
    setPDesc('');
    setPImage(PRESET_IMAGES[0].url);
    setPBasePrice(950);
    setPMinQty(100);
    setPFeatured(true);
    setPActive(true);
    setPShapesText('Persegi Panjang | 0\nPersegi | 50\nLingkaran | 150\nCustom Die-Cut | 350');
    setPPapersText('Art Carton 310gsm | 0\nIvory 350gsm | 150\nKraft Cokelat 300gsm | 100');
    setPSizesText('4 x 7 cm | 0\n5 x 9 cm | 100');
    setPFinishesText('Tanpa Laminasi | 0\nLaminasi Doff | 120\nHot Foil Emas | 450');
    setPColorsText('Cream Ivory | 0\nSand Beige | 150\nWarm Mocha | 250');
    setPDesignsText('Logo Minimalis | 0\nFull Custom Print | 450');
    setProductModalOpen(true);
  };

  const openEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setPName(prod.name);
    setPCategory(prod.category);
    setPDesc(prod.description);
    setPImage(prod.image_url);
    setPBasePrice(prod.base_price);
    setPMinQty(prod.min_qty);
    setPFeatured(prod.is_featured);
    setPActive(prod.is_active);
    setPShapesText(formatChoiceLines(prod.options.shapes));
    setPPapersText(formatChoiceLines(prod.options.papers));
    setPSizesText(formatChoiceLines(prod.options.sizes));
    setPFinishesText(formatChoiceLines(prod.options.finishes));
    setPColorsText(formatChoiceLines(prod.options.colors));
    setPDesignsText(formatChoiceLines(prod.options.designs));
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    setActionError('');

    const builtOptions: ProductOptions = {
      shapes: pCategory === 'hangtag' ? parseChoiceLines(pShapesText) : undefined,
      papers: parseChoiceLines(pPapersText),
      sizes: parseChoiceLines(pSizesText),
      finishes: pCategory === 'hangtag' ? parseChoiceLines(pFinishesText) : undefined,
      colors: pCategory === 'envelope' ? parseChoiceLines(pColorsText) : undefined,
      designs: pCategory === 'envelope' ? parseChoiceLines(pDesignsText) : undefined,
      qtyPresets: editingProduct?.options.qtyPresets || [pMinQty, pMinQty * 2, pMinQty * 5, pMinQty * 10],
      qtyTiers: editingProduct?.options.qtyTiers || [
        { minQty: pMinQty * 2, discountPercent: 10 },
        { minQty: pMinQty * 5, discountPercent: 18 },
        { minQty: pMinQty * 10, discountPercent: 25 },
      ],
    };

    try {
      if (editingProduct) {
        await api.adminUpdateProduct(
          editingProduct.id,
          {
            name: pName,
            category: pCategory,
            description: pDesc,
            image_url: pImage,
            base_price: pBasePrice,
            min_qty: pMinQty,
            is_featured: pFeatured,
            is_active: pActive,
            options: builtOptions,
          },
          token,
        );
      } else {
        await api.adminCreateProduct(
          {
            name: pName,
            category: pCategory,
            description: pDesc,
            image_url: pImage,
            base_price: pBasePrice,
            min_qty: pMinQty,
            is_featured: pFeatured,
            is_active: pActive,
            options: builtOptions,
          },
          token,
        );
      }
      setProductModalOpen(false);
      await loadAll();
      onCatalogChanged();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Gagal menyimpan produk.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (productId: number) => {
    setActionError('');
    try {
      await api.adminDeleteProduct(productId, token);
      await loadAll();
      onCatalogChanged();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Gagal menghapus produk.');
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5D9C5] pb-6">
        <div>
          <p className="text-xs font-medium text-[#6E4E37] mb-1">Dashboard Admin Studio</p>
          <h1 className="font-serif text-3xl font-semibold text-[#2D2016]">
            Manajemen Pesanan &amp; Katalog
          </h1>
          <p className="text-sm text-[#5C4736] mt-1">
            Masuk sebagai {user.name} ({user.email})
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-white border border-[#D6C7B2] text-[#2D2016] hover:bg-[#F3ECE1] rounded-md self-start cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar Admin</span>
        </button>
      </div>

      {/* KPI Strip */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#E5D9C5] rounded-xl p-5">
            <p className="text-xs text-[#735D4C] mb-1">Total Pesanan</p>
            <p className="font-mono text-2xl font-bold text-[#2D2016] tabular-nums">
              {summary.totalOrders}
            </p>
          </div>
          <div className="bg-white border border-[#E5D9C5] rounded-xl p-5">
            <p className="text-xs text-[#735D4C] mb-1">Menunggu Konfirmasi</p>
            <p className="font-mono text-2xl font-bold text-[#8A5A1E] tabular-nums">
              {summary.pendingOrders}
            </p>
          </div>
          <div className="bg-white border border-[#E5D9C5] rounded-xl p-5">
            <p className="text-xs text-[#735D4C] mb-1">Pelanggan Terdaftar</p>
            <p className="font-mono text-2xl font-bold text-[#2D2016] tabular-nums">
              {summary.totalCustomers}
            </p>
          </div>
          <div className="bg-white border border-[#E5D9C5] rounded-xl p-5">
            <p className="text-xs text-[#735D4C] mb-1">Total Pendapatan (Aktif)</p>
            <p className="font-mono text-2xl font-bold text-[#4A3525] tabular-nums">
              {formatIDR(summary.totalRevenue)}
            </p>
          </div>
        </div>
      )}

      {actionError && (
        <p className="text-sm text-[#9E2A2B] bg-[#FDF2F2] border border-[#E5B8B8] rounded-lg px-4 py-3">
          {actionError}
        </p>
      )}

      {/* Workspace Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center p-1 bg-[#EFE6D8] rounded-lg border border-[#E5D9C5]">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`px-4 py-2 text-xs font-medium rounded-md cursor-pointer ${
              tab === 'orders'
                ? 'bg-white text-[#2D2016] font-semibold shadow-xs'
                : 'text-[#5C4736]'
            }`}
          >
            Pesanan Masuk ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('catalog')}
            className={`px-4 py-2 text-xs font-medium rounded-md cursor-pointer ${
              tab === 'catalog'
                ? 'bg-white text-[#2D2016] font-semibold shadow-xs'
                : 'text-[#5C4736]'
            }`}
          >
            Katalog &amp; Harga ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('customers')}
            className={`px-4 py-2 text-xs font-medium rounded-md cursor-pointer ${
              tab === 'customers'
                ? 'bg-white text-[#2D2016] font-semibold shadow-xs'
                : 'text-[#5C4736]'
            }`}
          >
            Data Pelanggan ({customers.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('banner')}
            className={`px-4 py-2 text-xs font-medium rounded-md cursor-pointer ${
              tab === 'banner'
                ? 'bg-white text-[#2D2016] font-semibold shadow-xs'
                : 'text-[#5C4736]'
            }`}
          >
            Banner Home
          </button>
        </div>

        {tab === 'catalog' && (
          <button
            type="button"
            onClick={openCreateProduct}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#4A3525] text-[#FAF6F0] hover:bg-[#37261A] rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Produk Baru</span>
          </button>
        )}
      </div>

      {tab === 'banner' && <BannerEditor token={token} />}
      {/* TAB 1: ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-[#735D4C] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Cari kode pesanan, nama, atau WhatsApp..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter status pesanan"
              className="px-3.5 py-2 text-sm bg-white border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
            >
              <option value="">Semua Status</option>
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-[#E5D9C5] rounded-xl overflow-hidden">
              {orders.length === 0 ? (
                <div className="p-10 text-center text-sm text-[#5C4736]">
                  Belum ada pesanan yang cocok dengan filter ini.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5D9C5] bg-[#FAF6F0] text-xs font-semibold text-[#5C4736]">
                        <th className="py-3 px-4">Kode</th>
                        <th className="py-3 px-4">Pelanggan</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE6D8] text-sm">
                      {orders.map((ord) => (
                        <tr
                          key={ord.id}
                          onClick={() => setSelectedOrder(ord)}
                          className={`cursor-pointer transition-colors ${
                            selectedOrder?.id === ord.id
                              ? 'bg-[#F3ECE1]'
                              : 'hover:bg-[#FAF6F0]'
                          }`}
                        >
                          <td className="py-3 px-4 font-mono text-xs font-semibold text-[#2D2016] whitespace-nowrap">
                            {ord.order_code}
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-medium text-[#2D2016]">{ord.customer_name}</p>
                            <p className="text-xs font-mono text-[#735D4C]">
                              {ord.customer_whatsapp}
                            </p>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <OrderStatusLabel status={ord.status} />
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-[#2D2016] tabular-nums whitespace-nowrap">
                            {formatIDR(ord.total_amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Order Detail Panel */}
            <div className="lg:col-span-5">
              {selectedOrder ? (
                <div className="bg-white border border-[#E5D9C5] rounded-xl p-6 space-y-5">
                  <div className="flex items-start justify-between gap-3 border-b border-[#EFE6D8] pb-4">
                    <div>
                      <p className="text-xs text-[#735D4C]">Detail Pesanan</p>
                      <h3 className="font-mono text-lg font-bold text-[#2D2016]">
                        {selectedOrder.order_code}
                      </h3>
                    </div>
                    <select
                      value={selectedOrder.status}
                      onChange={(e) =>
                        handleStatusChange(selectedOrder.id, e.target.value as OrderStatus)
                      }
                      aria-label="Ubah status pesanan"
                      className="px-3 py-1.5 text-xs font-semibold bg-[#FAF6F0] border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5 text-xs text-[#5C4736]">
                    <p>
                      <strong className="text-[#2D2016]">Nama:</strong> {selectedOrder.customer_name}
                    </p>
                    <p>
                      <strong className="text-[#2D2016]">WhatsApp:</strong>{' '}
                      <span className="font-mono">{selectedOrder.customer_whatsapp}</span>
                    </p>
                    <p>
                      <strong className="text-[#2D2016]">Alamat:</strong>{' '}
                      {selectedOrder.customer_address}
                    </p>
                    {selectedOrder.order_notes && (
                      <p>
                        <strong className="text-[#2D2016]">Catatan Pesanan:</strong>{' '}
                        {selectedOrder.order_notes}
                      </p>
                    )}
                  </div>

                  <div className="space-y-3 border-t border-[#EFE6D8] pt-4">
                    <h4 className="text-xs font-semibold text-[#4A3525]">Spesifikasi Item</h4>
                    {selectedOrder.items.map((item) => (
                      <div
                        key={item.id}
                        className="bg-[#FAF6F0] border border-[#E5D9C5] rounded-lg p-3.5 space-y-2 text-xs"
                      >
                        <div className="flex justify-between gap-2 font-semibold text-[#2D2016]">
                          <span>
                            {item.product_name} ({item.quantity} pcs)
                          </span>
                          <span className="font-mono tabular-nums">
                            {formatIDR(item.subtotal)}
                          </span>
                        </div>
                        <p className="text-[#5C4736]">
                          {[
                            item.specs.shape && `Bentuk: ${item.specs.shape}`,
                            item.specs.size && `Ukuran: ${item.specs.size}`,
                            item.specs.paper && `Bahan: ${item.specs.paper}`,
                            item.specs.finish && `Finishing: ${item.specs.finish}`,
                            item.specs.color && `Warna: ${item.specs.color}`,
                            item.specs.designStyle && `Model: ${item.specs.designStyle}`,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                        {item.specs.notes && (
                          <p className="text-[#735D4C] italic">Catatan: {item.specs.notes}</p>
                        )}
                        {item.design_file_id ? (
                          <button
                            type="button"
                            disabled={downloadingFileId === item.design_file_id}
                            onClick={() =>
                              handleDownloadDesign(item.design_file_id!, item.design_file_name)
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#4A3525] text-[#FAF6F0] hover:bg-[#37261A] rounded-md cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>
                              {downloadingFileId === item.design_file_id
                                ? 'Mengunduh...'
                                : `Unduh Desain (${item.design_file_name})`}
                            </span>
                          </button>
                        ) : (
                          <p className="text-[11px] text-[#735D4C]">
                            Tidak ada file desain yang diunggah.
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-white border border-[#E5D9C5] rounded-xl p-8 text-center text-sm text-[#735D4C]">
                  Klik salah satu pesanan pada tabel di sebelah kiri untuk melihat detail
                  spesifikasi, mengubah status, dan mengunduh file desain pelanggan.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CATALOG & PRICING */}
      {tab === 'catalog' && (
        <div className="bg-white border border-[#E5D9C5] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5D9C5] bg-[#FAF6F0] text-xs font-semibold text-[#5C4736]">
                  <th className="py-3 px-4">Produk</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4 text-right">Harga Dasar</th>
                  <th className="py-3 px-4 text-right">Min. Order</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE6D8] text-sm">
                {products.map((prod) => (
                  <tr key={prod.id} className="hover:bg-[#FAF6F0]">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#2D2016]">{prod.name}</p>
                      <p className="text-xs text-[#735D4C] truncate max-w-md">{prod.description}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#5C4736] whitespace-nowrap">
                      {prod.category === 'hangtag' ? 'Hand Tag Custom' : 'Amplop Custom'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-[#2D2016] tabular-nums whitespace-nowrap">
                      {formatIDR(prod.base_price)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-[#5C4736] tabular-nums whitespace-nowrap">
                      {prod.min_qty} pcs
                    </td>
                    <td className="py-3 px-4 text-xs whitespace-nowrap">
                      <span
                        className={
                          prod.is_active ? 'text-[#2E6B47] font-semibold' : 'text-[#735D4C]'
                        }
                      >
                        {prod.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditProduct(prod)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#FAF6F0] border border-[#D6C7B2] hover:bg-[#EFE6D8] rounded-md cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit Harga &amp; Opsi</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(prod.id)}
                          aria-label={`Hapus ${prod.name}`}
                          className="p-1.5 text-[#735D4C] hover:text-[#9E2A2B] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: CUSTOMERS */}
      {tab === 'customers' && (
        <div className="bg-white border border-[#E5D9C5] rounded-xl overflow-hidden">
          {customers.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#5C4736]">
              Belum ada akun pelanggan yang terdaftar.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5D9C5] bg-[#FAF6F0] text-xs font-semibold text-[#5C4736]">
                    <th className="py-3 px-4">Pelanggan</th>
                    <th className="py-3 px-4">Brand / Usaha</th>
                    <th className="py-3 px-4">Kontak</th>
                    <th className="py-3 px-4 text-right">Pesanan</th>
                    <th className="py-3 px-4 text-right">Total Belanja</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE6D8] text-sm">
                  {customers.map((cust) => (
                    <tr key={cust.id} className="hover:bg-[#FAF6F0]">
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#2D2016]">{cust.name}</p>
                        <p className="text-xs text-[#735D4C]">{cust.email}</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#5C4736]">
                        {cust.business_name || '-'}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#5C4736]">
                        <p className="font-mono">{cust.phone || '-'}</p>
                        <p className="text-[#735D4C] truncate max-w-xs">{cust.address || '-'}</p>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                        {cust.order_count}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-[#2D2016] tabular-nums">
                        {formatIDR(cust.total_spent)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* PRODUCT & PRICING EDITOR MODAL */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#2D2016]/60 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FAF6F0] border border-[#D6C7B2] rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-[#E5D9C5] px-6 py-4 flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-[#2D2016]">
                {editingProduct ? 'Edit Produk & Harga Variasi' : 'Tambah Produk Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="w-8 h-8 inline-flex items-center justify-center rounded-md hover:bg-[#F3ECE1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4A3525] mb-1">
                    Nama Produk
                  </label>
                  <input
                    type="text"
                    required
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#D6C7B2] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A3525] mb-1">
                    Kategori
                  </label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value as ProductCategory)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#D6C7B2] rounded-lg"
                  >
                    <option value="hangtag">Hand Tag Custom</option>
                    <option value="envelope">Amplop Custom</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4A3525] mb-1">
                  Deskripsi Produk
                </label>
                <textarea
                  rows={2}
                  required
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#D6C7B2] rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4A3525] mb-1">
                    Foto Studio
                  </label>
                  <select
                    value={pImage}
                    onChange={(e) => setPImage(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#D6C7B2] rounded-lg"
                  >
                    {PRESET_IMAGES.map((img) => (
                      <option key={img.url} value={img.url}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A3525] mb-1">
                    Harga Dasar / pcs (IDR)
                  </label>
                  <input
                    type="number"
                    min={100}
                    required
                    value={pBasePrice}
                    onChange={(e) => setPBasePrice(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#D6C7B2] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A3525] mb-1">
                    Minimum Order (pcs)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={pMinQty}
                    onChange={(e) => setPMinQty(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#D6C7B2] rounded-lg"
                  />
                </div>
              </div>

              <div className="flex items-center gap-6 pt-1 text-xs font-medium text-[#2D2016]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pFeatured}
                    onChange={(e) => setPFeatured(e.target.checked)}
                  />
                  <span>Tampilkan di Produk Unggulan</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pActive}
                    onChange={(e) => setPActive(e.target.checked)}
                  />
                  <span>Produk Aktif di Katalog</span>
                </label>
              </div>

              <div className="border-t border-[#E5D9C5] pt-4 space-y-3">
                <p className="text-xs text-[#735D4C]">
                  Format variasi per baris: <span className="font-mono">Nama Opsi | Tambahan Harga</span>{' '}
                  (contoh: <span className="font-mono">Cotton 400gsm | 450</span>)
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#4A3525] mb-1">
                      Bahan Kertas
                    </label>
                    <textarea
                      rows={3}
                      value={pPapersText}
                      onChange={(e) => setPPapersText(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#D6C7B2] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A3525] mb-1">
                      Pilihan Ukuran
                    </label>
                    <textarea
                      rows={3}
                      value={pSizesText}
                      onChange={(e) => setPSizesText(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#D6C7B2] rounded-lg"
                    />
                  </div>
                  {pCategory === 'hangtag' ? (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-[#4A3525] mb-1">
                          Pilihan Bentuk
                        </label>
                        <textarea
                          rows={3}
                          value={pShapesText}
                          onChange={(e) => setPShapesText(e.target.value)}
                          className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#D6C7B2] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#4A3525] mb-1">
                          Pilihan Finishing
                        </label>
                        <textarea
                          rows={3}
                          value={pFinishesText}
                          onChange={(e) => setPFinishesText(e.target.value)}
                          className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#D6C7B2] rounded-lg"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-[#4A3525] mb-1">
                          Warna Kertas
                        </label>
                        <textarea
                          rows={3}
                          value={pColorsText}
                          onChange={(e) => setPColorsText(e.target.value)}
                          className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#D6C7B2] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#4A3525] mb-1">
                          Model Desain
                        </label>
                        <textarea
                          rows={3}
                          value={pDesignsText}
                          onChange={(e) => setPDesignsText(e.target.value)}
                          className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#D6C7B2] rounded-lg"
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-4 py-2 text-sm text-[#5C4736] hover:bg-[#EFE6D8] rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-5 py-2 text-sm font-semibold bg-[#4A3525] text-[#FAF6F0] hover:bg-[#37261A] rounded-lg cursor-pointer"
                >
                  {savingProduct ? 'Menyimpan...' : 'Simpan Produk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
