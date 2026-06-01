'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import { ordersApi } from '@/lib/api';
import { Order } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { LoadingFull, EmptyState, OrderStatusBadge, PaymentStatusBadge, formatRupiah, formatDate } from '@/components/ui';
import { ClipboardList, ChevronDown, ChevronUp } from 'lucide-react';

export default function MyOrdersPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    if (!authLoading && !user) { router.replace('/login'); return; }
    if (!authLoading && user) {
      ordersApi.getMyOrders().then((r) => {
        setOrders(r.data);
        setLoading(false);
      }).catch(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  if (authLoading || loading) return <><Navbar /><LoadingFull /></>;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg)]">
      <Navbar />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-8 page-enter">
        <h1 className="font-display text-4xl font-bold text-gray-900 mb-8">Pesanan Saya</h1>

        {orders.length === 0 ? (
          <div className="card p-8">
            <EmptyState
              icon={<ClipboardList className="w-16 h-16" />}
              title="Belum ada pesanan"
              desc="Kamu belum pernah memesan apapun"
            />
            <div className="flex justify-center mt-4">
              <button onClick={() => router.push('/menu')} className="btn-primary">
                Mulai Pesan
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div key={order.id} className="card overflow-hidden">
                <button
                  className="w-full p-4 flex items-center gap-4 text-left hover:bg-gray-50 transition-colors"
                  onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-gray-800">Pesanan #{order.id}</span>
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-display font-bold text-brand-600">{formatRupiah(order.totalPrice)}</p>
                    <p className="text-xs text-gray-400">{order.orderItems?.length ?? 0} item</p>
                  </div>
                  {expanded === order.id ? (
                    <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  )}
                </button>

                {expanded === order.id && (
                  <div className="border-t border-gray-50 px-4 pb-4">
                    <div className="pt-3 space-y-2">
                      {order.orderItems?.map((item) => (
                        <div key={item.id} className="flex items-center justify-between text-sm">
                          <span className="text-gray-700">
                            {item.menu?.name ?? `Menu #${item.menuId}`}
                            <span className="text-gray-400 ml-2">×{item.quantity}</span>
                          </span>
                          <span className="font-medium text-gray-900">{formatRupiah(item.subtotal)}</span>
                        </div>
                      ))}
                    </div>
                    {order.payment && (
                      <div className="mt-3 pt-3 border-t border-gray-50 text-xs text-gray-400">
                        Pembayaran: {order.payment.method === 'CASH' ? 'Tunai' : 'Transfer'}
                        {order.payment.paidAt && ` · ${formatDate(order.payment.paidAt)}`}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
