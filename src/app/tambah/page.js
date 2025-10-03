"use client";

import { useState, useEffect } from "react";

// gunakan env var supaya tidak memanggil server Next secara tidak sengaja
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function FormBerita({ mode = "tambah", data = {} }) {
  const [judul, setJudul] = useState(data.judul || "");
  const [kategori, setKategori] = useState(data.kategori || "");
  const [isi, setIsi] = useState(data.isi || "");
  const [tanggal, setTanggal] = useState(data.tanggal || "");
  const [gambar, setGambar] = useState(null);
  const [penulis, setPenulis] = useState(data.penulis || "");
  const [categories, setCategories] = useState([]);

  // Default categories (tambahan: pengumuman, artikel, prestasi, kegiatan, dsb.)
  const defaultCategories = [
    { id: "pengumuman", name: "Pengumuman" },
    { id: "artikel", name: "Artikel" },
    { id: "prestasi", name: "Prestasi" },
    { id: "tkr", name: "Tkr" },
    { id: "tsm", name: "Tsm" },
    { id: "tkj", name: "Tkj" },
    { id: "rpl", name: "Rpl" },
    { id: "dkv", name: "Dkv" },
    { id: "atph", name: "Atph" },
    { id: "apt", name: "Apt" },
  ];

  // Tampilkan hasil fetch jika ada, kalau tidak pakai default
  const displayedCategories =
    Array.isArray(categories) && categories.length ? categories : defaultCategories;

  useEffect(() => {
    fetch(`${API_BASE}/article/categories`)
      .then(async (res) => {
        const ct = res.headers.get("content-type") || "";
        const isJson = ct.includes("application/json");
        const body = isJson ? await res.json() : null;
        const text = isJson ? null : await res.text();
        return { status: res.status, body, text, isJson };
      })
      .then(({ status, body, text, isJson }) => {
        if (status >= 200 && status < 300) {
          const data = isJson ? body : [];
          if (Array.isArray(data)) setCategories(data);
          else if (data && Array.isArray(data.data)) setCategories(data.data);
          else if (data && Array.isArray(data.categories)) setCategories(data.categories);
          else {
            console.warn("Unexpected /article/categories shape:", data);
            setCategories(defaultCategories);
          }
          console.log("Fetched categories:", data);
        } else {
          // handle 404 with message { message: "Tidak ditemukan" }
          if (isJson && body && body.message) {
            console.warn("API message:", body.message);
          } else {
            console.error("GET /article/categories error:", status, isJson ? body : text);
          }
          // fallback so UI tetap berfungsi
          setCategories(defaultCategories);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch categories:", err);
        setCategories(defaultCategories);
      });
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    const beritaBaru = {
      judul,
      isi,
      gambar,
      kategori,
      tanggal,
      penulis,
    };

    if (mode === "tambah") {
      const formData = new FormData();
      formData.append("judul", judul);
      formData.append("isi", isi);
      formData.append("kategori", kategori);
      formData.append("tanggal", tanggal);
      formData.append("penulis", penulis);
      if (gambar) formData.append("gambar", gambar);

      fetch(`${API_BASE}/article/home`, {
        method: "POST",
        body: formData,
      })
        .then(async (res) => {
          const ct = res.headers.get("content-type") || "";
          if (ct.includes("application/json")) {
            const body = await res.json();
            return { status: res.status, body, isJson: true };
          }
          const bodyText = await res.text();
          return { status: res.status, bodyText, isJson: false };
        })
        .then(({ status, body, bodyText, isJson }) => {
          if (status >= 200 && status < 300) {
            alert("Berita berhasil ditambah!");
            window.location.href = "/dashboard";
          } else {
            console.error("Create article failed:", isJson ? body : bodyText);
            const message = isJson && body && body.message ? body.message : (typeof bodyText === "string" ? bodyText : "Gagal menambah berita");
            alert(message);
          }
        })
        .catch((err) => {
          console.error("Network or server error when creating article:", err);
          alert("Gagal menambah berita");
        });
    } else {
      console.log("Edit berita:", beritaBaru);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white shadow rounded-lg">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">
        {mode === "tambah" ? "Tambah Berita Baru" : "Edit Berita"}
      </h1>

      <form className="space-y-5" onSubmit={handleSubmit}>
        {/* Judul */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Judul Berita
          </label>
          <input
            type="text"
            value={judul}
            onChange={(e) => setJudul(e.target.value)}
            placeholder="Masukkan judul berita"
            className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-sky-500 focus:outline-none"
          />
        </div>

        {/* Kategori */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Kategori
          </label>
          <select
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
            className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-sky-500 focus:outline-none"
          >
            <option value="">-- Pilih Kategori --</option>
            {displayedCategories.map((cat) => (
              <option key={cat.id || cat.name} value={cat.nama || cat.name || cat.id}>
                {cat.nama || cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Penulis */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Penulis
          </label>
          <input
            type="text"
            value={penulis}
            onChange={(e) => setPenulis(e.target.value)}
            placeholder="Masukkan nama penulis"
            className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-sky-500 focus:outline-none"
          />
        </div>

        {/* Tanggal */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Tanggal
          </label>
          <input
            type="date"
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-sky-500 focus:outline-none"
          />
        </div>

        {/* Isi Berita */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Isi Berita
          </label>
          <textarea
            value={isi}
            onChange={(e) => setIsi(e.target.value)}
            placeholder="Tulis isi berita lengkap..."
            className="w-full border rounded-lg p-2 h-40 focus:ring-2 focus:ring-sky-500 focus:outline-none"
          ></textarea>
        </div>

        {/* Upload Gambar */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Upload Gambar
          </label>
          <input
            type="file"
            onChange={(e) => setGambar(e.target.files[0])}
            className="w-full border rounded-lg p-2 bg-gray-50"
          />
          {mode === "edit" && data.gambar && (
            <p className="text-sm text-gray-500 mt-2">
              Gambar lama:{" "}
              <span className="font-medium">{data.gambar}</span>
            </p>
          )}
        </div>

        {/* Tombol */}
        <div className="flex gap-4">
          <button
            type="submit"
            className="px-6 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600"
          >
            {mode === "tambah" ? "Simpan" : "Update"}
          </button>
          <button
            type="reset"
            className="px-6 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400"
          >
            Reset
          </button>
        </div>
      </form>
    </div>
  );
}