'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('admin');
  const router = useRouter();

  const handleLogin = (e) => {
    e.preventDefault();
    if (!username || !password) {
      alert('Isi username dan password untuk login.');
      return;
    }

    (async () => {
      try {
        const res = await fetch(`${API_BASE}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password }),
        });
        const ct = res.headers.get('content-type') || '';
        const body = ct.includes('application/json') ? await res.json() : { message: await res.text() };
        if (!res.ok) {
          alert(body.message || `Login failed: ${res.status}`);
          return;
        }

        // Expect backend to return user info and optionally a token and role
        const user = body.user || body.data || null;
        const token = body.token || 'dev-token';
        const userRole = (user && user.role) || role;

        localStorage.setItem('role', userRole);
        localStorage.setItem('username', (user && user.username) || username);
        localStorage.setItem('token', token);

        if (userRole === 'reporter') router.push('/reporter');
        else router.push('/dashboard');
      } catch (err) {
        console.error('Login request failed', err);
        alert('Gagal menghubungi server: ' + (err.message || err));
      }
    })();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-sky-50 px-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-md p-8 border border-sky-100">
        <div className="text-center mb-6">
          <div className="text-4xl"></div>
          <h1 className="text-2xl font-semibold text-sky-600 mt-2">Selamat Datang</h1>
          <p className="text-sm text-gray-500"></p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Role</label>
            <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full px-4 py-2 border border-sky-200 rounded-xl bg-sky-50 text-gray-700 focus:ring-2 focus:ring-sky-400 focus:outline-none">
              <option value="admin">Admin</option>
              <option value="reporter">Reporter</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-1">Username</label>
            <input
              type="text"
              placeholder="username"
              className="w-full px-4 py-2 border border-sky-200 rounded-xl bg-sky-50 text-gray-700 focus:ring-2 focus:ring-sky-400 focus:outline-none"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              className="w-full px-4 py-2 border border-sky-200 rounded-xl bg-sky-50 text-gray-700 focus:ring-2 focus:ring-sky-400 focus:outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-sky-500 hover:bg-sky-600 text-white font-medium py-2 rounded-xl transition duration-300"
          >
            Masuk Sekarang
          </button>
        </form>

      
      </div>
    </div>
  );
}
