"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Navbar from '@/components/Navbar'


export default function DetailBerita() {
  const { id } = useParams();
  const [berita, setBerita] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_BASE}/article/${id}`);
        if (!res.ok) {
          const text = await res.text().catch(() => '');
          throw new Error(`HTTP ${res.status} ${text}`);
        }
        const data = await res.json();
        if (mounted) setBerita(data);
      } catch (err) {
        console.error('Error fetching article', err);
        if (mounted) setError(err.message || 'Gagal memuat berita');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    if (id) load();
    return () => { mounted = false; };
  }, [id, API_BASE]);

  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;

  return (
    <main className="bg-gray-50 min-h-screen">
      <Navbar />

     {/* Konten Utama */}
        <section className="container mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <article className="lg:col-span-2 bg-white p-6 rounded-lg shadow">
          <div className="w-full h-64 md:h-96 overflow-hidden rounded mb-4">
            <img
              src={berita.gambar ? `${API_BASE}/uploads/${berita.gambar}` : "/img/default-news.png"}
              alt={berita.judul}
              className="w-full h-full object-cover"
            />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{berita.judul}</h1>
          <p className="text-sky-600 text-sm font-semibold mb-2">{berita.kategori}</p>
          <p className="text-gray-600 italic mb-4">{berita.tanggal}</p>
          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p>{berita.isi}</p>
          </div>
        </article>
</section>

      {/* Daftar Jurusan */}
      <section className="container mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold mb-6">Daftar Jurusan</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {jurusan.map((item) => (
            <div key={item.slug} className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-xl font-semibold mb-2">{item.nama}</h3>
              {/* ...konten lain */}
              <Link
                href={`/jurusan/${item.slug}`}
                className="text-sky-600 hover:underline">
                Baca Selengkapnya &rarr;
              </Link>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
