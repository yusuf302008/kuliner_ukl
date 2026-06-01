'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import { ordersApi } from '@/lib/api';
import { Order, OrderStatus } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import {
  LoadingFull, EmptyState, OrderStatusBadge, PaymentStatusBadge,
  formatRupiah, formatDate, Alert
} from '@/components/ui';
import { ClipboardList, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';

const STATUS_OPTIONS: OrderStatus[] = ['PENDING', 'PROCESSING', 'DONE', 'CANCELLED'];
const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Menunggu', PROCESSING: 'Diproses', DONE: 'Selesai', CANCELLED: 'Batal',
};

export default function AdminOrdersPage() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [updating, setUpdating] = useState<number | null>(null);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!authLoading && (!user || !isAdmin)) { router.replace('/login'); return; }
    if (!authLoading && isAdmin) loadOrders();
  }, [user, isAdmin, authLoading]);

  const loadOrders = async () => {
    setLoading(true);
    const res = await ordersApi.getAll();
    setOrders(res.data);
    setLoading(false);
  };

  const handleStatusChange = async (orderId: number, status: string) => {
    setUpdating(orderId);
    try {
      await ordersApi.updateStatus(orderId, status);
      setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: status as OrderStatus } : o));
      setSuccessMsg('Status diperbarui');
      setTimeout(() => setSuccessMsg(''), 2000);
    } finally {
      setUpdating(null);
    }
  };

  if (authLoading || loading) return <><Navbar /><LoadingFull /></>;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg)]">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8 page-enter">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-4xl font-bold text-gray-900">Pesanan</h1>
            <p className="text-gray-500 mt-1">{orders.length} pesanan total</p>
          </div>
          <button onClick={loadOrders} className="btn-secondary flex items-center gap-2">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>

        {successMsg && <div className="mb-4"><Alert type="success" message={successMsg} /></div>}

        {orders.length === 0 ? (
          <div className="card p-8">
            <EmptyState icon={<ClipboardList className="w-16 h-16" />} title="Belum ada pesanan" />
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
                      <span className="font-semibold text-sm text-gray-800">#{order.id}</span>
                      <span className="text-sm text-gray-600">{order.user?.name ?? `User #${order.userId}`}</span>
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-display font-bold text-brand-600">{formatRupiah(order.totalPrice)}</p>
                  </div>
                  {expanded === order.id ? (
                    <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  )}
                </button>

                {expanded === order.id && (
                  <div className="border-t border-gray-50 p-4 bg-gray-50/50">
                    {/* Items */}
                    <div className="space-y-2 mb-4">
                      {order.orderItems?.map((item) => (
                        <div key={item.id} className="flex justify-between text-sm">
                          <span className="text-gray-700">
                            {item.menu?.name ?? `Menu #${item.menuId}`}
                            <span className="text-gray-400 ml-1">×{item.quantity}</span>
                          </span>
                          <span className="font-medium">{formatRupiah(item.subtotal)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Status update */}
                    <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                      <span className="text-sm text-gray-500">Ubah status:</span>
                      <div className="flex gap-2 flex-wrap">
                        {STATUS_OPTIONS.map((s) => (
                          <button
                            key={s}
                            disabled={order.status === s || updating === order.id}
                            onClick={() => handleStatusChange(order.id, s)}
                            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
                              order.status === s
                                ? 'bg-brand-600 text-white cursor-default'
                                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40'
                            }`}
                          >
                            {STATUS_LABELS[s]}
                          </button>
                        ))}
                      </div>
                    </div>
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
