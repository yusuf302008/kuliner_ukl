'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import { categoriesApi } from '@/lib/api';
import { Category } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { LoadingFull, EmptyState, Modal, Alert, Spinner, formatDate } from '@/components/ui';
import { LayoutDashboard, Plus, Pencil, Trash2 } from 'lucide-react';

export default function AdminCategoriesPage() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<'create' | 'edit' | null>(null);
  const [editTarget, setEditTarget] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!authLoading && (!user || !isAdmin)) { router.replace('/login'); return; }
    if (!authLoading && isAdmin) load();
  }, [user, isAdmin, authLoading]);

  const load = async () => {
    const res = await categoriesApi.getAll();
    setCategories(res.data);
    setLoading(false);
  };

  const openCreate = () => {
    setForm({ name: '', description: '' });
    setEditTarget(null);
    setError('');
    setModal('create');
  };

  const openEdit = (cat: Category) => {
    setForm({ name: cat.name, description: cat.description ?? '' });
    setEditTarget(cat);
    setError('');
    setModal('edit');
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      if (modal === 'create') {
        await categoriesApi.create(form);
      } else if (editTarget) {
        await categoriesApi.update(editTarget.id, form);
      }
      setModal(null);
      setSuccessMsg(modal === 'create' ? 'Kategori ditambahkan' : 'Kategori diperbarui');
      setTimeout(() => setSuccessMsg(''), 2000);
      load();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal menyimpan');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin hapus kategori ini? Menu yang terkait mungkin terpengaruh.')) return;
    try {
      await categoriesApi.remove(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setSuccessMsg('Kategori dihapus');
      setTimeout(() => setSuccessMsg(''), 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal menghapus');
    }
  };

  if (authLoading || loading) return <><Navbar /><LoadingFull /></>;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg)]">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-8 page-enter">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-4xl font-bold text-gray-900">Kategori</h1>
            <p className="text-gray-500 mt-1">{categories.length} kategori</p>
          </div>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Tambah Kategori
          </button>
        </div>

        {successMsg && <div className="mb-4"><Alert type="success" message={successMsg} /></div>}
        {error && !modal && <div className="mb-4"><Alert type="error" message={error} /></div>}

        {categories.length === 0 ? (
          <div className="card p-8">
            <EmptyState icon={<LayoutDashboard className="w-16 h-16" />} title="Belum ada kategori" />
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="divide-y divide-gray-50">
              {categories.map((cat) => (
                <div key={cat.id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50/50 transition-colors">
                  <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <LayoutDashboard className="w-5 h-5 text-brand-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900">{cat.name}</p>
                    {cat.description && <p className="text-sm text-gray-400 truncate">{cat.description}</p>}
                    <p className="text-xs text-gray-300 mt-0.5">{formatDate(cat.createdAt)}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(cat)} className="p-2 rounded-lg hover:bg-blue-50 text-blue-500 transition-colors">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(cat.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-400 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {modal && (
        <Modal title={modal === 'create' ? 'Tambah Kategori' : 'Edit Kategori'} onClose={() => setModal(null)}>
          {error && <div className="mb-3"><Alert type="error" message={error} /></div>}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Nama Kategori</label>
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Makanan Berat"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Deskripsi</label>
              <textarea
                className="input"
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Opsional…"
              />
            </div>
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
