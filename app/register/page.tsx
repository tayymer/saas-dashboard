'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()

  async function handleRegister() {
    const res = await fetch('https://saas-api-production-ab2b.up.railway.app/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    })

    const data = await res.json()

    if (data.userId) {
      router.push('/login')
    } else {
      setError(data.message || 'Bir hata oluştu')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-gray-900 p-8 rounded-xl w-96">
        <h1 className="text-2xl font-bold text-white mb-6">Kayıt Ol</h1>

        <input
          type="text"
          placeholder="İsim"
          value={name}
          onChange={e => setName(e.target.value)}
          className="w-full p-3 mb-4 bg-gray-800 text-white rounded-lg"
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          className="w-full p-3 mb-4 bg-gray-800 text-white rounded-lg"
        />

        <input
          type="password"
          placeholder="Şifre"
          value={password}
          onChange={e => setPassword(e.target.value)}
          className="w-full p-3 mb-4 bg-gray-800 text-white rounded-lg"
        />

        {error && <p className="text-red-400 mb-4">{error}</p>}

        <button
          onClick={handleRegister}
          className="w-full p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Kayıt Ol
        </button>

        <p className="text-gray-400 mt-4 text-center">
          Hesabın var mı?{' '}
          <Link href="/login" className="text-blue-400 hover:text-blue-300">
            Giriş Yap
          </Link>
        </p>
      </div>
    </div>
  )
}