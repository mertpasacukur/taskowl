/**
 * TaskOwl App
 * Kişisel İş Takip Uygulaması
 */

import { useState, useEffect } from 'react'
import { Dashboard } from './pages/Dashboard'
import { Header } from './components/Header'
import { healthCheck } from './utils/api'

function App() {
  const [isLoading, setIsLoading] = useState(true)
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const ok = await healthCheck()
        setIsConnected(ok)
        if (!ok) {
          setError('Backend bağlantısı kurulamadı')
        }
      } catch (err) {
        setError('Sunucuya ulaşılamıyor')
        setIsConnected(false)
      } finally {
        setIsLoading(false)
      }
    }

    checkConnection()
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🦉</div>
          <div className="text-xl text-gray-400">TaskOwl yükleniyor...</div>
        </div>
      </div>
    )
  }

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="text-center max-w-md px-4">
          <div className="text-6xl mb-4">🦉</div>
          <h1 className="text-2xl font-bold text-white mb-2">Bağlantı Hatası</h1>
          <p className="text-gray-400 mb-6">{error}</p>
          <div className="bg-gray-800 rounded-lg p-4 text-left text-sm text-gray-300">
            <p className="mb-2">Backend'i başlatmak için:</p>
            <code className="block bg-gray-900 p-2 rounded text-green-400">
              cd taskowl/backend && npm run dev
            </code>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="mt-6 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
          >
            Tekrar Dene
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <Header />
      <main className="container mx-auto px-4 py-6">
        <Dashboard />
      </main>
      
      {/* Footer */}
      <footer className="text-center text-gray-600 text-sm py-6">
        <p>🦉 TaskOwl - İşlerini takip et, hayatını düzenle</p>
      </footer>
    </div>
  )
}

export default App
