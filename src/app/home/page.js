"use client";
/* eslint-disable @next/next/no-sync-scripts */
import Head from 'next/head'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'

export default function Home() {
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  const [berita, setBerita] = useState([])
  const [showAll, setShowAll] = useState(false)

  function formatDate(dateStr) {
    if (!dateStr) return "";
    const dateOnly = String(dateStr).split("T")[0];
    const parts = dateOnly.split("-");
    if (parts.length === 3) return `${parts[2]}-${parts[1]}-${parts[0]}`;
    const dt = new Date(dateStr);
    if (!isNaN(dt)) {
      const dd = String(dt.getDate()).padStart(2, "0");
      const mm = String(dt.getMonth() + 1).padStart(2, "0");
      const yyyy = dt.getFullYear();
      return `${dd}-${mm}-${yyyy}`;
    }
    return dateStr;
  }

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await fetch(`${API_BASE}/article/all`);
        if (!res.ok) {
          console.error('Failed to fetch all articles', res.status, await res.text());
          if (mounted) setBerita([]);
          return;
        }
        const contentType = res.headers.get('content-type') || '';
        let data = [];
        if (contentType.includes('application/json')) {
          data = await res.json();
        }
        if (!Array.isArray(data) && data && Array.isArray(data.data)) data = data.data;
        if (!Array.isArray(data)) data = Array.from(data || []);
        if (mounted) setBerita(data);
      } catch (err) {
        console.error('Error fetching articles', err);
        if (mounted) setBerita([]);
      }
    }
    load();
    return () => { mounted = false; };
  }, [API_BASE])

  return (
    <>
      <Head>
        <title>Amako Media Style UI</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script src="https://cdn.tailwindcss.com"></script>
      </Head>

      <main className="bg-white text-gray-800 font-sans">
        {/* Header */}
        <Navbar />

        {/* Banner */}
        <section className="mx-auto px-4 py-6">
          <div className="w-full">
            <img
              src="/img/bg1.png"
              alt="Banner SMKN 8 Jember"
              className="w-full h-145 object-cover"
            />
          </div>
            <div className="container mx-auto px-4 py-8 mt-8">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-blue-800 text-center mt-8">
              SELAMAT DATANG DI
                SMKN 8 Jember
            </h2>
            <p className="mt-4 text-center text-gray-600 max-w-3xl mx-auto leading-relaxed">
              SMKN 8 Jember adalah sekolah menengah kejuruan yang berkomitmen untuk menghasilkan lulusan yang kompeten, berakhlak mulia, dan siap menghadapi tantangan dunia kerja. Dengan tenaga pendidik yang profesional dan fasilitas yang modern, kami siap membekali siswa dengan keterampilan yang dibutuhkan di era digital ini.
            </p>
          </div>
        </section>

        {/* Berita Terkini */}
        <section className="container mx-auto px-4 py-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2">
            Berita Terkini
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            { (showAll ? berita : berita.slice(0,3)).map((news) => (
              <article
                key={news.id}
                className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden">
                <img
                  src={news.gambar ? `${API_BASE}/uploads/${news.gambar}` : '/img/default-news.png'}
                  alt={news.judul}
                  className="w-full h-40 object-cover"
                />
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-gray-800">
                    {news.judul}
                  </h3>
                  <p className="text-sm text-gray-500">{formatDate(news.tanggal)}</p>
                  {
                    (() => {
                      const normalize = s => String(s || '').toLowerCase().trim();
                      const kat = normalize(news.kategori || news.category || '');
                      const map = {
                        'tkr': 'tkr','teknik kendaraan ringan': 'tkr',
                        'tsm': 'tsm','teknik sepeda motor': 'tsm',
                        'tkj': 'tkj','teknik komputer jaringan': 'tkj',
                        'rpl': 'rpl','rekayasa perangkat lunak': 'rpl',
                        'dkv': 'dkv','desain komunikasi visual': 'dkv',
                        'atph': 'atph','agribisnis tanaman pangan & hortikultura': 'atph',
                        'apt': 'apt','agribisnis pembenihan tanaman': 'apt'
                      };
                      const slug = map[kat] || null;
                      if (slug) return <Link href={`/jurusan/${slug}`} className="text-sky-600 text-sm font-medium mt-2 inline-block">Baca Selengkapnya →</Link>
                      return <Link href={`/berita/${news.id}`} className="text-sky-600 text-sm font-medium mt-2 inline-block">Baca Selengkapnya →</Link>
                    })()
                  }
                </div>
              </article>
            ))}
          </div>
          {berita.length > 3 && (
            <div className="mt-6 flex justify-center">
              <button
                onClick={() => setShowAll(s => !s)}
                className="px-4 py-2 bg-sky-600 text-white rounded hover:bg-sky-700 focus:outline-none"
              >
                {showAll ? 'Tampilkan lebih sedikit' : 'Tampilkan semua berita'}
              </button>
            </div>
          )}
        </section>
      </main>
    </>
  )
}
