'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import { menusApi, categoriesApi } from '@/lib/api';
import { Menu, Category, CreateMenuPayload } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { LoadingFull, EmptyState, formatRupiah, Modal, Alert, Spinner } from '@/components/ui';
import { UtensilsCrossed, Plus, Pencil, Trash2, Search } from 'lucide-react';
import clsx from 'clsx';

const emptyForm: CreateMenuPayload = {
  categoryId: 0, name: '', description: '', price: 0, image: '', stock: 0,
};

export default function AdminMenusPage() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [menus, setMenus] = useState<Menu[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<'create' | 'edit' | null>(null);
  const [editTarget, setEditTarget] = useState<Menu | null>(null);
  const [form, setForm] = useState<any>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!authLoading && (!user || !isAdmin)) { router.replace('/login'); return; }
    if (!authLoading && isAdmin) load();
  }, [user, isAdmin, authLoading]);

  const load = async () => {
    const [m, c] = await Promise.all([menusApi.getAllAdmin(), categoriesApi.getAll()]);
    setMenus(m.data);
    setCategories(c.data);
    setLoading(false);
  };

  const openCreate = () => {
    setForm({ ...emptyForm, categoryId: categories[0]?.id ?? 0 });
    setEditTarget(null);
    setError('');
    setModal('create');
  };

  const openEdit = (menu: Menu) => {
    setForm({
      categoryId: menu.categoryId, name: menu.name, description: menu.description ?? '',
      price: menu.price, image: menu.image ?? '', stock: menu.stock, isAvailable: menu.isAvailable,
    });
    setEditTarget(menu);
    setError('');
    setModal('edit');
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const payload = { ...form, price: Number(form.price), stock: Number(form.stock), categoryId: Number(form.categoryId) };
      if (modal === 'create') {
        await menusApi.create(payload);
      } else if (editTarget) {
        await menusApi.update(editTarget.id, payload);
      }
      setModal(null);
      setSuccessMsg(modal === 'create' ? 'Menu berhasil ditambahkan' : 'Menu berhasil diperbarui');
      setTimeout(() => setSuccessMsg(''), 2000);
      load();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal menyimpan');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin hapus menu ini?')) return;
    await menusApi.remove(id);
    setMenus((prev) => prev.filter((m) => m.id !== id));
    setSuccessMsg('Menu dihapus');
    setTimeout(() => setSuccessMsg(''), 2000);
  };

  const filtered = menus.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()));

  if (authLoading || loading) return <><Navbar /><LoadingFull /></>;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg)]">
      <Navbar />
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8 page-enter">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-4xl font-bold text-gray-900">Menu</h1>
            <p className="text-gray-500 mt-1">{menus.length} menu terdaftar</p>
          </div>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Tambah Menu
          </button>
        </div>

        {successMsg && <div className="mb-4"><Alert type="success" message={successMsg} /></div>}

        {/* Search */}
        <div className="relative mb-5">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="input pl-10" placeholder="Cari menu…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        {filtered.length === 0 ? (
          <div className="card p-8">
            <EmptyState icon={<UtensilsCrossed className="w-16 h-16" />} title="Belum ada menu" />
          </div>
        ) : (
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Menu</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Kategori</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Harga</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Stok</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((menu) => (
                  <tr key={menu.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-gray-900">{menu.name}</p>
                        {menu.description && (
                          <p className="text-xs text-gray-400 truncate max-w-xs">{menu.description}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="badge bg-gray-100 text-gray-600">{menu.category.name}</span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-brand-600">{formatRupiah(menu.price)}</td>
                    <td className="px-4 py-3 text-gray-600 hidden sm:table-cell">{menu.stock}</td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className={clsx('badge', menu.isAvailable ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500')}>
                        {menu.isAvailable ? 'Tersedia' : 'Tidak tersedia'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <button onClick={() => openEdit(menu)} className="p-2 rounded-lg hover:bg-blue-50 text-blue-500 transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(menu.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-400 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Modal */}
      {modal && (
        <Modal title={modal === 'create' ? 'Tambah Menu' : 'Edit Menu'} onClose={() => setModal(null)}>
          {error && <div className="mb-3"><Alert type="error" message={error} /></div>}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Kategori</label>
              <select
                className="input"
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              >
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Nama Menu</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nasi Goreng Spesial" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Deskripsi</label>
              <textarea className="input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Opsional…" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Harga (Rp)</label>
                <input className="input" type="number" min={0} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Stok</label>
                <input className="input" type="number" min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">URL Gambar</label>
              <input className="input" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://…" />
            </div>
            {modal === 'edit' && (
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isAvailable ?? true}
                  onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                  className="w-4 h-4 accent-brand-600"
                />
                <span className="text-sm text-gray-700">Tersedia</span>
              </label>
            )}
            <div className="flex gap-3 pt-2">
              <button onClick={() => setModal(null)} className="btn-secondary flex-1">Batal</button>
              <button onClick={handleSave} className="btn-primary flex-1 flex items-center justify-center gap-2" disabled={saving}>
                {saving && <Spinner className="w-4 h-4 text-white" />}
                {saving ? 'Menyimpan…' : 'Simpan'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
