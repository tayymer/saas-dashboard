'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }

    fetch('https://saas-api-production-ab2b.up.railway.app/users/me', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setUser(data))
  }, [])

  function handleLogout() {
    localStorage.removeItem('token')
    router.push('/login')
  }

  if (!user) return <div className="p-8 text-white">Yükleniyor...</div>

  return (
    <div className="p-8">
      <div className="bg-gray-900 p-6 rounded-xl max-w-md">
        <h1 className="text-2xl font-bold text-white mb-4">Dashboard</h1>
        <p className="text-gray-400">Hoşgeldin, <span className="text-blue-400 font-bold">{user.name}</span></p>
        <p className="text-gray-400">{user.email}</p>
        <p className="text-gray-500 text-sm mt-2">Rol: {user.role}</p>
        <button
          onClick={handleLogout}
          className="mt-6 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
        >
          Çıkış Yap
        </button>
      </div>
    </div>
  )
}