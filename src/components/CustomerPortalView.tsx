import { useEffect, useState, type FormEvent } from 'react';
import { FileText, LogOut, MessageCircle, Star } from 'lucide-react';
import type { OrderRecord, User } from '../types.ts';
import { formatIDR } from '../lib/pricing.ts';
import { api, buildWhatsAppUrl } from '../lib/api.ts';
import { OrderStatusLabel } from './OrderStatusLabel.tsx';

interface CustomerPortalViewProps {
  user: User;
  token: string;
  onUserUpdated: (user: User) => void;
  onLogout: () => void;
  onReviewSubmitted: () => void;
}

export function CustomerPortalView({
  user,
  token,
  onUserUpdated,
  onLogout,
  onReviewSubmitted,
}: CustomerPortalViewProps) {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [businessName, setBusinessName] = useState(user.business_name);
  const [address, setAddress] = useState(user.address);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');

  const [reviewingOrderId, setReviewingOrderId] = useState<number | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  const loadOrders = () => {
    setLoadingOrders(true);
    api
      .getMyOrders(token)
      .then((res) => setOrders(res.orders))
      .catch(() => setOrders([]))
      .finally(() => setLoadingOrders(false));
  };

  useEffect(() => {
    loadOrders();
  }, [token]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMessage('');
    try {
      const res = await api.updateProfile(
        { name, phone, address, business_name: businessName },
        token,
      );
      onUserUpdated(res.user);
      setProfileMessage('Profil berhasil diperbarui.');
    } catch (err) {
      setProfileMessage(err instanceof Error ? err.message : 'Gagal memperbarui profil.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSubmitReview = async (orderId: number) => {
    setReviewError('');
    try {
      await api.submitOrderReview(orderId, { rating, comment }, token);
      setReviewingOrderId(null);
      setComment('');
      setRating(5);
      loadOrders();
      onReviewSubmitted();
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Gagal mengirim ulasan.');
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5D9C5] pb-6">
        <div>
          <p className="text-xs font-medium text-[#6E4E37] mb-1">Akun Pelanggan</p>
          <h1 className="font-serif text-3xl font-semibold text-[#2D2016]">
            Halo, {user.name}
          </h1>
          <p className="text-sm text-[#5C4736] mt-1">{user.email}</p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-white border border-[#D6C7B2] text-[#2D2016] hover:bg-[#F3ECE1] rounded-md self-start cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar Akun</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Profile Form */}
        <div className="lg:col-span-4">
          <form
            onSubmit={handleSaveProfile}
            className="bg-white border border-[#E5D9C5] rounded-xl p-6 space-y-4"
          >
            <h2 className="font-serif text-xl font-semibold text-[#2D2016]">Profil Pelanggan</h2>

            <div>
              <label className="block text-xs font-semibold text-[#4A3525] mb-1">Nama Lengkap</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A3525] mb-1">
                Nama Brand / Usaha
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Contoh: Rumah Craft"
                className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A3525] mb-1">
                Nomor WhatsApp
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full px-3 py-2 text-sm font-mono bg-[#FAF6F0] border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A3525] mb-1">
                Alamat Pengiriman Default
              </label>
              <textarea
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
              />
            </div>

            {profileMessage && <p className="text-xs text-[#4A3525] font-medium">{profileMessage}</p>}

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full py-2.5 text-sm font-semibold bg-[#4A3525] text-[#FAF6F0] hover:bg-[#37261A] rounded-lg cursor-pointer"
            >
              {savingProfile ? 'Menyimpan...' : 'Simpan Profil'}
            </button>
          </form>
        </div>

        {/* Right: Order History */}
        <div className="lg:col-span-8 space-y-5">
          <h2 className="font-serif text-2xl font-semibold text-[#2D2016]">Riwayat Pesanan</h2>

          {loadingOrders ? (
            <div className="bg-white border border-[#E5D9C5] rounded-xl p-8 text-sm text-[#735D4C]">
              Memuat riwayat pesanan...
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white border border-[#E5D9C5] rounded-xl p-10 text-center space-y-2">
              <p className="font-serif text-lg font-semibold text-[#2D2016]">
                Belum Ada Pesanan
              </p>
              <p className="text-sm text-[#5C4736]">
                Pesanan yang Anda buat saat masuk akun akan tampil di sini lengkap dengan status
                produksinya.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white border border-[#E5D9C5] rounded-xl p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE6D8] pb-3">
                    <div>
                      <span className="font-mono text-sm font-semibold text-[#2D2016]">
                        {order.order_code}
                      </span>
                      <span className="text-xs text-[#735D4C] ml-3 tabular-nums">
                        {new Date(order.created_at + 'Z').toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <OrderStatusLabel status={order.status} />
                  </div>

                  <div className="space-y-2.5">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-sm text-[#2D2016]">
                            {item.product_name} ·{' '}
                            <span className="font-mono tabular-nums">{item.quantity} pcs</span>
                          </p>
                          <p className="text-[#5C4736]">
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
                          {item.design_file_name && (
                            <p className="inline-flex items-center gap-1 text-[#6E4E37] mt-0.5">
                              <FileText className="w-3.5 h-3.5" />
                              <span>Desain: {item.design_file_name}</span>
                            </p>
                          )}
                        </div>
                        <span className="font-mono text-sm font-semibold text-[#2D2016] tabular-nums shrink-0">
                          {formatIDR(item.subtotal)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-[#EFE6D8] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-xs text-[#735D4C] mr-2">Total Pesanan:</span>
                      <span className="font-mono text-base font-bold text-[#4A3525] tabular-nums">
                        {formatIDR(order.total_amount)}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <a
                        href={buildWhatsAppUrl(
                          `Halo Admin, saya ingin menanyakan status pesanan ${order.order_code}.`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FAF6F0] border border-[#D6C7B2] text-[#2D2016] hover:bg-[#EFE6D8] rounded-md"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Tanya Admin</span>
                      </a>

                      {order.status === 'Selesai' && !order.has_review && (
                        <button
                          type="button"
                          onClick={() =>
                            setReviewingOrderId(reviewingOrderId === order.id ? null : order.id)
                          }
                          className="px-3 py-1.5 text-xs font-semibold bg-[#4A3525] text-[#FAF6F0] rounded-md cursor-pointer"
                        >
                          Beri Ulasan
                        </button>
                      )}
                    </div>
                  </div>

                  {reviewingOrderId === order.id && (
                    <div className="bg-[#FAF6F0] border border-[#D6C7B2] rounded-lg p-4 space-y-3">
                      <p className="text-xs font-semibold text-[#2D2016]">
                        Bagikan Pengalaman Cetak Anda
                      </p>
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            aria-label={`Beri ${star} bintang`}
                            className="p-0.5 cursor-pointer"
                          >
                            <Star
                              className={`w-5 h-5 ${
                                star <= rating
                                  ? 'fill-[#6E4E37] text-[#6E4E37]'
                                  : 'text-[#D6C7B2]'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <textarea
                        rows={2}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Bagaimana kualitas kertas, hasil cetak, dan layanan kami?"
                        className="w-full px-3 py-2 text-xs bg-white border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
                      />
                      {reviewError && <p className="text-xs text-[#9E2A2B]">{reviewError}</p>}
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleSubmitReview(order.id)}
                          className="px-4 py-1.5 text-xs font-semibold bg-[#4A3525] text-[#FAF6F0] rounded-md cursor-pointer"
                        >
                          Kirim Ulasan
                        </button>
                        <button
                          type="button"
                          onClick={() => setReviewingOrderId(null)}
                          className="px-3 py-1.5 text-xs text-[#5C4736] cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
