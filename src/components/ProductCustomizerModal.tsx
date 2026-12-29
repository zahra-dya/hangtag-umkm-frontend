import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { Check, FileUp, MessageCircle, ShoppingBag, Trash2, X } from 'lucide-react';
import type {
  CartItem,
  OptionChoice,
  OrderItemSpecs,
  Product,
  UploadedFileMeta,
} from '../types.ts';
import { calculatePriceBreakdown, formatIDR } from '../lib/pricing.ts';
import { api, buildWhatsAppUrl } from '../lib/api.ts';
import { StudioImage } from './StudioImage.tsx';

interface ProductCustomizerModalProps {
  product: Product | null;
  token: string | null;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
}

function defaultLabel(list?: OptionChoice[]): string {
  return list && list.length > 0 ? list[0].label : '';
}

export function ProductCustomizerModal({
  product,
  token,
  onClose,
  onAddToCart,
}: ProductCustomizerModalProps) {
  const [shape, setShape] = useState('');
  const [paper, setPaper] = useState('');
  const [size, setSize] = useState('');
  const [finish, setFinish] = useState('');
  const [color, setColor] = useState('');
  const [designStyle, setDesignStyle] = useState('');
  const [quantity, setQuantity] = useState(100);
  const [notes, setNotes] = useState('');
  const [uploadedFile, setUploadedFile] = useState<UploadedFileMeta | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!product) return;
    setShape(defaultLabel(product.options.shapes));
    setPaper(defaultLabel(product.options.papers));
    setSize(defaultLabel(product.options.sizes));
    setFinish(defaultLabel(product.options.finishes));
    setColor(defaultLabel(product.options.colors));
    setDesignStyle(defaultLabel(product.options.designs));
    setQuantity(product.options.qtyPresets?.[0] || product.min_qty || 100);
    setNotes('');
    setUploadedFile(null);
    setUploadError('');
    setFormError('');
  }, [product]);

  const specs: OrderItemSpecs = useMemo(
    () => ({
      shape: product?.category === 'hangtag' ? shape : undefined,
      paper,
      size,
      finish: product?.category === 'hangtag' ? finish : undefined,
      color: product?.category === 'envelope' ? color : undefined,
      designStyle: product?.category === 'envelope' ? designStyle : undefined,
      notes: notes.trim() || undefined,
    }),
    [product, shape, paper, size, finish, color, designStyle, notes],
  );

  const pricing = useMemo(() => {
    if (!product) {
      return { rawUnitPrice: 0, discountPercent: 0, unitPrice: 0, subtotal: 0 };
    }
    return calculatePriceBreakdown(product, specs, quantity);
  }, [product, specs, quantity]);

  if (!product) return null;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError('');
    try {
      const meta = await api.uploadDesignFile(file, token);
      setUploadedFile(meta);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Gagal mengunggah file desain.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAdd = () => {
    const cleanQty = Math.floor(Number(quantity) || 0);
    if (cleanQty < product.min_qty) {
      setFormError(`Jumlah minimal pesanan untuk produk ini adalah ${product.min_qty} pcs.`);
      return;
    }
    setFormError('');

    const item: CartItem = {
      cartId: `${product.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      product,
      quantity: cleanQty,
      specs,
      designFile: uploadedFile,
      unitPrice: pricing.unitPrice,
      subtotal: pricing.subtotal,
    };

    onAddToCart(item);
    onClose();
  };

  const waMessage = [
    `Halo Admin Tag & Letter Studio, saya ingin menanyakan pesanan custom:`,
    `Produk: ${product.name}`,
    shape ? `Bentuk: ${shape}` : null,
    `Ukuran: ${size}`,
    `Bahan: ${paper}`,
    finish ? `Finishing: ${finish}` : null,
    color ? `Warna: ${color}` : null,
    designStyle ? `Model Desain: ${designStyle}` : null,
    `Jumlah: ${quantity} pcs`,
    `Estimasi Total: ${formatIDR(pricing.subtotal)}`,
  ]
    .filter(Boolean)
    .join('\n');

  const renderChoiceGroup = (
    label: string,
    choices: OptionChoice[] | undefined,
    selected: string,
    onSelect: (val: string) => void,
  ) => {
    if (!choices || choices.length === 0) return null;
    return (
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-[#4A3525]">{label}</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {choices.map((choice) => {
            const active = selected === choice.label;
            return (
              <button
                key={choice.label}
                type="button"
                onClick={() => onSelect(choice.label)}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 text-left text-xs rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#4A3525] text-[#FAF6F0] border-[#4A3525] font-semibold'
                    : 'bg-white text-[#2D2016] border-[#D6C7B2] hover:bg-[#F3ECE1]'
                }`}
              >
                <span className="truncate">{choice.label}</span>
                {choice.priceDelta !== 0 && (
                  <span
                    className={`font-mono text-[11px] tabular-nums shrink-0 ${
                      active ? 'text-[#E8DEC8]' : 'text-[#735D4C]'
                    }`}
                  >
                    {choice.priceDelta > 0 ? `+${formatIDR(choice.priceDelta)}` : formatIDR(choice.priceDelta)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2D2016]/60 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customizer-title"
    >
      <div className="bg-[#FAF6F0] border border-[#D6C7B2] rounded-2xl w-full max-w-5xl max-h-[94vh] overflow-y-auto shadow-2xl">
        {/* Top Bar */}
        <div className="sticky top-0 z-10 bg-[#FAF6F0]/95 backdrop-blur-sm border-b border-[#E5D9C5] px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#6E4E37]">
              {product.category === 'hangtag' ? 'Kustomisasi Hand Tag' : 'Kustomisasi Amplop'}
            </p>
            <h2 id="customizer-title" className="font-serif text-xl sm:text-2xl font-semibold text-[#2D2016]">
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela kustomisasi"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-[#D6C7B2] bg-white text-[#2D2016] hover:bg-[#F3ECE1] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Product Photo + Tiers + Ringkasan Pesanan */}
          <div className="lg:col-span-5 space-y-6">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#E5D9C5] bg-[#EFE6D8]">
              <StudioImage
                src={product.image_url}
                alt={product.name}
                fallbackTitle={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            <p className="text-sm text-[#5C4736] leading-relaxed">{product.description}</p>

            {/* Tiered Discount Info */}
            {product.options.qtyTiers && product.options.qtyTiers.length > 0 && (
              <div className="bg-white border border-[#E5D9C5] rounded-xl p-4">
                <h3 className="text-xs font-semibold text-[#2D2016] mb-2.5">
                  Harga Grosir Berdasarkan Jumlah
                </h3>
                <div className="space-y-1.5 text-xs">
                  {product.options.qtyTiers.map((tier) => (
                    <div
                      key={tier.minQty}
                      className="flex items-center justify-between text-[#5C4736] py-1 border-b border-[#F3ECE1] last:border-0"
                    >
                      <span className="tabular-nums">Mulai {tier.minQty} pcs</span>
                      <span className="font-mono font-semibold text-[#4A3525] tabular-nums">
                        Hemat {tier.discountPercent}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Live Order Summary */}
            <div className="bg-[#F3ECE1] border border-[#D6C7B2] rounded-xl p-5 space-y-3">
              <h3 className="font-serif text-lg font-semibold text-[#2D2016]">
                Ringkasan Spesifikasi
              </h3>
              <dl className="space-y-1.5 text-xs">
                {product.category === 'hangtag' && shape && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#735D4C]">Bentuk</dt>
                    <dd className="font-medium text-[#2D2016] text-right">{shape}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-3">
                  <dt className="text-[#735D4C]">Ukuran</dt>
                  <dd className="font-medium text-[#2D2016] text-right">{size}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#735D4C]">Bahan Kertas</dt>
                  <dd className="font-medium text-[#2D2016] text-right">{paper}</dd>
                </div>
                {product.category === 'hangtag' && finish && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#735D4C]">Finishing</dt>
                    <dd className="font-medium text-[#2D2016] text-right">{finish}</dd>
                  </div>
                )}
                {product.category === 'envelope' && color && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#735D4C]">Warna Kertas</dt>
                    <dd className="font-medium text-[#2D2016] text-right">{color}</dd>
                  </div>
                )}
                {product.category === 'envelope' && designStyle && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#735D4C]">Model Desain</dt>
                    <dd className="font-medium text-[#2D2016] text-right">{designStyle}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-3">
                  <dt className="text-[#735D4C]">Jumlah Pesanan</dt>
                  <dd className="font-mono font-semibold text-[#2D2016] tabular-nums">
                    {quantity} pcs
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#735D4C]">File Desain</dt>
                  <dd className="font-medium text-[#2D2016] text-right truncate max-w-[180px]">
                    {uploadedFile ? uploadedFile.originalName : 'Belum diunggah'}
                  </dd>
                </div>
              </dl>

              <div className="pt-3 border-t border-[#D6C7B2] space-y-1">
                <div className="flex justify-between text-xs text-[#5C4736]">
                  <span>Harga per pcs</span>
                  <span className="font-mono tabular-nums">
                    {formatIDR(pricing.unitPrice)}
                    {pricing.discountPercent > 0 && ` (-${pricing.discountPercent}%)`}
                  </span>
                </div>
                <div className="flex justify-between items-baseline pt-1">
                  <span className="text-sm font-semibold text-[#2D2016]">Estimasi Total</span>
                  <span className="font-mono text-xl font-bold text-[#4A3525] tabular-nums">
                    {formatIDR(pricing.subtotal)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Customization Controls */}
          <div className="lg:col-span-7 space-y-6">
            {product.category === 'hangtag' ? (
              <>
                {renderChoiceGroup('1. Pilih Bentuk Hand Tag', product.options.shapes, shape, setShape)}
                {renderChoiceGroup('2. Pilih Bahan Kertas', product.options.papers, paper, setPaper)}
                {renderChoiceGroup('3. Pilih Ukuran', product.options.sizes, size, setSize)}
                {renderChoiceGroup('4. Pilih Finishing', product.options.finishes, finish, setFinish)}
              </>
            ) : (
              <>
                {renderChoiceGroup('1. Pilih Ukuran Amplop', product.options.sizes, size, setSize)}
                {renderChoiceGroup('2. Pilih Bahan Kertas', product.options.papers, paper, setPaper)}
                {renderChoiceGroup('3. Pilih Warna Kertas', product.options.colors, color, setColor)}
                {renderChoiceGroup('4. Pilih Model Desain', product.options.designs, designStyle, setDesignStyle)}
              </>
            )}

            {/* Quantity */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="qty-input" className="text-xs font-semibold text-[#4A3525]">
                  5. Pilih Jumlah Pesanan (Min. {product.min_qty} pcs)
                </label>
                {pricing.discountPercent > 0 && (
                  <span className="text-xs font-medium text-[#4A3525] tabular-nums">
                    Diskon volume {pricing.discountPercent}% aktif
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {product.options.qtyPresets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setQuantity(preset)}
                    className={`px-3.5 py-2 text-xs font-mono rounded-md border tabular-nums cursor-pointer transition-colors ${
                      quantity === preset
                        ? 'bg-[#4A3525] text-[#FAF6F0] border-[#4A3525] font-semibold'
                        : 'bg-white text-[#2D2016] border-[#D6C7B2] hover:bg-[#F3ECE1]'
                    }`}
                  >
                    {preset} pcs
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 pt-1">
                <input
                  id="qty-input"
                  type="number"
                  min={product.min_qty}
                  step={10}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-36 px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#D6C7B2] rounded-lg text-[#2D2016] focus:outline-none focus:border-[#4A3525]"
                />
                <span className="text-xs text-[#735D4C]">
                  Atau masukkan jumlah custom minimal {product.min_qty} pcs.
                </span>
              </div>
            </div>

            {/* File Upload */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#4A3525]">
                6. Upload Desain atau Logo Pelanggan (Opsional saat memilih, dapat disusulkan)
              </label>

              {!uploadedFile ? (
                <label className="flex flex-col items-center justify-center border border-dashed border-[#B7A188] bg-white hover:bg-[#F3ECE1]/50 rounded-xl p-5 text-center cursor-pointer transition-colors">
                  <FileUp className="w-6 h-6 text-[#6E4E37] mb-2" />
                  <span className="text-sm font-medium text-[#2D2016]">
                    {uploading ? 'Mengunggah file ke server...' : 'Klik untuk pilih file desain / logo'}
                  </span>
                  <span className="text-xs text-[#735D4C] mt-1">
                    Format PNG, JPG, PDF, SVG, AI, EPS, atau ZIP (maks. 15 MB)
                  </span>
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,.webp,.pdf,.svg,.ai,.eps,.zip"
                    onChange={handleFileChange}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="flex items-center justify-between gap-3 bg-white border border-[#D6C7B2] rounded-xl px-4 py-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Check className="w-4 h-4 text-[#4A3525] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#2D2016] truncate">
                        {uploadedFile.originalName}
                      </p>
                      <p className="text-xs text-[#735D4C] tabular-nums">
                        {(uploadedFile.sizeBytes / 1024).toFixed(1)} KB · Tersimpan aman di server
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setUploadedFile(null)}
                    aria-label="Hapus file desain"
                    className="p-1.5 text-[#735D4C] hover:text-[#2D2016] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}

              {uploadError && <p className="text-xs text-[#9E2A2B]">{uploadError}</p>}
            </div>

            {/* Additional Notes */}
            <div className="space-y-2">
              <label htmlFor="custom-notes" className="block text-xs font-semibold text-[#4A3525]">
                7. Catatan Tambahan untuk Tim Desain / Produksi
              </label>
              <textarea
                id="custom-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Mohon lubang tali di pojok kiri atas, warna tulisan cokelat tua, atau sertakan instruksi ukuran khusus."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D6C7B2] rounded-lg text-[#2D2016] placeholder:text-[#9A8472] focus:outline-none focus:border-[#4A3525]"
              />
            </div>

            {formError && (
              <p className="text-sm text-[#9E2A2B] bg-[#FDF2F2] border border-[#E5B8B8] rounded-lg px-4 py-2.5">
                {formError}
              </p>
            )}

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={handleAdd}
                disabled={uploading}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold bg-[#4A3525] text-[#FAF6F0] hover:bg-[#37261A] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Tambahkan ke Keranjang · {formatIDR(pricing.subtotal)}</span>
              </button>

              <a
                href={buildWhatsAppUrl(waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium bg-white border border-[#D6C7B2] text-[#2D2016] hover:bg-[#F3ECE1] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4 text-[#4A3525]" />
                <span>Tanya Admin WA</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
