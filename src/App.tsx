import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import type { CartItem, OrderRecord, Product, Testimonial, User } from './types.ts';
import { api, buildWhatsAppUrl } from './lib/api.ts';
import { calculatePriceBreakdown } from './lib/pricing.ts';
import { Navbar, type ActivePage } from './components/Navbar.tsx';
import { HomeView } from './components/HomeView.tsx';
import { CatalogView } from './components/CatalogView.tsx';
import { ProductCustomizerModal } from './components/ProductCustomizerModal.tsx';
import { AboutView, ContactView, HowToOrderView } from './components/InfoViews.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { CustomerPortalView } from './components/CustomerPortalView.tsx';
import { AdminDashboardView } from './components/AdminDashboardView.tsx';

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [catalogError,setCatalogError]=useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Auth held in React memory only (no localStorage token storage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const fetchCatalog = () => {
    setLoadingCatalog(true);
    api
      .getProducts()
      .then(res=>{
        if(!Array.isArray(res?.products)) throw Error('Invalid catalog');
        setProducts(res.products);
        setCatalogError(false);
      })
      .catch(()=>setCatalogError(true))
      .finally(() => setLoadingCatalog(false));
  };

  const fetchTestimonials = () => {
    api
      .getTestimonials()
      .then((res) => setTestimonials(res.testimonials))
      .catch(() => setTestimonials([]));
  };

  useEffect(() => {
    fetchCatalog();
    fetchTestimonials();
  }, []);

  const handleAddToCart = (item: CartItem) => {
    setCart((prev) => [...prev, item]);
    setCartOpen(true);
  };

  const handleUpdateCartQty = (cartId: string, nextQty: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.cartId !== cartId) return item;
        const pricing = calculatePriceBreakdown(item.product, item.specs, nextQty);
        return {
          ...item,
          quantity: Math.max(item.product.min_qty, nextQty),
          unitPrice: pricing.unitPrice,
          subtotal: pricing.subtotal,
        };
      }),
    );
  };

  const handleRemoveCartItem = (cartId: string) => {
    setCart((prev) => prev.filter((it) => it.cartId !== cartId));
  };

  const handleAuthenticated = (nextToken: string, nextUser: User) => {
    setToken(nextToken);
    setUser(nextUser);
    if (nextUser.role === 'admin') {
      setActivePage('admin');
    } else if (activePage === 'admin') {
      setActivePage('account');
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setActivePage('home');
  };

  const handleOrderCreated = (_order: OrderRecord) => {
    // Keep cart cleared; user sees receipt in CartDrawer
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#2D2016]">
      <Navbar
        activePage={activePage}
        onNavigate={setActivePage}
        cartCount={cart.length}
        onOpenCart={() => setCartOpen(true)}
        user={user}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      <main className="flex-1">
        {loadingCatalog && products.length === 0 ? (
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-20 text-center text-sm text-[#735D4C]">
            Memuat katalog Tag &amp; Letter Studio...
          </div>
        ) : (
          <>
            {activePage === 'home' && (
              <HomeView
                products={products}
                testimonials={testimonials}
                onNavigate={setActivePage}
                onSelectProduct={setSelectedProduct}
              />
            )}

            {catalogError && ['home','products'].includes(activePage) && <p role="alert" className="p-5 text-center">Katalog gagal dimuat dari server. <button className="underline" onClick={fetchCatalog}>Coba lagi</button></p>}
            {activePage === 'products' && !catalogError && (
              <CatalogView products={products} onSelectProduct={setSelectedProduct} />
            )}

            {activePage === 'how-to-order' && <HowToOrderView onNavigate={setActivePage} />}

            {activePage === 'about' && <AboutView onNavigate={setActivePage} />}

            {activePage === 'contact' && <ContactView />}

            {activePage === 'account' && user && token && (
              <CustomerPortalView
                user={user}
                token={token}
                onUserUpdated={setUser}
                onLogout={handleLogout}
                onReviewSubmitted={fetchTestimonials}
              />
            )}

            {activePage === 'admin' && user?.role === 'admin' && token && (
              <AdminDashboardView
                user={user}
                token={token}
                onLogout={handleLogout}
                onCatalogChanged={fetchCatalog}
              />
            )}
          </>
        )}
      </main>

      {/* Clean Editorial Footer */}
      <footer className="bg-[#EFE6D8] border-t border-[#D6C7B2] mt-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-3">
            <p className="font-serif text-xl font-semibold text-[#2D2016]">
              Tag &amp; Letter Studio
            </p>
            <p className="text-sm text-[#5C4736] leading-relaxed max-w-sm">
              Spesialis cetak hand tag dan amplop custom untuk UMKM, online shop, brand fashion,
              usaha handmade, dan hampers.
            </p>
          </div>

          <div className="md:col-span-4 space-y-2 text-sm">
            <p className="font-semibold text-[#2D2016] mb-2">Navigasi</p>
            <div className="grid grid-cols-2 gap-2 text-[#5C4736]">
              <button
                type="button"
                onClick={() => setActivePage('home')}
                className="text-left hover:text-[#2D2016] cursor-pointer"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => setActivePage('products')}
                className="text-left hover:text-[#2D2016] cursor-pointer"
              >
                Produk
              </button>
              <button
                type="button"
                onClick={() => setActivePage('how-to-order')}
                className="text-left hover:text-[#2D2016] cursor-pointer"
              >
                Cara Pemesanan
              </button>
              <button
                type="button"
                onClick={() => setActivePage('about')}
                className="text-left hover:text-[#2D2016] cursor-pointer"
              >
                Tentang Kami
              </button>
              <button
                type="button"
                onClick={() => setActivePage('contact')}
                className="text-left hover:text-[#2D2016] cursor-pointer"
              >
                Kontak
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!user) setAuthModalOpen(true);
                  else setActivePage(user.role === 'admin' ? 'admin' : 'account');
                }}
                className="text-left hover:text-[#2D2016] cursor-pointer"
              >
                {user?.role === 'admin' ? 'Dashboard Admin' : 'Akun / Admin'}
              </button>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="font-semibold text-sm text-[#2D2016]">Bantuan Cepat</p>
            <a
              href={buildWhatsAppUrl('Halo Admin Tag & Letter Studio, saya ingin berkonsultasi mengenai pesanan custom.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#4A3525] text-[#FAF6F0] hover:bg-[#37261A] rounded-md transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Hubungi Admin via WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="border-t border-[#D6C7B2] py-4 px-4 sm:px-8 max-w-[1280px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#735D4C]">
          <span>© {new Date().getFullYear()} Tag &amp; Letter Studio. Seluruh hak cipta dilindungi.</span>
          <span>Percetakan Hand Tag &amp; Amplop Custom</span>
        </div>
      </footer>

      <ProductCustomizerModal
        product={selectedProduct}
        token={token}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        user={user}
        token={token}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
        onOrderCreated={handleOrderCreated}
        onOpenAuth={() => {
          setCartOpen(false);
          setAuthModalOpen(true);
        }}
      />

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
      />
    </div>
  );
}
