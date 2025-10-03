"use client";
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function NavbarPage() {
	const router = useRouter();
	return (
		<header className="bg-white text-gray-800 shadow sticky top-0 z-50 border-b">
			<div className="container mx-auto px-4 py-4 flex items-center justify-between">
				{/* Logo */}
					<div className="flex items-center gap-3">
					<img src="/img/logoSMK.png" 
							 alt="Logo SMKN 8 Jember" 
							 className="w-10 h-10 object-contain" id="nav-logo-debug"
							 onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="100%" height="100%" fill="#0ea5e9" /><text x="50%" y="58%" font-size="14" fill="#fff" text-anchor="middle" font-family="Arial, Helvetica, sans-serif">SMK8</text></svg>'); }} />
					<h1 className="font-bold text-2xl tracking-wide text-gray-800">SMKN 8 Jember</h1>
					</div>

				{/* Menu */}
				    <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-gray-800">
					{/* Link Beranda & Jurusan */}
					<Link href="/home" className="hover:text-sky-600">BERANDA</Link>
					  <button onClick={() => { console.log('NavbarPage: navigate to /jurusan'); router.push('/jurusan'); }} className="hover:text-sky-600">JURUSAN</button>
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

