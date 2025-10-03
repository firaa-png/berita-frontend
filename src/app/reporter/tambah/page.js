"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function TambahPenggunaPage() {
  const router = useRouter();
  const [nama, setNama] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('reporter');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!nama || !password) {
      setError('Nama dan password wajib diisi');
      return;
    }
    setLoading(true);
    try {
      // backend expects `username`, `password`, `role` (and may accept email)
      const payload = {
        username: username || nama.replace(/\s+/g, '').toLowerCase(),
        password,
        role,
        email: email || undefined,
        nama,
      };

      const res = await fetch(`${API_BASE}/users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const ct = res.headers.get('content-type') || '';
      const body = ct.includes('application/json') ? await res.json() : await res.text();
      if (!res.ok) {
        const msg = body && body.message ? body.message : (typeof body === 'string' ? body : JSON.stringify(body));
        throw new Error(msg || `HTTP ${res.status}`);
      }

      // success -> go back to reporter list
      router.push('/reporter');
    } catch (err) {
      console.error('Failed to create user', err);
      setError(err.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-2xl mx-auto bg-white rounded shadow p-6">
        <h1 className="text-xl font-semibold mb-4">Tambah Pengguna</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="text-red-600">{error}</div>}

          <div>
            <label className="block text-sm font-medium text-gray-700">Nama Lengkap</label>
            <input value={nama} onChange={e => setNama(e.target.value)} className="mt-1 block w-full border rounded px-3 py-2" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Username (opsional)</label>
            <input value={username} onChange={e => setUsername(e.target.value)} className="mt-1 block w-full border rounded px-3 py-2" />
            <p className="text-xs text-gray-500">Jika dikosongkan, akan dibuat otomatis dari nama.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Email (opsional)</label>
            <input value={email} onChange={e => setEmail(e.target.value)} className="mt-1 block w-full border rounded px-3 py-2" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="mt-1 block w-full border rounded px-3 py-2" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Role</label>
            <select value={role} onChange={e => setRole(e.target.value)} className="mt-1 block w-full border rounded px-3 py-2">
              <option value="reporter">Reporter</option>
              <option value="admin">Admin</option>
              <option value="editor">Editor</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <button type="submit" disabled={loading} className="px-4 py-2 bg-sky-500 text-white rounded hover:bg-sky-600">
              {loading ? 'Menyimpan...' : 'Simpan'}
            </button>
            <button type="button" onClick={() => router.push('/reporter')} className="px-4 py-2 border rounded">Batal</button>
          </div>
        </form>
      </div>
    </main>
  );
}

