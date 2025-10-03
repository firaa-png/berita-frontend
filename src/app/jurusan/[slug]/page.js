/* eslint-disable @next/next/no-sync-scripts */
"use client";

import Head from "next/head";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import Navbar from '@/components/Navbar'
import { useParams } from "next/navigation";


export default function JurusanPage() {
  const params = useParams();
  const slug = params.slug || "semua";
  const [berita, setBerita] = useState([]);
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => {
    async function load() {
      try {
        const path = `/article/all${slug && slug !== 'semua' ? `?kategori=${encodeURIComponent(slug)}` : ''}`;
  const candidateBases = [API_BASE, 'http://localhost:5000', 'http://127.0.0.1:5000'];
        let data = [];
        let lastError = null;

        // Try multiple bases in order until we get a JSON response
        for (const base of candidateBases) {
          try {
            const tryUrl = `${base}${path}`;
            const res = await fetch(tryUrl);
            const contentType = res.headers.get('content-type') || '';

            // If we get HTML (likely Next's 404), try next base
            if (contentType.includes('text/html')) {
              lastError = `HTML response from ${tryUrl}`;
              // continue to next base
              continue;
            }

            if (!res.ok) {
              lastError = `HTTP ${res.status} from ${tryUrl}`;
              continue;
            }

            if (!contentType.includes('application/json')) {
              lastError = `Unexpected content-type ${contentType} from ${tryUrl}`;
              continue;
            }

            const parsed = await res.json();
            // normalize
            if (!Array.isArray(parsed) && parsed && Array.isArray(parsed.data)) data = parsed.data;
            else if (Array.isArray(parsed)) data = parsed;
            else data = Array.from(parsed || []);

            // success
            break;
          } catch (err) {
            lastError = err;
            continue;
          }
        }
        // normalize: some endpoints may return object with data property
        if (!Array.isArray(data)) data = Array.from(data || []);

        // normalize slug and filter client-side to ensure only jurusan-category articles are shown
        const normalize = s => (String(s || '').toLowerCase().trim());
        const wanted = normalize(slug);

        // map common alias forms for jurusan so we can match various DB values
        const aliasMap = {
          'tkr': ['tkr', 'teknik kendaraan ringan', 'tk r'],
          'tsm': ['tsm', 'teknik sepeda motor', 'teknik sepeda motor'],
          'tkj': ['tkj', 'teknik komputer jaringan'],
          'rpl': ['rpl', 'rekayasa perangkat lunak'],
          'dkv': ['dkv', 'desain komunikasi visual'],
          'atph': ['atph', 'agribisnis tanaman pangan & hortikultura', 'agribisnis tanaman pangan'],
          'apt': ['apt', 'agribisnis pembenihan tanaman']
        };

        // If 'semua', allow any kategori that matches any jurusan alias/key
        let allowedSet;
        if (wanted === 'semua') {
          allowedSet = new Set();
          Object.keys(aliasMap).forEach(k => {
            aliasMap[k].forEach(a => allowedSet.add(normalize(a)));
            allowedSet.add(normalize(k));
          });
        } else {
          allowedSet = new Set(aliasMap[wanted] ? aliasMap[wanted].map(normalize) : [wanted]);
        }

        const filtered = data.filter(item => {
          const k = normalize(item.kategori || item.category || item.kategori_artikel || '');
          // if kategori is empty, exclude
          if (!k) return false;
          if (allowedSet.has(k)) return true;
          // also allow exact match (in case DB uses same slug)
          if (k === wanted) return true;
          return false;
        });

        setBerita(filtered);
        if (filtered.length === 0) {
          console.warn('No jurusan articles found for', slug, 'lastError:', lastError);
        }
      } catch (err) {
        console.error('Error loading jurusan articles', err);
        setBerita([]);
      }
    }
    load();
  }, [slug, API_BASE]);

  const titleMap = {
    semua: 'Semua Jurusan',
    tkr: 'Teknik Kendaraan Ringan',
    tsm: 'Teknik Sepeda Motor',
    tkj: 'Teknik Komputer Jaringan',
    rpl: 'Rekayasa Perangkat Lunak',
    dkv: 'Desain Komunikasi Visual',
    atph: 'Agribisnis Tanaman Pangan & Hortikultura',
    apt: 'Agribisnis Pembenihan Tanaman'
  };

  return (
    <>
      <Head>
        <title>Jurusan - {titleMap[slug] || slug}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script src="https://cdn.tailwindcss.com"></script>
      </Head>

      <main className="bg-white text-gray-800 font-sans">
        {/* Use the shared Navbar so logo and jurusan dropdown are consistent */}
        <Navbar />

        <section className="container mx-auto px-4 py-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2">{titleMap[slug] || slug}</h2>

          <div className="grid md:grid-cols-3 gap-6">
            {berita.length === 0 && (
              <p className="text-gray-600">Belum ada berita untuk jurusan ini.</p>
            )}

            {berita.map((news) => (
              <article key={news.id} className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden">
                <img
                  src={news.gambar ? `${API_BASE}/uploads/${news.gambar}` : "/img/default-news.png"}
                  alt={news.judul}
                  className="w-full h-40 object-cover"
                />
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-gray-800">{news.judul}</h3>
                  <p className="text-sm text-gray-500">{news.tanggal}</p>
                  <Link href={`/berita/${news.id}`} className="text-sky-600 text-sm font-medium mt-2 inline-block">Baca Selengkapnya →</Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
