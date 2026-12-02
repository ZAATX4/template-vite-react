import { useState } from 'react'
import './App.css'

function App() {
  const [message, setMessage] = useState('')
  const [reply, setReply] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim() || loading) return

    setLoading(true)
    setError('')
    setReply('')

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Erro desconhecido')
      }

      setReply(data.reply)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha na requisição.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 600, margin: '2rem auto', padding: '1rem' }}>
      <h1>Chat com DeepSeek</h1>

      <form onSubmit={handleSubmit}>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Digite sua mensagem..."
          rows={4}
          style={{ width: '100%', padding: '0.5rem', fontSize: '1rem' }}
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !message.trim()}
          style={{ marginTop: '0.5rem', padding: '0.5rem 1rem' }}
        >
          {loading ? 'Enviando...' : 'Enviar'}
        </button>
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {reply && (
        <div
          style={{
            marginTop: '1rem',
            padding: '1rem',
            background: '#f0f0f0',
            borderRadius: 8,
          }}
        >
          <strong>Resposta:</strong>
          <p style={{ whiteSpace: 'pre-wrap' }}>{reply}</p>
        </div>
      )}
    </div>
  )
}

export default App