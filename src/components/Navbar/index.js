"use client";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

export default function Navbar() {
  const router = useRouter();
  const [openJurusan, setOpenJurusan] = useState(false);
  const jurusanRef = useRef(null);

  // Inline SVG fallback (encoded) in case the static file cannot be loaded
  const svgFallback = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">' +
      '<rect width="100%" height="100%" fill="#0ea5e9" />' +
      '<text x="50%" y="58%" font-size="14" fill="#fff" text-anchor="middle" font-family="Arial, Helvetica, sans-serif">SMK8</text>' +
    '</svg>'
  );

  useEffect(() => {
    function handleClickOutside(e) {
      if (jurusanRef.current && !jurusanRef.current.contains(e.target)) {
        setOpenJurusan(false);
      }
    }
    function handleEsc(e) {
      if (e.key === 'Escape') setOpenJurusan(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  return (
    <header className="bg-white text-gray-800 shadow sticky top-0 z-50 border-b">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          {/* Use Next.js Image for better handling; provide a small onError fallback */}
          {/* ...existing code... */}
          <img
            src="/img/logoSMK.png"
            alt="Logo SMKN 8 Jember"
            className="w-10 h-10 object-contain"
            id="nav-logo-debug"
            onError={(e) => {
              // replace with inline SVG fallback if static file fails
              e.currentTarget.onerror = null;
              e.currentTarget.src = svgFallback;
            }}
          />
          <h1 className="font-bold text-2xl tracking-wide text-gray-800">SMKN 8 Jember</h1>
        </div>

        {/* Menu */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-gray-800">
        
        {/* Link Beranda & Jurusan */}
          <Link href="/home" className="hover:text-sky-600">BERANDA</Link>
          <div className="relative" ref={jurusanRef}>
            <button
              onClick={() => setOpenJurusan(o => !o)}
              className="hover:text-sky-600 flex items-center gap-2"
              aria-haspopup="menu"
              aria-expanded={openJurusan}
              aria-controls="jurusan-menu"
            >
              JURUSAN
              <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
                <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z" clipRule="evenodd" />
              </svg>
            </button>

            {openJurusan && (
              <div id="jurusan-menu" role="menu" className="absolute right-0 mt-2 w-52 bg-white text-gray-800 rounded-lg shadow-lg z-50">
                <ul className="py-2 text-sm">
                  <li><Link href="/jurusan/semua" className="block px-4 py-2 hover:bg-gray-100" role="menuitem">Semua</Link></li>
                  <li><Link href="/jurusan/tkr" className="block px-4 py-2 hover:bg-gray-100" role="menuitem">Teknik Kendaraan Ringan</Link></li>
                  <li><Link href="/jurusan/tsm" className="block px-4 py-2 hover:bg-gray-100" role="menuitem">Teknik Sepeda Motor</Link></li>
                  <li><Link href="/jurusan/tkj" className="block px-4 py-2 hover:bg-gray-100" role="menuitem">Teknik Komputer Jaringan</Link></li>
                  <li><Link href="/jurusan/rpl" className="block px-4 py-2 hover:bg-gray-100" role="menuitem">Rekayasa Perangkat Lunak</Link></li>
                  <li><Link href="/jurusan/dkv" className="block px-4 py-2 hover:bg-gray-100" role="menuitem">Desain Komunikasi Visual</Link></li>
                  <li><Link href="/jurusan/atph" className="block px-4 py-2 hover:bg-gray-100" role="menuitem">Agribisnis Tanaman Pangan & Hortikultura</Link></li>
                  <li><Link href="/jurusan/apt" className="block px-4 py-2 hover:bg-gray-100" role="menuitem">Agribisnis Pembenihan Tanaman</Link></li>
                </ul>
              </div>
            )}
          </div>
          <Link href="/login" className="hover:text-sky-600">LOGIN</Link>

        {/* Search box kotak */}
          <div className="ml-2">
            <input
              type="text"
              placeholder="Cari berita..."
              className="px-4 py-2 rounded-md bg-gray-100 text-gray-800 placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-sky-600 w-48"
            />
          </div>
        </nav>
      </div>
    </header>
  );
}
