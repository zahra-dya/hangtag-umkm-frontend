import { CheckCircle2, Clock, CreditCard, Hammer, XCircle } from 'lucide-react';
import type { OrderStatus } from '../types.ts';

export function OrderStatusLabel({ status }: { status: OrderStatus }) {
  switch (status) {
    case 'Menunggu Konfirmasi':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A5A1E]">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>Menunggu Konfirmasi</span>
        </span>
      );
    case 'Menunggu Pembayaran':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E4E37]">
          <CreditCard className="w-3.5 h-3.5 shrink-0" />
          <span>Menunggu Pembayaran</span>
        </span>
      );
    case 'Diproses':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3C5A72]">
          <Hammer className="w-3.5 h-3.5 shrink-0" />
          <span>Diproses</span>
        </span>
      );
    case 'Selesai':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E6B47]">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>Selesai</span>
        </span>
      );
    case 'Dibatalkan':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E2A2B]">
          <XCircle className="w-3.5 h-3.5 shrink-0" />
          <span>Dibatalkan</span>
        </span>
      );
    default:
      return <span className="text-xs font-semibold text-[#5C4736]">{status}</span>;
  }
}
