'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'

const API = 'https://saas-api-production-ab2b.up.railway.app'
const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1']
const CEFR_COLORS: Record<string, string> = {
  A1: 'bg-green-900 text-green-300',
  A2: 'bg-blue-900 text-blue-300',
  B1: 'bg-yellow-900 text-yellow-300',
  B2: 'bg-orange-900 text-orange-300',
  C1: 'bg-red-900 text-red-300',
}

interface WordStats {
  correctCount: number
  totalCount: number
  avgResponseTime: number
}

interface Word {
  id: number
  word: string
  translation: string
  language: string
  cefrLevel: string
  isActive: boolean
  frequencyRank: number
  category: string
  createdAt: string
  stats: WordStats | null
}

interface WordsResponse {
  words: Word[]
  total: number
  page: number
  limit: number
  totalPages: number
}

interface StatsSummary {
  total: number
  byLanguage: { language: string; _count: number }[]
  byCefr: { cefrLevel: string; _count: number }[]
}

interface ImportResult {
  created: number
  skipped: number
  errors: string[]
}

export default function WordsPage() {
  const [data, setData]                   = useState<WordsResponse | null>(null)
  const [loading, setLoading]             = useState(true)
  const [toggling, setToggling]           = useState<number | null>(null)
  const [stats, setStats]                 = useState<StatsSummary | null>(null)
  const [page, setPage]                   = useState(1)
  const [filters, setFilters]             = useState({
    language: '',
    cefrLevel: '',
    isActive: '',
    search: '',
  })
  const [csvText, setCsvText]             = useState('')
  const [importing, setImporting]         = useState(false)
  const [importResult, setImportResult]   = useState<ImportResult | null>(null)
  const router = useRouter()

  const getToken = () => localStorage.getItem('token')

  const fetchWords = useCallback(async (pg = page) => {
    const token = getToken()
    if (!token) { router.push('/login'); return }
    setLoading(true)
    const params = new URLSearchParams({ page: String(pg), limit: '50' })
    if (filters.language)  params.set('language', filters.language)
    if (filters.cefrLevel) params.set('cefrLevel', filters.cefrLevel)
    if (filters.isActive)  params.set('isActive', filters.isActive)
    if (filters.search)    params.set('search', filters.search)

    try {
      const res = await fetch(`${API}/words/all?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const json = await res.json()
      setData(json)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [filters, page])

  const fetchStats = useCallback(async () => {
    const token = getToken()
    if (!token) return
    try {
      const res = await fetch(`${API}/words/stats-summary`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setStats(await res.json())
    } catch (e) { console.error(e) }
  }, [])

  useEffect(() => {
    const token = getToken()
    if (!token) { router.push('/login'); return }
    fetchWords(page)
    fetchStats()
  }, [page, filters])

  async function toggleActive(id: number, current: boolean) {
    const token = getToken()
    setToggling(id)
    try {
      const res = await fetch(`${API}/words/${id}/active`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isActive: !current }),
      })
      if (res.ok) {
        setData(prev => prev
          ? { ...prev, words: prev.words.map(w => w.id === id ? { ...w, isActive: !current } : w) }
          : prev
        )
      }
    } finally {
      setToggling(null)
    }
  }

  async function handleImport() {
    const token = getToken()
    if (!csvText.trim()) return
    setImporting(true)
    setImportResult(null)
    try {
      const lines = csvText.trim().split('\n').filter(l => l.trim())
      const words = lines.map(line => {
        const [word, translation, language, cefrLevel, category, frequencyRank] = line.split(',').map(s => s.trim())
        return {
          word,
          translation,
          language,
          cefrLevel,
          category: category || 'general',
          frequencyRank: frequencyRank ? parseInt(frequencyRank) : 999,
        }
      }).filter(w => w.word && w.translation && w.language && w.cefrLevel)

      const res = await fetch(`${API}/words/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ words }),
      })
      const result: ImportResult = await res.json()
      setImportResult(result)
      if (result.created > 0) {
        fetchWords(1)
        fetchStats()
        setPage(1)
      }
    } catch (e) {
      console.error(e)
      setImportResult({ created: 0, skipped: 0, errors: ['Import failed'] })
    } finally {
      setImporting(false)
    }
  }

  function correctRate(s: WordStats | null) {
    if (!s || s.totalCount === 0) return null
    return Math.round((s.correctCount / s.totalCount) * 100)
  }

  return (
    <div className="p-6 min-h-screen bg-gray-950 text-white">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => router.push('/dashboard')} className="text-gray-400 hover:text-white">← Geri</button>
        <h1 className="text-2xl font-bold">Kelime Yönetimi</h1>
        {data && <span className="text-gray-500 text-sm">{data.total} kelime toplam</span>}
      </div>

      {/* Stats Summary Bar */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <div className="text-3xl font-black text-white">{stats.total}</div>
            <div className="text-gray-400 text-xs mt-1">Toplam Kelime</div>
          </div>
          {stats.byLanguage.map(l => (
            <div key={l.language} className="bg-gray-900 rounded-xl p-4 border border-gray-800">
              <div className="text-3xl font-black text-blue-400">{l._count}</div>
              <div className="text-gray-400 text-xs mt-1">{l.language === 'ENGLISH' ? 'İngilizce' : 'İspanyolca'}</div>
            </div>
          ))}
          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 col-span-2 md:col-span-1">
            <div className="text-xs text-gray-400 mb-1">CEFR Dağılımı</div>
            <div className="flex flex-wrap gap-1">
              {stats.byCefr.map(c => (
                <span key={c.cefrLevel} className={`text-xs px-2 py-0.5 rounded font-bold ${CEFR_COLORS[c.cefrLevel] || 'bg-gray-700 text-gray-300'}`}>
                  {c.cefrLevel}: {c._count}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-3 mb-4 flex-wrap items-end">
        <select
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm"
          value={filters.language}
          onChange={e => { setFilters(f => ({ ...f, language: e.target.value })); setPage(1) }}
        >
          <option value="">Tüm Diller</option>
          <option value="ENGLISH">İngilizce</option>
          <option value="SPANISH">İspanyolca</option>
        </select>
        <select
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm"
          value={filters.cefrLevel}
          onChange={e => { setFilters(f => ({ ...f, cefrLevel: e.target.value })); setPage(1) }}
        >
          <option value="">Tüm CEFR</option>
          {CEFR_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
        <select
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm"
          value={filters.isActive}
          onChange={e => { setFilters(f => ({ ...f, isActive: e.target.value })); setPage(1) }}
        >
          <option value="">Tümü</option>
          <option value="true">Aktif</option>
          <option value="false">Pasif</option>
        </select>
        <input
          type="text"
          placeholder="Kelime ara..."
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm flex-1 min-w-32"
          value={filters.search}
          onChange={e => { setFilters(f => ({ ...f, search: e.target.value })); setPage(1) }}
        />
      </div>

      {/* Words Table */}
      {loading ? (
        <div className="p-8 text-gray-400 text-center">Yükleniyor...</div>
      ) : (
        <>
          <div className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800 mb-4">
            <table className="w-full text-sm">
              <thead className="bg-gray-800 text-gray-400">
                <tr>
                  <th className="text-left px-4 py-3">Kelime</th>
                  <th className="text-left px-4 py-3">Çeviri</th>
                  <th className="text-left px-4 py-3">Dil</th>
                  <th className="text-left px-4 py-3">CEFR</th>
                  <th className="text-left px-4 py-3">Sıklık</th>
                  <th className="text-left px-4 py-3">Kategori</th>
                  <th className="text-left px-4 py-3">Doğruluk</th>
                  <th className="text-left px-4 py-3">Durum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {data?.words.map(word => {
                  const rate = correctRate(word.stats)
                  return (
                    <tr key={word.id} className={`hover:bg-gray-800/50 transition-colors ${!word.isActive ? 'opacity-40' : ''}`}>
                      <td className="px-4 py-3 font-mono font-bold text-white">{word.word}</td>
                      <td className="px-4 py-3 text-gray-400">{word.translation}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{word.language === 'ENGLISH' ? 'EN' : 'ES'}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-1 rounded font-bold ${CEFR_COLORS[word.cefrLevel] || 'bg-gray-700 text-gray-300'}`}>
                          {word.cefrLevel}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs tabular-nums">{word.frequencyRank}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{word.category}</td>
                      <td className="px-4 py-3 text-xs tabular-nums">
                        {rate !== null ? (
                          <span className={rate >= 70 ? 'text-green-400' : rate >= 40 ? 'text-yellow-400' : 'text-red-400'}>
                            {rate}% ({word.stats?.totalCount})
                          </span>
                        ) : (
                          <span className="text-gray-600">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => toggleActive(word.id, word.isActive)}
                          disabled={toggling === word.id}
                          className={`text-xs px-3 py-1 rounded font-semibold transition-colors ${
                            word.isActive
                              ? 'bg-green-900 text-green-300 hover:bg-red-900 hover:text-red-300'
                              : 'bg-gray-700 text-gray-400 hover:bg-green-900 hover:text-green-300'
                          } ${toggling === word.id ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                        >
                          {toggling === word.id ? '...' : word.isActive ? 'Aktif' : 'Pasif'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="flex items-center gap-2 mb-8">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 bg-gray-800 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-700"
              >
                ← Önceki
              </button>
              <span className="text-gray-400 text-sm">
                Sayfa {data.page} / {data.totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
                disabled={page === data.totalPages}
                className="px-3 py-1.5 bg-gray-800 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-700"
              >
                Sonraki →
              </button>
            </div>
          )}
        </>
      )}

      {/* CSV Import */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 mt-2">
        <h2 className="text-lg font-bold mb-1">CSV Kelime İçe Aktarma</h2>
        <p className="text-gray-500 text-xs mb-3">
          Format: <code className="bg-gray-800 px-1 py-0.5 rounded">word,translation,language,cefrLevel,category,frequencyRank</code>
          &nbsp;— örn: <code className="bg-gray-800 px-1 py-0.5 rounded">apple,elma,ENGLISH,A1,food,1</code>
        </p>
        <textarea
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm font-mono text-gray-200 resize-y min-h-32 mb-3 focus:outline-none focus:border-blue-500"
          placeholder="apple,elma,ENGLISH,A1,food,1&#10;book,kitap,ENGLISH,A1,education,2&#10;..."
          value={csvText}
          onChange={e => setCsvText(e.target.value)}
        />
        <div className="flex items-center gap-3">
          <button
            onClick={handleImport}
            disabled={importing || !csvText.trim()}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-sm font-semibold transition-colors"
          >
            {importing ? 'İçe aktarılıyor...' : 'İçe Aktar'}
          </button>
          {csvText && (
            <span className="text-gray-500 text-xs">
              {csvText.trim().split('\n').filter(l => l.trim()).length} satır
            </span>
          )}
        </div>

        {importResult && (
          <div className="mt-4 p-4 bg-gray-800 rounded-lg">
            <div className="flex gap-4 mb-2">
              <span className="text-green-400 font-semibold">{importResult.created} eklendi</span>
              <span className="text-yellow-400 font-semibold">{importResult.skipped} atlandı</span>
            </div>
            {importResult.errors.length > 0 && (
              <div className="mt-2">
                <div className="text-red-400 text-xs font-semibold mb-1">Hatalar:</div>
                <ul className="text-red-300 text-xs space-y-0.5 max-h-32 overflow-y-auto">
                  {importResult.errors.map((err, i) => <li key={i}>{err}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
