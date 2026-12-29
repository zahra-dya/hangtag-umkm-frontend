import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  FileCheck2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type { CartItem, OrderRecord, User } from '../types.ts';
import { formatIDR } from '../lib/pricing.ts';
import { api, buildWhatsAppUrl } from '../lib/api.ts';
import { OrderStatusLabel } from './OrderStatusLabel.tsx';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  user: User | null;
  token: string | null;
  onClose: () => void;
  onUpdateQty: (cartId: string, nextQty: number) => void;
  onRemoveItem: (cartId: string) => void;
  onClearCart: () => void;
  onOrderCreated: (order: OrderRecord) => void;
  onOpenAuth: () => void;
}

export function CartDrawer({
  open,
  items,
  user,
  token,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderCreated,
  onOpenAuth,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerWhatsapp, setCustomerWhatsapp] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name);
      setCustomerWhatsapp((prev) => prev || user.phone);
      setCustomerAddress((prev) => prev || user.address);
    }
  }, [user]);

  useEffect(() => {
    if (items.length > 0 && confirmedOrder) {
      setConfirmedOrder(null);
    }
  }, [items.length, confirmedOrder]);

  if (!open) return null;

  const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    setError('');
    try {
      const res = await api.createOrder(
        {
          customerName,
          customerWhatsapp,
          customerAddress,
          orderNotes,
          items: items.map((it) => ({
            productId: it.product.id,
            quantity: it.quantity,
            specs: it.specs,
            designFileId: it.designFile ? it.designFile.id : null,
          })),
        },
        token,
      );
      setConfirmedOrder(res.order);
      onClearCart();
      onOrderCreated(res.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat pesanan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2D2016]/50 backdrop-blur-[2px] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Pesanan"
    >
      <div className="w-full max-w-lg bg-[#FAF6F0] h-full border-l border-[#D6C7B2] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5D9C5] bg-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#4A3525]" />
            <h2 className="font-serif text-xl font-semibold text-[#2D2016]">
              {confirmedOrder ? 'Pesanan Tercatat' : 'Keranjang & Checkout'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-[#D6C7B2] hover:bg-[#F3ECE1] text-[#2D2016] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {confirmedOrder ? (
            <div className="bg-white border border-[#D6C7B2] rounded-xl p-6 space-y-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#2E6B47] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#6E4E37]">Pesanan Berhasil Dibuat</p>
                  <h3 className="font-serif text-2xl font-semibold text-[#2D2016] font-mono">
                    {confirmedOrder.order_code}
                  </h3>
                  <div className="mt-1">
                    <OrderStatusLabel status={confirmedOrder.status} />
                  </div>
                </div>
              </div>

              <div className="border-t border-[#EFE6D8] pt-4 space-y-2 text-xs text-[#5C4736]">
                <p>
                  <strong className="text-[#2D2016]">Penerima:</strong> {confirmedOrder.customer_name}
                </p>
                <p>
                  <strong className="text-[#2D2016]">WhatsApp:</strong>{' '}
                  <span className="font-mono">{confirmedOrder.customer_whatsapp}</span>
                </p>
                <p>
                  <strong className="text-[#2D2016]">Alamat:</strong> {confirmedOrder.customer_address}
                </p>
              </div>

              <div className="border-t border-[#EFE6D8] pt-4 space-y-2">
                {confirmedOrder.items.map((it) => (
                  <div key={it.id} className="flex justify-between gap-3 text-xs">
                    <div>
                      <p className="font-semibold text-[#2D2016]">
                        {it.product_name} ({it.quantity} pcs)
                      </p>
                      <p className="text-[#735D4C]">
                        {[it.specs.shape, it.specs.size, it.specs.paper, it.specs.finish, it.specs.color]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                    <span className="font-mono font-semibold text-[#2D2016] tabular-nums shrink-0">
                      {formatIDR(it.subtotal)}
                    </span>
                  </div>
                ))}
                <div className="pt-3 border-t border-[#E5D9C5] flex justify-between items-baseline">
                  <span className="text-sm font-semibold text-[#2D2016]">Total Estimasi</span>
                  <span className="font-mono text-lg font-bold text-[#4A3525] tabular-nums">
                    {formatIDR(confirmedOrder.total_amount)}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <a
                  href={buildWhatsAppUrl(
                    `Halo Admin Tag & Letter Studio, saya baru saja membuat pesanan dengan kode ${confirmedOrder.order_code} atas nama ${confirmedOrder.customer_name} (Total: ${formatIDR(confirmedOrder.total_amount)}). Mohon konfirmasinya.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#4A3525] text-[#FAF6F0] hover:bg-[#37261A] rounded-lg transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Konfirmasi Pesanan via WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 text-xs font-semibold text-[#4A3525] hover:bg-[#F3ECE1] rounded-lg cursor-pointer"
                >
                  Tutup &amp; Lanjutkan Belanja
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="bg-white border border-[#E5D9C5] rounded-xl p-10 text-center space-y-3">
              <ShoppingBag className="w-8 h-8 text-[#735D4C] mx-auto opacity-70" />
              <h3 className="font-serif text-xl font-semibold text-[#2D2016]">
                Keranjang Masih Kosong
              </h3>
              <p className="text-sm text-[#5C4736]">
                Pilih produk hand tag atau amplop custom dari katalog untuk memulai pesanan Anda.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-semibold bg-[#4A3525] text-[#FAF6F0] rounded-md cursor-pointer"
              >
                Lihat Katalog
              </button>
            </div>
          ) : (
            <>
              {/* Itemized List */}
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.cartId}
                    className="bg-white border border-[#E5D9C5] rounded-xl p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#735D4C]">
                          {item.product.category === 'hangtag' ? 'Hand Tag Custom' : 'Amplop Custom'}
                        </p>
                        <h3 className="font-semibold text-sm text-[#2D2016]">
                          {item.product.name}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.cartId)}
                        aria-label={`Hapus ${item.product.name}`}
                        className="text-[#735D4C] hover:text-[#9E2A2B] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-xs text-[#5C4736] leading-relaxed">
                      {[
                        item.specs.shape,
                        item.specs.size,
                        item.specs.paper,
                        item.specs.finish,
                        item.specs.color,
                        item.specs.designStyle,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>

                    {item.specs.notes && (
                      <p className="text-xs text-[#735D4C] italic">Catatan: {item.specs.notes}</p>
                    )}

                    {item.designFile && (
                      <div className="flex items-center gap-1.5 text-xs text-[#4A3525] font-medium">
                        <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">File: {item.designFile.originalName}</span>
                      </div>
                    )}

                    <div className="pt-2 border-t border-[#EFE6D8] flex items-center justify-between gap-4">
                      <div className="inline-flex items-center border border-[#D6C7B2] rounded-md bg-[#FAF6F0]">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQty(
                              item.cartId,
                              Math.max(item.product.min_qty, item.quantity - 50),
                            )
                          }
                          aria-label="Kurangi jumlah"
                          className="p-1.5 text-[#4A3525] hover:bg-[#EFE6D8] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-mono font-semibold text-[#2D2016] tabular-nums">
                          {item.quantity} pcs
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.cartId, item.quantity + 50)}
                          aria-label="Tambah jumlah"
                          className="p-1.5 text-[#4A3525] hover:bg-[#EFE6D8] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="block text-[11px] text-[#735D4C] font-mono tabular-nums">
                          {formatIDR(item.unitPrice)}/pcs
                        </span>
                        <span className="font-mono text-sm font-bold text-[#2D2016] tabular-nums">
                          {formatIDR(item.subtotal)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Account link banner if guest */}
              {!user && (
                <div className="bg-[#F3ECE1] border border-[#D6C7B2] rounded-xl p-4 flex items-center justify-between gap-3">
                  <p className="text-xs text-[#5C4736]">
                    Masuk ke akun agar pesanan tersimpan di riwayat akun Anda.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="text-xs font-semibold text-[#4A3525] underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Masuk / Daftar
                  </button>
                </div>
              )}

              {/* Checkout Form */}
              <form
                id="checkout-form"
                onSubmit={handleCheckout}
                className="bg-white border border-[#E5D9C5] rounded-xl p-5 space-y-4"
              >
                <h3 className="font-serif text-lg font-semibold text-[#2D2016]">
                  Data Pengiriman &amp; Checkout
                </h3>

                <div>
                  <label htmlFor="co-name" className="block text-xs font-semibold text-[#4A3525] mb-1">
                    Nama Penerima / Brand
                  </label>
                  <input
                    id="co-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Contoh: Nindya Putri / Senja Studio"
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
                  />
                </div>

                <div>
                  <label htmlFor="co-wa" className="block text-xs font-semibold text-[#4A3525] mb-1">
                    Nomor WhatsApp Aktif
                  </label>
                  <input
                    id="co-wa"
                    type="tel"
                    required
                    value={customerWhatsapp}
                    onChange={(e) => setCustomerWhatsapp(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="w-full px-3 py-2 text-sm font-mono bg-[#FAF6F0] border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
                  />
                </div>

                <div>
                  <label htmlFor="co-addr" className="block text-xs font-semibold text-[#4A3525] mb-1">
                    Alamat Pengiriman Lengkap
                  </label>
                  <textarea
                    id="co-addr"
                    rows={3}
                    required
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    placeholder="Jalan, nomor rumah/toko, kecamatan, kota, dan kode pos"
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
                  />
                </div>

                <div>
                  <label htmlFor="co-notes" className="block text-xs font-semibold text-[#4A3525] mb-1">
                    Catatan Pesanan (Opsional)
                  </label>
                  <input
                    id="co-notes"
                    type="text"
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder="Contoh: Mohon kirim preview layout sebelum cetak"
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
                  />
                </div>

                {error && (
                  <p className="text-xs text-[#9E2A2B] bg-[#FDF2F2] border border-[#E5B8B8] rounded-md px-3 py-2">
                    {error}
                  </p>
                )}
              </form>
            </>
          )}
        </div>

        {/* Footer Checkout Action */}
        {!confirmedOrder && items.length > 0 && (
          <div className="p-6 border-t border-[#E5D9C5] bg-white space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-[#5C4736]">Total Estimasi Pesanan</span>
              <span className="font-mono text-xl font-bold text-[#2D2016] tabular-nums">
                {formatIDR(totalAmount)}
              </span>
            </div>
            <button
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="w-full py-3 text-sm font-semibold bg-[#4A3525] text-[#FAF6F0] hover:bg-[#37261A] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {submitting ? 'Memproses Pesanan...' : 'Buat Pesanan Sekarang'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
