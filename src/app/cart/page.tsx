'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { ordersApi, paymentsApi } from '@/lib/api';
import { formatRupiah, EmptyState, Alert, Spinner } from '@/components/ui';
import { ShoppingCart, Plus, Minus, Trash2, ArrowRight, CreditCard } from 'lucide-react';

export default function CartPage() {
  const { items, updateQty, removeItem, clearCart, totalPrice } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [payMethod, setPayMethod] = useState<'CASH' | 'TRANSFER'>('CASH');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCheckout = async () => {
    if (!user) { router.push('/login'); return; }
    if (items.length === 0) return;

    setLoading(true);
    setError('');
    try {
      // 1. Create order
      const orderRes = await ordersApi.create({
        items: items.map((i) => ({ menuId: i.menu.id, quantity: i.quantity })),
      });
      const orderId = orderRes.data.id;

      // 2. Create payment
      await paymentsApi.create(orderId, payMethod);

      clearCart();
      router.push('/orders');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Checkout gagal. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg)]">
      <Navbar />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8 page-enter">
        <h1 className="font-display text-4xl font-bold text-gray-900 mb-8">Keranjang</h1>

        {items.length === 0 ? (
          <div className="card p-8">
            <EmptyState
              icon={<ShoppingCart className="w-16 h-16" />}
              title="Keranjang kosong"
              desc="Tambahkan menu favorit kamu terlebih dahulu"
            />
            <div className="flex justify-center mt-4">
              <button onClick={() => router.push('/menu')} className="btn-primary flex items-center gap-2">
                Lihat Menu
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Items */}
            <div className="card divide-y divide-gray-50">
              {items.map((item) => (
                <div key={item.menu.id} className="flex items-center gap-4 p-4">
                  <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center flex-shrink-0 text-2xl">
                    🍽️
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-gray-900 truncate">{item.menu.name}</p>
                    <p className="text-xs text-brand-600 font-medium">{formatRupiah(item.menu.price)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQty(item.menu.id, item.quantity - 1)}
                      className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                    >
                      <Minus className="w-3.5 h-3.5 text-gray-700" />
                    </button>
                    <span className="w-6 text-center text-sm font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQty(item.menu.id, item.quantity + 1)}
                      className="w-7 h-7 rounded-lg bg-brand-600 hover:bg-brand-700 flex items-center justify-center"
                    >
                      <Plus className="w-3.5 h-3.5 text-white" />
                    </button>
                  </div>
                  <p className="text-sm font-bold text-gray-900 w-20 text-right">
                    {formatRupiah(item.menu.price * item.quantity)}
                  </p>
                  <button
                    onClick={() => removeItem(item.menu.id)}
                    className="text-gray-300 hover:text-red-400 transition-colors ml-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Payment method */}
            <div className="card p-5">
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-brand-600" />
                Metode Pembayaran
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {(['CASH', 'TRANSFER'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setPayMethod(m)}
                    className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                      payMethod === m
                        ? 'border-brand-500 bg-brand-50 text-brand-700'
                        : 'border-gray-100 bg-white text-gray-600 hover:border-gray-200'
                    }`}
                  >
                    {m === 'CASH' ? '💵 Tunai' : '🏦 Transfer'}
                  </button>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div className="card p-5">
              {error && <div className="mb-4"><Alert type="error" message={error} /></div>}
              <div className="flex items-center justify-between mb-4">
                <span className="text-gray-600">Total</span>
                <span className="font-display font-bold text-2xl text-gray-900">{formatRupiah(totalPrice)}</span>
              </div>
              <button
                onClick={handleCheckout}
                className="btn-primary w-full flex items-center justify-center gap-2"
                disabled={loading}
              >
                {loading ? <Spinner className="w-4 h-4 text-white" /> : <ArrowRight className="w-4 h-4" />}
                {loading ? 'Memproses…' : 'Pesan Sekarang'}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
