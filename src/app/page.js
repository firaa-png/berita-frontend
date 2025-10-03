"use client";
/* eslint-disable @next/next/no-sync-scripts */
import Head from 'next/head'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'

export default function Dashboard() {
  const [berita, setBerita] = useState([])
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => {
  fetch(`${API_BASE}/article/all`)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(data => {
        // Normalize different possible response shapes from the API
        if (Array.isArray(data)) {
          setBerita(data);
        } else if (data && Array.isArray(data.data)) {
          setBerita(data.data);
        } else if (data && Array.isArray(data.articles)) {
          setBerita(data.articles);
        } else if (data && Array.isArray(data.berita)) {
          setBerita(data.berita);
        } else {
          console.error('Unexpected /article/all response shape:', data);
          setBerita([]);
        }
      })
      .catch(err => {
        console.error('Failed to fetch articles:', err);
        setBerita([]);
      })
  }, [])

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
              className="w-full h-150 object-cover"
            />
          </div>
        </section>

        {/* Berita Terkini */}
        <section className="container mx-auto px-4 py-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2">
            Berita Terbaru
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            {Array.isArray(berita) && berita.length > 0 ? berita.map((news) => (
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
                  <p className="text-sm text-gray-500">{news.tanggal}</p>
                  {
                    // map kategori to jurusan slug if possible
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
                      if (slug) {
                        return <Link href={`/jurusan/${slug}`} className="text-sky-600 text-sm font-medium mt-2 inline-block">Baca Selengkapnya →</Link>
                      }
                      return <Link href={`/berita/${news.id}`} className="text-sky-600 text-sm font-medium mt-2 inline-block">Baca Selengkapnya →</Link>
                    })()
                  }
                </div>
              </article>
            )) : (
              <div className="col-span-3 text-center text-gray-500">Tidak ada berita untuk ditampilkan.</div>
            )}
          </div>
        </section>
      </main>
    </>
  )
}
