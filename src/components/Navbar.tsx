import { useState } from 'react';
import { Menu, ShoppingBag, User as UserIcon, X } from 'lucide-react';
import type { User } from '../types.ts';

export type ActivePage =
  | 'home'
  | 'products'
  | 'how-to-order'
  | 'about'
  | 'contact'
  | 'account'
  | 'admin';

interface NavbarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  cartCount: number;
  onOpenCart: () => void;
  user: User | null;
  onOpenAuth: () => void;
}

const NAV_ITEMS: Array<{ id: ActivePage; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'products', label: 'Produk' },
  { id: 'how-to-order', label: 'Cara Pemesanan' },
  { id: 'about', label: 'Tentang Kami' },
  { id: 'contact', label: 'Kontak' },
];

export function Navbar({
  activePage,
  onNavigate,
  cartCount,
  onOpenCart,
  user,
  onOpenAuth,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: ActivePage) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAccountClick = () => {
    setMobileOpen(false);
    if (!user) {
      onOpenAuth();
    } else if (user.role === 'admin') {
      handleNav('admin');
    } else {
      handleNav('account');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF6F0]/95 backdrop-blur-sm border-b border-[#E5D9C5]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#2D2016] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#6E4E37]"
        >
          Tag &amp; Letter Studio
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#5C4736]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#6E4E37] ${
                  isActive
                    ? 'text-[#2D2016] font-semibold'
                    : 'hover:text-[#2D2016]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#4A3525]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Cart & Account Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label="Buka Keranjang Belanja"
            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-[#2D2016] hover:bg-[#EFE6D8] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" strokeWidth={1.75} />
            <span className="hidden sm:inline">Keranjang</span>
            <span className="font-mono text-xs tabular-nums font-semibold text-[#4A3525]">
              ({cartCount})
            </span>
          </button>

          <button
            type="button"
            onClick={handleAccountClick}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#4A3525] text-[#FAF6F0] hover:bg-[#37261A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <UserIcon className="w-4 h-4" strokeWidth={1.75} />
            <span>
              {!user
                ? 'Masuk / Daftar'
                : user.role === 'admin'
                  ? 'Dashboard Admin'
                  : user.name.split(' ')[0]}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup Menu' : 'Buka Menu'}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-[#2D2016] hover:bg-[#EFE6D8] rounded-md cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#FAF6F0] border-t border-[#E5D9C5] px-4 py-4 space-y-2">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`block w-full text-left px-3 py-2.5 rounded-md text-sm font-medium cursor-pointer ${
                activePage === item.id
                  ? 'bg-[#EFE6D8] text-[#2D2016] font-semibold'
                  : 'text-[#5C4736] hover:bg-[#EFE6D8]/60'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-[#E5D9C5]">
            <button
              type="button"
              onClick={handleAccountClick}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#4A3525] text-[#FAF6F0] rounded-md cursor-pointer"
            >
              <UserIcon className="w-4 h-4" />
              <span>
                {!user
                  ? 'Masuk / Daftar Akun'
                  : user.role === 'admin'
                    ? 'Dashboard Admin'
                    : `Akun Saya (${user.name.split(' ')[0]})`}
              </span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
