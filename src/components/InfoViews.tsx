import { useState, type FormEvent } from 'react';
import { ArrowRight, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { buildWhatsAppUrl, WHATSAPP_ADMIN_NUMBER } from '../lib/api.ts';
import { StudioImage } from './StudioImage.tsx';
import type { ActivePage } from './Navbar.tsx';

const ORDER_STEPS = [
  {
    number: '01.',
    title: 'Pilih produk hand tag atau amplop.',
    description:
      'Jelajahi katalog Hand Tag Custom (persegi, persegi panjang, lingkaran, atau custom die-cut) maupun Amplop Custom sesuai kebutuhan kemasan merek Anda.',
  },
  {
    number: '02.',
    title: 'Tentukan ukuran, bahan, dan jumlah.',
    description:
      'Sesuaikan dimensi, jenis kertas (Art Carton, Kraft, Linen, Cotton, Concorde, Jasmine), finishing atau warna kertas, lalu tentukan kuantitas dengan diskon grosir otomatis.',
  },
  {
    number: '03.',
    title: 'Upload desain atau logo.',
    description:
      'Unggah file desain siap cetak atau logo merek Anda (PNG, JPG, PDF, SVG, AI, EPS, atau ZIP) langsung pada halaman konfigurasi produk.',
  },
  {
    number: '04.',
    title: 'Periksa ringkasan pesanan.',
    description:
      'Cek kembali seluruh spesifikasi, catatan tambahan, file yang terlampir, serta kalkulasi harga per pcs dan estimasi total sebelum memasukkan ke keranjang.',
  },
  {
    number: '05.',
    title: 'Lakukan checkout.',
    description:
      'Lengkapi nama penerima, nomor WhatsApp aktif, alamat pengiriman lengkap, dan catatan pesanan pada halaman keranjang untuk mencatat pesanan Anda.',
  },
  {
    number: '06.',
    title: 'Tunggu konfirmasi dari admin dan proses produksi.',
    description:
      'Tim kami akan memverifikasi file desain dan mengonfirmasi jadwal produksi melalui WhatsApp serta memperbarui status pesanan secara berkala di akun Anda.',
  },
];

export function HowToOrderView({ onNavigate }: { onNavigate: (page: ActivePage) => void }) {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 space-y-12">
      <div className="max-w-2xl mx-auto text-center border-b border-[#E5D9C5] pb-8">
        <p className="text-xs font-medium text-[#6E4E37] mb-2">Panduan Pemesanan</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2D2016] text-balance">
          Enam Langkah Mudah Memesan Cetak Custom
        </h1>
        <p className="text-sm sm:text-base text-[#5C4736] mt-3 leading-relaxed">
          Alur pemesanan Tag &amp; Letter Studio dirancang ringkas agar pemilik bisnis dapat
          mengatur spesifikasi cetak, mengirim file desain, dan memantau progres produksi tanpa
          proses yang berbelit.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ORDER_STEPS.map((step) => (
          <div
            key={step.number}
            className="bg-white border border-[#E5D9C5] rounded-xl p-7 flex flex-col"
          >
            <span className="font-mono text-base font-semibold text-[#6E4E37] mb-3">
              {step.number}
            </span>
            <h2 className="font-serif text-xl font-semibold text-[#2D2016] mb-3 leading-snug">
              {step.title}
            </h2>
            <p className="text-sm text-[#5C4736] leading-relaxed">{step.description}</p>
          </div>
        ))}
      </div>

      <div className="bg-[#F3ECE1] border border-[#E5D9C5] rounded-xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h3 className="font-serif text-2xl font-semibold text-[#2D2016] mb-1">
            Siap Membuat Kemasan Merek Anda Lebih Berkesan?
          </h3>
          <p className="text-sm text-[#5C4736]">
            Mulai pilih produk sekarang atau konsultasikan kebutuhan bahan dengan admin kami.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#4A3525] text-[#FAF6F0] hover:bg-[#37261A] rounded-md cursor-pointer"
          >
            <span>Lihat Katalog Produk</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href={buildWhatsAppUrl('Halo Admin Tag & Letter Studio, saya butuh bantuan cara pemesanan.')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-white border border-[#D6C7B2] text-[#2D2016] hover:bg-[#FAF6F0] rounded-md"
          >
            <MessageCircle className="w-4 h-4 text-[#4A3525]" />
            <span>Hubungi Admin</span>
          </a>
        </div>
      </div>
    </div>
  );
}

export function AboutView({ onNavigate }: { onNavigate: (page: ActivePage) => void }) {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-xs font-medium text-[#6E4E37] mb-2">Tentang Kami</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2D2016] text-balance mb-5">
            Mitra Percetakan Kemasan untuk UMKM &amp; Brand Lokal
          </h1>
          <div className="space-y-4 text-sm sm:text-base text-[#5C4736] leading-relaxed">
            <p>
              <strong className="text-[#2D2016]">Tag &amp; Letter Studio</strong> hadir untuk
              menjawab kebutuhan pelaku UMKM, pemilik toko online, label fashion independen,
              pengrajin produk handmade, hingga bisnis hampers yang membutuhkan cetakan hang tag
              dan amplop custom berkarakter.
            </p>
            <p>
              Kami percaya detail kecil seperti tekstur kertas hang tag atau kerapian amplop kartu
              ucapan mampu meningkatkan kepercayaan pelanggan saat pertama kali membuka paket produk
              Anda.
            </p>
            <p>
              Dengan minimum pemesanan yang ramah bagi bisnis berkembang dan sistem kustomisasi
              online yang transparan, setiap pemilik brand kini dapat memesan cetakan bermutu
              butik tanpa kerumitan.
            </p>
          </div>
          <div className="pt-6">
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#4A3525] text-[#FAF6F0] hover:bg-[#37261A] rounded-md cursor-pointer"
            >
              <span>Jelajahi Koleksi Studio</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full min-h-[320px] rounded-xl overflow-hidden border border-[#E5D9C5] bg-[#EFE6D8]">
            <StudioImage
              src="/src/assets/images/product_hangtag_custom_1796367632628.jpg"
              alt="Detail produk cetak Tag & Letter Studio"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-[#E5D9C5] pt-12">
        <div className="bg-white border border-[#E5D9C5] rounded-xl p-6">
          <h2 className="font-serif text-xl font-semibold text-[#2D2016] mb-2">
            Brand Fashion &amp; Apparel
          </h2>
          <p className="text-sm text-[#5C4736] leading-relaxed">
            Hang tag tebal dengan potongan presisi, lubang tali rapi, serta pilihan foil atau
            emboss untuk identitas pakaian dan aksesori.
          </p>
        </div>
        <div className="bg-white border border-[#E5D9C5] rounded-xl p-6">
          <h2 className="font-serif text-xl font-semibold text-[#2D2016] mb-2">
            Usaha Hampers &amp; Kado
          </h2>
          <p className="text-sm text-[#5C4736] leading-relaxed">
            Amplop square, kartu ucapan, dan hang tag custom die-cut yang memperkuat kesan hangat
            dan personal pada setiap bingkisan.
          </p>
        </div>
        <div className="bg-white border border-[#E5D9C5] rounded-xl p-6">
          <h2 className="font-serif text-xl font-semibold text-[#2D2016] mb-2">
            UMKM &amp; Produk Handmade
          </h2>
          <p className="text-sm text-[#5C4736] leading-relaxed">
            Minimum order mulai dari 50–100 pcs dengan harga bertingkat yang efisien bagi brand
            yang baru merintis maupun skala grosir.
          </p>
        </div>
      </div>
    </div>
  );
}

export function ContactView() {
  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const [topic, setTopic] = useState('Konsultasi Bahan & Ukuran');
  const [message, setMessage] = useState('');
  const [readyLink, setReadyLink] = useState('');

  const compiledText = [
    `Halo Admin Tag & Letter Studio,`,
    `Nama: ${name || '-'}`,
    business ? `Brand/Usaha: ${business}` : null,
    `Topik: ${topic}`,
    `Pesan: ${message || '-'}`,
  ]
    .filter(Boolean)
    .join('\n');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setReadyLink(buildWhatsAppUrl(compiledText));
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#6E4E37] mb-2">Hubungi Studio</p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2D2016]">
              Konsultasi &amp; Layanan Pelanggan
            </h1>
            <p className="text-sm sm:text-base text-[#5C4736] mt-3 leading-relaxed">
              Butuh saran pemilihan ketebalan kertas, format file cetak, atau estimasi produksi
              untuk jumlah besar? Tim kami siap membantu Anda.
            </p>
          </div>

          <div className="bg-white border border-[#E5D9C5] rounded-xl p-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#4A3525] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-[#2D2016]">WhatsApp Admin</p>
                <p className="font-mono text-[#5C4736] tabular-nums">+{WHATSAPP_ADMIN_NUMBER}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#4A3525] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-[#2D2016]">Email Studio</p>
                <p className="text-[#5C4736]">halo@tagletterstudio.id</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#4A3525] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-[#2D2016]">Jam Operasional</p>
                <p className="text-[#5C4736]">Senin – Sabtu, 09.00 – 17.30 WIB</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#4A3525] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-[#2D2016]">Workshop Produksi</p>
                <p className="text-[#5C4736]">Jakarta Selatan · Pengiriman ke seluruh Indonesia</p>
              </div>
            </div>
          </div>

          <a
            href={buildWhatsAppUrl('Halo Admin Tag & Letter Studio, saya ingin berkonsultasi mengenai pesanan custom.')}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#4A3525] text-[#FAF6F0] hover:bg-[#37261A] rounded-lg transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat Langsung via WhatsApp</span>
          </a>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#E5D9C5] rounded-xl p-6 sm:p-8 space-y-5"
          >
            <h2 className="font-serif text-2xl font-semibold text-[#2D2016]">
              Kirim Pesan ke Admin
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold text-[#4A3525] mb-1.5">
                  Nama Lengkap
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama Anda"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
                />
              </div>
              <div>
                <label htmlFor="contact-brand" className="block text-xs font-semibold text-[#4A3525] mb-1.5">
                  Nama Brand / Usaha (Opsional)
                </label>
                <input
                  id="contact-brand"
                  type="text"
                  value={business}
                  onChange={(e) => setBusiness(e.target.value)}
                  placeholder="Contoh: Senja Atelier"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-topic" className="block text-xs font-semibold text-[#4A3525] mb-1.5">
                Keperluan
              </label>
              <select
                id="contact-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
              >
                <option value="Konsultasi Bahan & Ukuran">Konsultasi Bahan &amp; Ukuran</option>
                <option value="Pemesanan Jumlah Besar (>2.500 pcs)">
                  Pemesanan Jumlah Besar (&gt;2.500 pcs)
                </option>
                <option value="Bantuan File Desain">Bantuan File Desain</option>
                <option value="Status Pesanan">Status Pesanan</option>
              </select>
            </div>

            <div>
              <label htmlFor="contact-msg" className="block text-xs font-semibold text-[#4A3525] mb-1.5">
                Detail Pertanyaan
              </label>
              <textarea
                id="contact-msg"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ceritakan produk, perkiraan jumlah, dan detail kemasan yang ingin Anda buat..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#D6C7B2] rounded-lg focus:outline-none focus:border-[#4A3525]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#4A3525] text-[#FAF6F0] hover:bg-[#37261A] rounded-lg cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Siapkan Pesan WhatsApp</span>
              </button>

              {readyLink && (
                <a
                  href={readyLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#F3ECE1] border border-[#4A3525] text-[#2D2016] hover:bg-[#E8DEC8] rounded-lg"
                >
                  <span>Buka WhatsApp Sekarang →</span>
                </a>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
