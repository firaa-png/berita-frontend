"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function HalamanEditClient({ id }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [judul, setJudul] = useState('');
  const [kategori, setKategori] = useState('');
  const [isi, setIsi] = useState('');
  const [tanggal, setTanggal] = useState('');
  const [penulis, setPenulis] = useState('');
  const [gambar, setGambar] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/article/${id}`);
        if (!res.ok) throw new Error('Gagal memuat data artikel');
        const data = await res.json();
        if (!mounted) return;
        setJudul(data.judul || data.title || '');
        setKategori(data.kategori || data.category || '');
        setIsi(data.isi || data.content || '');
        setTanggal(data.tanggal || data.createdAt || '');
        setPenulis(data.penulis || data.author || '');
      } catch (err) {
        console.error('Failed loading article for edit', err);
        if (mounted) setError(err.message || String(err));
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('judul', judul);
    formData.append('isi', isi);
    formData.append('kategori', kategori);
    formData.append('tanggal', tanggal);
    formData.append('penulis', penulis);
    if (gambar) formData.append('gambar', gambar);

    try {
      const res = await fetch(`${API_BASE}/article/update/${id}`, {
        method: 'PUT',
        body: formData,
      });
      if (!res.ok) {
        const ct = res.headers.get('content-type') || '';
        const body = ct.includes('application/json') ? await res.json() : { message: await res.text() };
        alert(body.message || 'Gagal mengupdate artikel');
        return;
      }
      alert('Berita berhasil diupdate');
      router.push('/dashboard');
    } catch (err) {
      console.error('Update failed', err);
      alert('Gagal mengupdate: ' + (err.message || err));
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white shadow rounded-lg">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Edit Berita</h1>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Judul Berita</label>
          <input type="text" value={judul} onChange={e => setJudul(e.target.value)} className="w-full border rounded-lg p-2" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Kategori</label>
          <input type="text" value={kategori} onChange={e => setKategori(e.target.value)} className="w-full border rounded-lg p-2" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Penulis</label>
          <input type="text" value={penulis} onChange={e => setPenulis(e.target.value)} className="w-full border rounded-lg p-2" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Tanggal</label>
          <input type="date" value={tanggal} onChange={e => setTanggal(e.target.value)} className="w-full border rounded-lg p-2" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Isi Berita</label>
          <textarea value={isi} onChange={e => setIsi(e.target.value)} className="w-full border rounded-lg p-2 h-40" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Upload Gambar (opsional)</label>
          <input type="file" onChange={e => setGambar(e.target.files[0])} />
        </div>
        <div className="flex gap-4">
          <button type="submit" className="px-6 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600">Update</button>
          <button type="button" onClick={() => router.push('/dashboard')} className="px-6 py-2 bg-gray-300 rounded-lg">Batal</button>
        </div>
      </form>
    </div>
  );
}
