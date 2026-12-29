import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import type { Product, ProductCategory } from '../types.ts';
import { formatIDR } from '../lib/pricing.ts';
import { StudioImage } from './StudioImage.tsx';

interface CatalogViewProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  initialCategory?: 'all' | ProductCategory;
}

export function CatalogView({
  products,
  onSelectProduct,
  initialCategory = 'all',
}: CatalogViewProps) {
  const [category, setCategory] = useState<'all' | ProductCategory>(initialCategory);
  const [search, setSearch] = useState('');

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, category, search]);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 space-y-8">
      {/* Header */}
      <div className="border-b border-[#E5D9C5] pb-8 flex flex-col items-center text-center gap-6">
        <div className="max-w-2xl mx-auto">
          <p className="text-xs font-medium text-[#6E4E37] mb-2">Katalog Percetakan Custom</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2D2016]">
            Hangtag &amp; Amplop Custome
          </h1>
          <p className="text-sm sm:text-base text-[#5C4736] mt-2 leading-relaxed">
            Klik produk di bawah untuk mengatur bentuk, ukuran, bahan kertas, finishing, unggah
            file desain atau logo, dan lihat estimasi harga secara langsung.
          </p>
        </div>

        {/* Category Segmented Tabs + Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
          <div
            role="tablist"
            aria-label="Filter Kategori Produk"
            className="inline-flex items-center justify-center p-1 bg-[#EFE6D8] rounded-lg border border-[#E5D9C5]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={category === 'all'}
              onClick={() => setCategory('all')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                category === 'all'
                  ? 'bg-white text-[#2D2016] shadow-xs font-semibold'
                  : 'text-[#5C4736] hover:text-[#2D2016]'
              }`}
            >
              Semua Produk
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={category === 'hangtag'}
              onClick={() => setCategory('hangtag')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                category === 'hangtag'
                  ? 'bg-white text-[#2D2016] shadow-xs font-semibold'
                  : 'text-[#5C4736] hover:text-[#2D2016]'
              }`}
            >
              Hangtag Custom
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={category === 'envelope'}
              onClick={() => setCategory('envelope')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                category === 'envelope'
                  ? 'bg-white text-[#2D2016] shadow-xs font-semibold'
                  : 'text-[#5C4736] hover:text-[#2D2016]'
              }`}
            >
              Amplop Custom
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#735D4C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk..."
              aria-label="Cari produk"
              className="w-full sm:w-52 pl-9 pr-3 py-2 text-sm bg-white border border-[#D6C7B2] rounded-lg text-[#2D2016] placeholder:text-[#9A8472] focus:outline-none focus:border-[#4A3525]"
            />
          </div>
        </div>
      </div>

      {/* Category Spec Overview Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#F3ECE1] border border-[#E5D9C5] rounded-xl p-6 text-center">
          <p className="text-xs font-semibold text-[#6E4E37] mb-1">Kategori A</p>
          <h2 className="font-serif text-xl font-semibold text-[#2D2016] mb-2">
            Hangtag Custom
          </h2>
          <p className="text-sm text-[#5C4736] leading-relaxed">
            Pilihan bentuk Persegi, Persegi Panjang, Lingkaran, hingga Custom Die-Cut. Tersedia
            kertas Art Carton, Ivory, Kraft, Linen, dan Cotton dengan opsi laminasi, hot foil,
            emboss, serta eyelet.
          </p>
        </div>

        <div className="bg-[#F3ECE1] border border-[#E5D9C5] rounded-xl p-6 text-center">
          <p className="text-xs font-semibold text-[#6E4E37] mb-1">Kategori B</p>
          <h2 className="font-serif text-xl font-semibold text-[#2D2016] mb-2">
            Amplop Custom
          </h2>
          <p className="text-sm text-[#5C4736] leading-relaxed">
            Ukuran DL, C6/A6, Square, hingga C5 berbahan HVS, Concorde, Jasmine, Kraft, atau Cotton
            Fine. Bebas pilih warna kertas cream, beige, cokelat, putih, serta cetak logo atau
            desain penuh.
          </p>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-[#E5D9C5] rounded-xl p-12 text-center">
          <p className="font-serif text-xl font-semibold text-[#2D2016] mb-2">
            Produk Tidak Ditemukan
          </p>
          <p className="text-sm text-[#5C4736] mb-5">
            Tidak ada produk yang cocok dengan kata kunci atau kategori yang dipilih.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setSearch('');
            }}
            className="px-4 py-2 text-sm font-medium bg-[#4A3525] text-[#FAF6F0] rounded-md cursor-pointer"
          >
            Tampilkan Semua Produk
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredProducts.map((product) => {
            const specsPreview =
              product.category === 'hangtag'
                ? `${product.options.shapes?.length || 0} bentuk · ${product.options.papers.length} bahan · ${product.options.finishes?.length || 0} finishing`
                : `${product.options.sizes.length} ukuran · ${product.options.papers.length} bahan · ${product.options.colors?.length || 0} warna`;

            return (
              <article
                key={product.id}
                className="bg-white border border-[#E5D9C5] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div
                  onClick={() => onSelectProduct(product)}
                  className="aspect-[4/3] bg-[#F3ECE1] overflow-hidden cursor-pointer"
                >
                  <StudioImage
                    src={product.image_url}
                    alt={product.name}
                    fallbackTitle={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-[#735D4C] mb-2">
                    <span>
                      {product.category === 'hangtag' ? 'Hand Tag Custom' : 'Amplop Custom'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">Min. {product.min_qty} pcs</span>
                  </div>

                  <h3 className="font-serif text-xl font-semibold text-[#2D2016] leading-snug mb-2">
                    {product.name}
                  </h3>

                  <p className="text-sm text-[#5C4736] leading-relaxed mb-4 flex-1">
                    {product.description}
                  </p>

                  <p className="text-xs text-[#735D4C] mb-4">{specsPreview}</p>

                  <div className="pt-4 border-t border-[#EFE6D8] flex items-center justify-between gap-4">
                    <div>
                      <span className="text-xs text-[#735D4C] block">Harga dasar</span>
                      <span className="font-mono text-base font-semibold text-[#2D2016] tabular-nums">
                        {formatIDR(product.base_price)}
                        <span className="text-xs font-sans font-normal text-[#735D4C]">/pcs</span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#4A3525] text-[#FAF6F0] hover:bg-[#37261A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Kustomisasi &amp; Pesan</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
