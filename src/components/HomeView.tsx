import { HomeBanner } from './HomeBanner.tsx';
import { ArrowRight, MessageCircle, Star } from 'lucide-react';
import type { Product, Testimonial } from '../types.ts';
import { formatIDR } from '../lib/pricing.ts';
import { buildWhatsAppUrl } from '../lib/api.ts';
import { StudioImage } from './StudioImage.tsx';
import type { ActivePage } from './Navbar.tsx';

interface HomeViewProps {
  products: Product[];
  testimonials: Testimonial[];
  onNavigate: (page: ActivePage) => void;
  onSelectProduct: (product: Product) => void;
}

const SERVICE_ADVANTAGES = [
  {
    index: '01.',
    title: 'Desain Sesuai Identitas Merek',
    description:
      'Unggah logo, palet warna, atau file siap cetak Anda. Kami memastikan setiap detail tipografi dan tata letak selaras dengan karakter bisnis Anda.',
  },
  {
    index: '02.',
    title: 'Pilihan Kertas & Finishing Terkurasi',
    description:
      'Tersedia kertas Kraft natural, Ivory tebal, Linen bertekstur, hingga Cotton 400gsm dengan opsi laminasi doff, glossy, foil emas, dan emboss.',
  },
  {
    index: '03.',
    title: 'Pemesanan Praktis & Transparan',
    description:
      'Atur bentuk, ukuran, bahan, dan jumlah pesanan langsung secara online dengan estimasi harga otomatis tanpa menunggu penawaran manual.',
  },
];

export function HomeView({
  products,
  testimonials,
  onNavigate,
  onSelectProduct,
}: HomeViewProps) {
  const featuredProducts = products.filter((p) => p.is_featured).slice(0, 4);
  const displayProducts = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 4);

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Hero Section (Centered Showcase) */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-10 sm:pt-14">
        <div className="max-w-3xl mx-auto text-center flex flex-col items-center">
          <p className="text-xs sm:text-sm font-medium text-[#6E4E37] tracking-wide mb-4">
            Tag &amp; Letter Studio · Jakarta &amp; Seluruh Indonesia
          </p>
          <h1 className="font-serif text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.12] font-semibold text-[#2D2016] text-balance mb-5">
            Hangtag &amp; Amplop Custome
          </h1>
          <p className="text-base sm:text-lg text-[#5C4736] leading-relaxed max-w-2xl mb-8">
            Buat branding bisnismu lebih berkesan! Kami membantu pelaku UMKM, online shop, brand
            fashion, bisnis handmade, dan usaha hampers mencetak hangtag serta amplop custom
            berdesain elegan sesuai identitas merek Anda.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#4A3525] text-[#FAF6F0] hover:bg-[#37261A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Pesan Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-white text-[#2D2016] border border-[#D6C7B2] hover:bg-[#F3ECE1] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Lihat Produk</span>
            </button>
          </div>

          <div className="mt-10 pt-6 border-t border-[#E5D9C5] grid grid-cols-3 gap-6 sm:gap-12 w-full max-w-xl">
            <div className="text-center">
              <p className="font-serif text-xl sm:text-2xl font-semibold text-[#2D2016] tabular-nums">
                50 pcs
              </p>
              <p className="text-xs text-[#735D4C] mt-0.5">Minimum Amplop</p>
            </div>
            <div className="text-center">
              <p className="font-serif text-xl sm:text-2xl font-semibold text-[#2D2016] tabular-nums">
                100 pcs
              </p>
              <p className="text-xs text-[#735D4C] mt-0.5">Minimum Hangtag</p>
            </div>
            <div className="text-center">
              <p className="font-serif text-xl sm:text-2xl font-semibold text-[#2D2016] tabular-nums">
                3–5 Hari
              </p>
              <p className="text-xs text-[#735D4C] mt-0.5">Estimasi Produksi</p>
            </div>
          </div>
        </div>

        <div className="mt-10 max-w-5xl mx-auto">
          <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#E5D9C5] bg-[#EFE6D8]">
            <HomeBanner />
          </div>
        </div>
      </section>

      {/* 2. Produk Unggulan */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="text-center max-w-2xl mx-auto pb-8 border-b border-[#E5D9C5] space-y-3">
          <p className="text-xs font-medium text-[#6E4E37]">Katalog Unggulan</p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2D2016]">
            Hangtag &amp; Amplop Custome Pilihan
          </h2>
          <div>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4A3525] hover:text-[#2D2016] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Jelajahi Semua Produk</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-8">
          {displayProducts.map((product) => (
            <article
              key={product.id}
              onClick={() => onSelectProduct(product)}
              className="group bg-white border border-[#E5D9C5] rounded-xl overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="aspect-[4/3] bg-[#F3ECE1] overflow-hidden">
                <StudioImage
                  src={product.image_url}
                  alt={product.name}
                  fallbackTitle={product.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col text-center">
                <div className="flex items-center justify-center gap-2 text-xs text-[#735D4C] mb-1.5">
                  <span>{product.category === 'hangtag' ? 'Hangtag Custom' : 'Amplop Custom'}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Min. {product.min_qty} pcs</span>
                </div>
                <h3 className="font-semibold text-base text-[#2D2016] leading-snug mb-2">
                  {product.name}
                </h3>
                <p className="text-sm text-[#5C4736] line-clamp-2 mb-4 flex-1">
                  {product.description}
                </p>
                <div className="pt-3 border-t border-[#EFE6D8] flex items-center justify-between gap-2 text-left">
                  <div>
                    <span className="text-xs text-[#735D4C] block">Mulai dari</span>
                    <span className="font-mono text-sm font-semibold text-[#2D2016] tabular-nums">
                      {formatIDR(product.base_price)}/pcs
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-[#4A3525] group-hover:underline whitespace-nowrap">
                    Atur Desain →
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. Keunggulan Layanan */}
      <section className="bg-[#F3ECE1] border-y border-[#E5D9C5] py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="max-w-2xl mx-auto text-center mb-10">
            <p className="text-xs font-medium text-[#6E4E37] mb-2">Mengapa Tag &amp; Letter Studio</p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2D2016] text-balance">
              Dirancang Khusus untuk Standar Kemasan Brand Modern
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {SERVICE_ADVANTAGES.map((adv) => (
              <div
                key={adv.index}
                className="bg-white border border-[#E5D9C5] rounded-xl p-7 flex flex-col items-center text-center"
              >
                <span className="font-mono text-sm font-semibold text-[#6E4E37] mb-3">
                  {adv.index}
                </span>
                <h3 className="font-serif text-xl font-semibold text-[#2D2016] mb-3">
                  {adv.title}
                </h3>
                <p className="text-sm text-[#5C4736] leading-relaxed">{adv.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Testimoni Pelanggan (Hanya Data Asli dari Database) */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8 space-y-3">
          <p className="text-xs font-medium text-[#6E4E37]">Ulasan Terverifikasi</p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2D2016]">
            Cerita Pelanggan &amp; Mitra Brand
          </h2>
          <div className="pt-1">
            <a
              href={buildWhatsAppUrl(
                'Halo Admin Tag & Letter Studio, saya ingin berkonsultasi mengenai pemesanan hangtag / amplop custom.',
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-white border border-[#D6C7B2] text-[#2D2016] hover:bg-[#F3ECE1] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4 text-[#4A3525]" />
              <span>Konsultasi via WhatsApp</span>
            </a>
          </div>
        </div>

        {testimonials.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="bg-white border border-[#E5D9C5] rounded-xl p-6 flex flex-col justify-between text-center items-center"
              >
                <div className="flex flex-col items-center">
                  <div className="flex items-center justify-center gap-1 text-[#6E4E37] mb-3">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-4 h-4 ${
                          idx < t.rating ? 'fill-[#6E4E37] text-[#6E4E37]' : 'text-[#D6C7B2]'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-[#2D2016] leading-relaxed mb-5">“{t.comment}”</p>
                </div>
                <div className="w-full pt-4 border-t border-[#EFE6D8] text-xs">
                  <p className="font-semibold text-[#2D2016]">{t.customer_name}</p>
                  <p className="text-[#735D4C] mt-0.5">
                    {t.business_name ? `${t.business_name} · ` : ''}
                    {t.product_summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#E5D9C5] rounded-xl p-8 text-center flex flex-col items-center gap-5 max-w-3xl mx-auto">
            <div className="max-w-2xl">
              <h3 className="font-semibold text-base text-[#2D2016] mb-1.5">
                Belum Ada Ulasan Pelanggan yang Dipublikasikan
              </h3>
              <p className="text-sm text-[#5C4736] leading-relaxed">
                Kami hanya menampilkan ulasan asli dari pelanggan yang telah menyelesaikan pesanan
                melalui akun mereka. Setelah pesanan Anda berstatus Selesai, Anda dapat membagikan
                pengalaman cetak Anda langsung dari halaman Akun Saya.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="px-5 py-2.5 text-sm font-semibold bg-[#4A3525] text-[#FAF6F0] hover:bg-[#37261A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Mulai Pesanan Pertama
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
