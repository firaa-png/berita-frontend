"use client";
/* eslint-disable @next/next/no-sync-scripts */
import Head from "next/head";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import Navbar from '@/components/Navbar'

export default function Dashboard() {
  const [berita, setBerita] = useState([]);
  const [openJurusan, setOpenJurusan] = useState(false);
  const jurusanRef = useRef(null);

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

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
        } else {
          console.warn('Unexpected content-type for articles:', contentType);
          data = [];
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
  }, [API_BASE]);

  // Tutup dropdown kalau klik di luar menu
  useEffect(() => {
    function handleClickOutside(event) {
      if (jurusanRef.current && !jurusanRef.current.contains(event.target)) {
        setOpenJurusan(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [jurusanRef]);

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
            Berita Terkini
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            {berita.map((news) => (
              <article
                key={news.id}
                className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden"
              >
                <img
                  src={
                    news.gambar
                      ? `${API_BASE}/uploads/${news.gambar}`
                      : "/img/default-news.png"
                  }
                  alt={news.judul}
                  className="w-full h-40 object-cover"
              />
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-gray-800">
                    {news.judul}
                  </h3>
                  <p className="text-sm text-gray-500">{news.tanggal}</p>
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
        </section>
      </main>
    </>
  );
}
