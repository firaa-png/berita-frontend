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
					const text = await res.text().catch(() => "");
					throw new Error(`HTTP ${res.status} ${text}`);
				}
				const data = await res.json();
				if (mounted) setBerita(data);
			} catch (err) {
				console.error("Error fetching article", err);
				if (mounted) setError(err.message || "Gagal memuat berita");
			} finally {
				if (mounted) setLoading(false);
			}
		}
		if (id) load();
		return () => {
			mounted = false;
		};
	}, [id, API_BASE]);

	function formatDate(dateStr) {
		if (!dateStr) return "";
		// If date contains time, strip it
		const dateOnly = String(dateStr).split("T")[0];
		const parts = dateOnly.split("-");
		if (parts.length === 3) {
			// YYYY-MM-DD -> DD-MM-YYYY
			return `${parts[2]}-${parts[1]}-${parts[0]}`;
		}
		// Fallback: try Date parsing
		const dt = new Date(dateStr);
		if (!isNaN(dt)) {
			const dd = String(dt.getDate()).padStart(2, "0");
			const mm = String(dt.getMonth() + 1).padStart(2, "0");
			const yyyy = dt.getFullYear();
			return `${dd}-${mm}-${yyyy}`;
		}
		return dateStr;
	}

	if (loading) return <div className="p-6">Loading...</div>;
	if (error) return <div className="p-6 text-red-600">{error}</div>;
	if (!berita) return <div className="p-6">Berita tidak ditemukan</div>;

	return (
			<main className="bg-gray-50 min-h-screen">
				<Navbar />

			<section className="container mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
				<article className="lg:col-span-2 bg-white p-6 rounded-lg shadow">
					<div className="w-full overflow-hidden rounded mb-4 bg-gray-100">
						<img
							src={
								berita.gambar
									? `${API_BASE}/uploads/${berita.gambar}`
									: "/img/default-news.png"
							}
							alt={berita.judul}
							className="w-full h-auto object-contain"
							/>
					</div>
					<h1 className="text-3xl md:text-4xl font-bold mb-2">
						{berita.judul}
					</h1>
					<p className="text-sky-600 text-sm font-semibold mb-2">
						{berita.kategori}
					</p>
					{(berita.penulis || berita.author || berita.penulis_nama) && (
					<p className="text-gray-700 text-sm mb-2">Penulis: {berita.penulis || berita.author || berita.penulis_nama}</p>
					)}
					<p className="text-gray-600 italic mb-4">{formatDate(berita.tanggal)}</p>
					<div className="space-y-4 text-gray-700 leading-relaxed">
					<p>{berita.isi}</p>
					</div>
				</article>
			</section>
		</main>
	);
}