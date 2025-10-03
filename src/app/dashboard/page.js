'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from "next/link"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function AdminDashboard() {
  const router = useRouter();
  const pathname = usePathname();
  const [berita, setBerita] = useState([]);
  const [role, setRole] = useState(null);

  useEffect(() => {
    // detect role (client-side only)
    const storedRole = typeof window !== 'undefined' ? (localStorage.getItem('role') || null) : null;
    setRole(storedRole);

    fetch(`${API_BASE}/article/all`)
      .then(async (res) => {
        const ct = res.headers.get('content-type') || '';
        if (!res.ok) {
          const bodyText = ct.includes('application/json') ? JSON.stringify(await res.json()) : await res.text();
          throw new Error(`HTTP ${res.status} ${bodyText}`);
        }
        if (ct.includes('application/json')) return res.json();
        return [];
      })
      .then(data => {
        let list = [];
        if (Array.isArray(data)) list = data;
        else if (data && Array.isArray(data.data)) list = data.data;
        else if (data && Array.isArray(data.articles)) list = data.articles;
        else if (data && Array.isArray(data.berita)) list = data.berita;
        else {
          console.warn('Unexpected /article/all response shape in AdminDashboard:', data);
          list = [];
        }

        // If user is a reporter, show all articles (reporter dashboard)
        if (storedRole === 'reporter') {
          setBerita(list);
          return;
        }

        // Otherwise (admin), only show jurusan categories in this dashboard view
        const jurusanSlugs = new Set(['tkr','tsm','tkj','rpl','dkv','atph','apt']);
        const normalize = s => (String(s || '').toLowerCase().trim());

        const filtered = list.filter(item => {
          const k = normalize(item.kategori || item.category || item.kategori_artikel || '');
          if (!k) return false;
          if (jurusanSlugs.has(k)) return true;
          for (const s of jurusanSlugs) if (k.includes(s)) return true;
          return false;
        });

        setBerita(filtered);
      })
      .catch(err => {
        console.error('Failed to fetch articles in AdminDashboard:', err);
        setBerita([]);
      });
  }, []);

  const handleLogout = () => {
    // Hapus token autentikasi
    localStorage.removeItem('token');
    // Redirect ke halaman login
    router.push('/login');
  };

  const handleDelete = async (id) => {
    if (confirm('Yakin ingin menghapus berita ini?')) {
      try {
        const res = await fetch(`${API_BASE}/article/delete/${id}`, { method: 'DELETE' });
        if (!res.ok) {
          const text = await res.text();
          alert('Gagal menghapus berita: ' + res.status + ' ' + text);
          return;
        }
        setBerita(prev => prev.filter(item => item.id !== id));
      } catch (err) {
        console.error('Delete request failed', err);
        alert('Gagal menghapus berita: ' + err.message);
      }
    }
  };

  return (
    <main className="min-h-screen flex bg-gray-100">
      {/* Sidebar */}
  <aside className="w-64 bg-gradient-to-b from-sky-400 to-blue-600 text-white flex flex-col">
    <div className="p-6 font-bold text-2xl border-b border-white/20">
     {role === 'reporter' ? 'Dashboard Reporter' : 'Dashboard Admin'}
    </div>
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
          <button onClick={handleLogout} className="w-full bg-blue-500 hover:bg-red-700 py-2 rounded">
            Logout
          </button>
        </div>
      </aside>

      {/* Konten utama */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white shadow px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-700">{role === 'reporter' ? 'Dashboard Reporter' : 'Admin Dashboard'}</h1>
          <div className="flex items-center gap-4">
            
            {/* Tombol Tambah */}
            <Link 
              href={role === 'reporter' ? '/tambah' : '/tambah'}
              className="bg-sky-500 hover:bg-sky-600 text-white px-4 py-2 rounded shadow text-sm font-medium"
            >
              {role === 'reporter' ? '+ Tambah Berita' : '+ Tambah Berita'}
            </Link>
          </div>
        </header>

        {/* Tabel data */}
        <section className="p-6">
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="p-4 border-b">
              <h2 className="text-lg font-semibold text-gray-700">
               Berita Terbaru
              </h2>
            </div>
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
                {Array.isArray(berita) && berita.length > 0 ? (
                  berita.map(item => (
                    <tr key={item.id} className="border-b">
                      <td className="px-4 py-2">{item.judul}</td>
                      <td className="px-4 py-2">{item.kategori}</td>
                      <td className="px-4 py-2">{item.tanggal}</td>
                      <td className="px-4 py-2">
                        <Link href={`halaman/edit/${item.id}`} className="text-blue-600 hover:underline mr-2">Edit</Link>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="text-red-600 hover:underline bg-transparent border-none cursor-pointer"
                        >
                          Hapus
                        </button>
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
          </div>
        </section>
      </div>
    </main>
  )
}
