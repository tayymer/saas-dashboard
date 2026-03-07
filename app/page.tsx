import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-white mb-4">Saas Dashboard</h1>
        <p className="text-gray-400 text-lg mb-8">NestJS + Next.js + PostgreSQL</p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/login"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Giriş Yap
          </Link>
          <Link
            href="/register"
            className="px-6 py-3 border border-gray-600 text-gray-300 rounded-lg hover:border-gray-400"
          >
            Kayıt Ol
          </Link>
        </div>
      </div>
    </div>
  )
}