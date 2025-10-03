"use client";
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function KelolaRoleAkses() {
  const router = useRouter();
  const pathname = usePathname();
  const [users, setUsers] = useState([]);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  // Force this page to act as a reporter dashboard
  const [role, setRole] = useState('reporter');

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        // Always fetch articles for reporter dashboard
        const res = await fetch(`${API_BASE}/article/all`);
        const ct = res.headers.get('content-type') || '';
        if (!res.ok) {
          const body = ct.includes('application/json') ? JSON.stringify(await res.json()) : await res.text();
          throw new Error(`HTTP ${res.status} ${body}`);
        }
        const data = ct.includes('application/json') ? await res.json() : [];
        let list = Array.isArray(data) ? data : (data.data || data.articles || data.berita || []);
        if (mounted) {
          setArticles(list);
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to fetch articles for reporter dashboard:', err);
        if (mounted) {
          setError(err.message || String(err));
          setLoading(false);
        }
      }
    })();
    return () => { mounted = false; };
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Yakin ingin menghapus item ini?')) return;
    setDeletingId(id);
    try {
      const endpoint = role === 'reporter' ? `${API_BASE}/article/delete/${id}` : `${API_BASE}/users/${id}`;
      const res = await fetch(endpoint, { method: 'DELETE' });
      if (!res.ok) {
        const ct = res.headers.get('content-type') || '';
        const body = ct.includes('application/json') ? await res.json() : await res.text();
        const msg = (typeof body === 'string') ? body : (body.message || JSON.stringify(body));
        alert('Gagal menghapus: ' + res.status + ' ' + msg);
        return;
      }
      if (role === 'reporter') {
        setArticles(prev => prev.filter(a => !(String(a.id) === String(id) || String(a._id) === String(id) || String(a.slug) === String(id))));
      } else {
        setUsers(prev => prev.filter(u => !(String(u.id) === String(id) || String(u.userId) === String(id) || String(u.id_user) === String(id))));
      }
    } catch (err) {
      console.error('Delete user failed', err);
      alert('Gagal menghapus: ' + (err.message || String(err)));
    } finally {
      setDeletingId(null);
    }
  };

  const goToAdd = () => router.push(role === 'reporter' ? '/tambah' : '/reporter/tambah');
  const goToEdit = (id) => {
    if (role === 'reporter') return router.push(`/halaman/edit/${id}`);
    return router.push(`/reporter/edit/${id}`);
  };

  return (
    <main className="min-h-screen flex bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-gradient-to-b from-sky-400 to-blue-600 text-white flex flex-col">
        <div className="p-6 font-bold text-2xl border-b border-white/20">Dashboard Admin</div>
        <nav className="flex-1 p-4 space-y-3 text-sm font-medium">
          <Link
            href={role === 'reporter' ? '/reporter' : '/dashboard'}
            className={`block px-3 py-2 rounded hover:bg-white/20 ${pathname && (role === 'reporter' ? pathname.startsWith('/reporter') : pathname.startsWith('/dashboard')) ? 'bg-white/20' : ''}`}
          >
            Kelola Berita
          </Link>

          {role !== 'reporter' && (
            <Link
              href="/reporter"
              className={`block px-3 py-2 rounded hover:bg-white/20 ${pathname && pathname.startsWith('/reporter') ? 'bg-white/20' : ''}`}
            >
              Kelola Role dan Akses
            </Link>
          )}

          <Link
            href="/home"
            className={`block px-3 py-2 rounded hover:bg-white/20 ${pathname && (pathname === '/home' || pathname === '/') ? 'bg-white/20' : ''}`}
          >
            Back To Home
          </Link>
        </nav>
        <div className="p-4 border-t border-white/20">
          <button onClick={() => { localStorage.removeItem('token'); router.push('/login'); }} className="w-full bg-blue-500 hover:bg-red-700 py-2 rounded">Logout</button>
        </div>
      </aside>

      {/* Konten utama */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white shadow px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-700">{role === 'reporter' ? 'Dashboard Reporter' : 'Admin Dashboard'}</h1>
          <div className="flex items-center gap-4">
            <button onClick={goToAdd} className="bg-sky-500 hover:bg-sky-600 text-white px-4 py-2 rounded shadow text-sm font-medium">{role === 'reporter' ? '+ Tambah Berita' : '+ Tambah Pengguna'}</button>
          </div>
        </header>

        {/* Content: reporter -> articles, admin -> users */}
        <section className="p-6">
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="p-4 border-b">
              <h2 className="text-lg font-semibold text-gray-700">{role === 'reporter' ? 'Berita Saya / Terbaru' : 'Kelola Role dan Akses'}</h2>
            </div>

            <div className="overflow-x-auto">
              {role === 'reporter' ? (
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-2">Judul</th>
                      <th className="px-4 py-2">Kategori</th>
                      <th className="px-4 py-2">Tanggal</th>
                      <th className="px-4 py-2">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-500">Loading...</td></tr>
                    ) : error ? (
                      <tr><td colSpan={4} className="px-4 py-6 text-center text-red-500">{error}</td></tr>
                    ) : Array.isArray(articles) && articles.length > 0 ? (
                      articles.map(a => (
                        <tr key={a.id || a._id || a.slug} className="border-b">
                          <td className="px-4 py-2">{a.judul || a.title}</td>
                          <td className="px-4 py-2">{a.kategori || a.category}</td>
                          <td className="px-4 py-2">{a.tanggal || a.createdAt}</td>
                          <td className="px-4 py-2">
                            <Link href={`/halaman/edit/${a.id || a._id || ''}`} className="text-blue-600 hover:underline mr-2">Edit</Link>
                            <button onClick={() => handleDelete(a.id || a._id || '')} className="text-red-600 hover:underline bg-transparent border-none cursor-pointer">Hapus</button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-4 py-6 text-center text-gray-500">Tidak ada berita untuk ditampilkan.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-2">Nama Pengguna</th>
                      <th className="px-4 py-2">Role</th>
                      <th className="px-4 py-2">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan={3} className="px-4 py-6 text-center text-gray-500">Loading...</td></tr>
                    ) : error ? (
                      <tr><td colSpan={3} className="px-4 py-6 text-center text-red-500">{error}</td></tr>
                    ) : Array.isArray(users) && users.length > 0 ? (
                      users.map(u => (
                        <tr key={u.id || u.userId || u.username} className="border-b">
                          <td className="px-4 py-2">{u.username || u.name || u.nama || u.fullname || '-'}</td>
                          <td className="px-4 py-2">{u.role || u.roles || '-'}</td>
                          <td className="px-4 py-2">
                            <button onClick={() => goToEdit(u.id || u.userId || '')} className="text-blue-600 hover:underline mr-2">Edit</button>
                            <button onClick={() => handleDelete(u.id || u.userId || '')} className="text-red-600 hover:underline bg-transparent border-none cursor-pointer">Hapus</button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="px-4 py-6 text-center text-gray-500">Tidak ada pengguna untuk ditampilkan.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
