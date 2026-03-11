'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

const API = 'https://saas-api-production-ab2b.up.railway.app'
const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1']
const TIER_LABELS: Record<string, string> = { A: 'Bronz', B: 'Gümüş', C: 'Altın', MASTER: 'Efsane' }
const CEFR_COLORS: Record<string, string> = {
  A1: 'bg-green-900 text-green-300',
  A2: 'bg-blue-900 text-blue-300',
  B1: 'bg-yellow-900 text-yellow-300',
  B2: 'bg-orange-900 text-orange-300',
  C1: 'bg-red-900 text-red-300',
}

interface Word {
  id: number
  word: string
  translation: string
  language: string
  tier: string
  category: string
  cefrLevel: string
}

export default function WordsPage() {
  const [words, setWords]       = useState<Word[]>([])
  const [loading, setLoading]   = useState(true)
  const [saving, setSaving]     = useState<number | null>(null)
  const [filter, setFilter]     = useState({ tier: '', language: '', cefr: '' })
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) { router.push('/login'); return }

    fetch(`${API}/words/all`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => { setWords(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  async function updateCefr(id: number, cefrLevel: string) {
    const token = localStorage.getItem('token')
    setSaving(id)
    try {
      const res = await fetch(`${API}/words/${id}/cefr`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ cefrLevel }),
      })
      if (res.ok) {
        setWords(prev => prev.map(w => w.id === id ? { ...w, cefrLevel } : w))
      }
    } finally {
      setSaving(null)
    }
  }

  const filtered = words.filter(w =>
    (!filter.tier     || w.tier     === filter.tier) &&
    (!filter.language || w.language === filter.language) &&
    (!filter.cefr     || w.cefrLevel === filter.cefr)
  )

  if (loading) return <div className="p-8 text-white">Yükleniyor...</div>

  return (
    <div className="p-8 min-h-screen bg-gray-950 text-white">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => router.push('/dashboard')} className="text-gray-400 hover:text-white">← Geri</button>
        <h1 className="text-2xl font-bold">Kelime Yönetimi</h1>
        <span className="text-gray-500 text-sm">{filtered.length} kelime</span>
      </div>

      {/* Filtreler */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <select
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm"
          value={filter.tier}
          onChange={e => setFilter(f => ({ ...f, tier: e.target.value }))}
        >
          <option value="">Tüm Ligler</option>
          {Object.entries(TIER_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm"
          value={filter.language}
          onChange={e => setFilter(f => ({ ...f, language: e.target.value }))}
        >
          <option value="">Tüm Diller</option>
          <option value="ENGLISH">İngilizce</option>
          <option value="SPANISH">İspanyolca</option>
        </select>
        <select
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm"
          value={filter.cefr}
          onChange={e => setFilter(f => ({ ...f, cefr: e.target.value }))}
        >
          <option value="">Tüm CEFR</option>
          {CEFR_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>

      {/* Tablo */}
      <div className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800">
        <table className="w-full text-sm">
          <thead className="bg-gray-800 text-gray-400">
            <tr>
              <th className="text-left px-4 py-3">Kelime</th>
              <th className="text-left px-4 py-3">Çeviri</th>
              <th className="text-left px-4 py-3">Dil</th>
              <th className="text-left px-4 py-3">Lig</th>
              <th className="text-left px-4 py-3">Kategori</th>
              <th className="text-left px-4 py-3">CEFR</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {filtered.map(word => (
              <tr key={word.id} className="hover:bg-gray-800/50 transition-colors">
                <td className="px-4 py-3 font-mono font-bold text-white">{word.word}</td>
                <td className="px-4 py-3 text-gray-400">{word.translation}</td>
                <td className="px-4 py-3 text-gray-500 text-xs">{word.language}</td>
                <td className="px-4 py-3">
                  <span className="text-xs bg-gray-700 px-2 py-1 rounded">
                    {TIER_LABELS[word.tier] || word.tier}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500 text-xs">{word.category}</td>
                <td className="px-4 py-3">
                  <select
                    value={word.cefrLevel}
                    disabled={saving === word.id}
                    onChange={e => updateCefr(word.id, e.target.value)}
                    className={`text-xs px-2 py-1 rounded font-bold border-0 cursor-pointer ${CEFR_COLORS[word.cefrLevel] || 'bg-gray-700 text-gray-300'} ${saving === word.id ? 'opacity-50' : ''}`}
                  >
                    {CEFR_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
