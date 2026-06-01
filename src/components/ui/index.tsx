import clsx from 'clsx';
import { Loader2 } from 'lucide-react';

// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spinner({ className }: { className?: string }) {
  return (
    <Loader2 className={clsx('animate-spin text-brand-600', className ?? 'w-6 h-6')} />
  );
}

// ── Loading Full ──────────────────────────────────────────────────────────────
export function LoadingFull() {
  return (
    <div className="flex-1 flex items-center justify-center py-24">
      <Spinner className="w-8 h-8" />
    </div>
  );
}

// ── Empty State ───────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, desc }: { icon: React.ReactNode; title: string; desc?: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <div className="text-gray-300">{icon}</div>
      <h3 className="font-display text-lg text-gray-700">{title}</h3>
      {desc && <p className="text-sm text-gray-400 max-w-xs">{desc}</p>}
    </div>
  );
}

// ── Toast / Alert ─────────────────────────────────────────────────────────────
export function Alert({ type, message }: { type: 'error' | 'success'; message: string }) {
  return (
    <div
      className={clsx(
        'rounded-xl px-4 py-3 text-sm font-medium animate-slide-up',
        type === 'error' ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-green-50 text-green-700 border border-green-100'
      )}
    >
      {message}
    </div>
  );
}

// ── Status Badge ──────────────────────────────────────────────────────────────
const orderStatusColors: Record<string, string> = {
  PENDING: 'bg-yellow-50 text-yellow-700',
  PROCESSING: 'bg-blue-50 text-blue-700',
  DONE: 'bg-green-50 text-green-700',
  CANCELLED: 'bg-red-50 text-red-600',
};
const paymentStatusColors: Record<string, string> = {
  UNPAID: 'bg-orange-50 text-orange-600',
  PAID: 'bg-green-50 text-green-700',
};
const orderStatusLabel: Record<string, string> = {
  PENDING: 'Menunggu',
  PROCESSING: 'Diproses',
  DONE: 'Selesai',
  CANCELLED: 'Dibatalkan',
};

export function OrderStatusBadge({ status }: { status: string }) {
  return (
    <span className={clsx('badge', orderStatusColors[status] ?? 'bg-gray-100 text-gray-600')}>
      {orderStatusLabel[status] ?? status}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: string }) {
  return (
    <span className={clsx('badge', paymentStatusColors[status] ?? 'bg-gray-100 text-gray-600')}>
      {status === 'PAID' ? 'Lunas' : 'Belum Bayar'}
    </span>
  );
}

// ── Format ────────────────────────────────────────────────────────────────────
export function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
}

export function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleString('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

// ── Modal ─────────────────────────────────────────────────────────────────────
export function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
      <div className="card w-full max-w-md p-6 animate-slide-up">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display text-xl text-gray-900">{title}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors text-xl font-light"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
