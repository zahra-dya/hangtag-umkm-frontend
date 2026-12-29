import { useEffect, useState, type FormEvent } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import type { User } from '../types.ts';
import { api } from '../lib/api.ts';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (token: string, user: User) => void;
}

type AuthTab = 'login' | 'register' | 'admin';

export function AuthModal({ open, onClose, onAuthenticated }: AuthModalProps) {
  const [tab, setTab] = useState<AuthTab>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [address, setAddress] = useState('');

  const [adminStatus, setAdminStatus] = useState<{
    claimed: boolean;
    hasEnvPasscode: boolean;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || tab !== 'admin') return;
    api
      .getAdminStatus()
      .then((res) => setAdminStatus(res))
      .catch(() => setAdminStatus({ claimed: false, hasEnvPasscode: false }));
  }, [open, tab]);

  if (!open) return null;

  const isFirstRunClaim =
    tab === 'admin' && adminStatus && !adminStatus.hasEnvPasscode && !adminStatus.claimed;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (tab === 'login') {
        const res = await api.login({ email, password });
        onAuthenticated(res.token, res.user);
        onClose();
      } else if (tab === 'register') {
        const res = await api.register({
          name,
          email,
          password,
          phone,
          business_name: businessName,
          address,
        });
        onAuthenticated(res.token, res.user);
        onClose();
      } else if (isFirstRunClaim) {
        const res = await api.claimAdmin({ name, email, password });
        onAuthenticated(res.token, res.user);
        onClose();
      } else {
        const res = await api.adminLogin({ email, password });
        onAuthenticated(res.token, res.user);
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Autentikasi gagal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2D2016]/60 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Masuk atau Daftar Akun"
    >
      <div className="bg-[#FAF6F0] border border-[#D6C7B2] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-white border-b border-[#E5D9C5] flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-[#2D2016]">
            Akun Tag &amp; Letter Studio
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela akun"
            className="w-8 h-8 inline-flex items-center justify-center rounded-md hover:bg-[#F3ECE1] text-[#2D2016] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#EFE6D8] rounded-lg border border-[#E5D9C5]">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setError('');
              }}
              className={`py-2 text-xs font-medium rounded-md cursor-pointer ${
                tab === 'login' ? 'bg-white text-[#2D2016] font-semibold shadow-xs' : 'text-[#5C4736]'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setError('');
              }}
              className={`py-2 text-xs font-medium rounded-md cursor-pointer ${
                tab === 'register'
                  ? 'bg-white text-[#2D2016] font-semibold shadow-xs'
                  : 'text-[#5C4736]'
              }`}
            >
              Daftar
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('admin');
                setError('');
              }}
              className={`py-2 text-xs font-medium rounded-md cursor-pointer ${
                tab === 'admin' ? 'bg-white text-[#2D2016] font-semibold shadow-xs' : 'text-[#5C4736]'
              }`}
            >
              Admin
            </button>
          </div>

          {isFirstRunClaim && (
            <div className="bg-[#F3ECE1] border border-[#D6C7B2] rounded-xl p-4 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#4A3525] shrink-0 mt-0.5" />
              <div className="text-xs text-[#5C4736] leading-relaxed">
                <p className="font-semibold text-[#2D2016] mb-0.5">
                  Aktivasi Akun Admin Pertama
                </p>
                <p>
                  Belum ada akun admin terdaftar. Buat kredensial pemilik studio pertama untuk
                  mengelola pesanan, file desain, dan katalog produk.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {(tab === 'register' || isFirstRunClaim) && (
              <div>
                <label className="block text-xs font-semibold text-[#4A3525] mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama lengkap Anda"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
                />
              </div>
            )}

            {!(tab === 'admin' && adminStatus?.hasEnvPasscode) && (
              <div>
                <label className="block text-xs font-semibold text-[#4A3525] mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#4A3525] mb-1">
                {tab === 'admin' && adminStatus?.hasEnvPasscode ? 'Passcode Admin' : 'Password'}
              </label>
              <input
                type="password"
                required
                minLength={tab === 'register' ? 6 : isFirstRunClaim ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  isFirstRunClaim
                    ? 'Minimal 8 karakter'
                    : tab === 'register'
                      ? 'Minimal 6 karakter'
                      : 'Masukkan password'
                }
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
              />
            </div>

            {tab === 'register' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#4A3525] mb-1">
                      No. WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0812xxxxxxxx"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A3525] mb-1">
                      Nama Brand / UMKM
                    </label>
                    <input
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Opsional"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A3525] mb-1">
                    Alamat Pengiriman
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Alamat lengkap (opsional, dapat diisi nanti)"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
                  />
                </div>
              </>
            )}

            {error && (
              <p className="text-xs text-[#9E2A2B] bg-[#FDF2F2] border border-[#E5B8B8] rounded-md px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 text-sm font-semibold bg-[#4A3525] text-[#FAF6F0] hover:bg-[#37261A] disabled:opacity-60 rounded-lg cursor-pointer"
            >
              {loading
                ? 'Memproses...'
                : tab === 'login'
                  ? 'Masuk ke Akun'
                  : tab === 'register'
                    ? 'Buat Akun Pelanggan'
                    : isFirstRunClaim
                      ? 'Aktivasi Akun Admin'
                      : 'Masuk Dashboard Admin'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
