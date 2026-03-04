'use client'

import { useState } from 'react'

export default function AboutPage() {
  const [count, setCount] = useState(0)

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-blue-500">
        Sayaç: {count}
      </h1>
      <button
        onClick={() => setCount(count + 1)}
        className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg"
      >
        Artır
      </button>
    </div>
  )
}