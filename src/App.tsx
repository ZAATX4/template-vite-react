import { useState } from 'react'
import './App.css'
import { useEffect, useRef } from 'react'

type Message = { role: 'user' | 'assistant'; content: string}

function App() {
  const bottomRef = useRef<HTMLDivElement>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
  bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
}, [messages, loading])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMsg: Message = { role: 'user', content: input.trim() }
    const nextMessages = [...messages, userMsg]

    setMessages(nextMessages)
    setInput('')
    setLoading(true)
    setError('')

    

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages }),
      })

      const text = await res.text()
      if (!text) throw new Error(`Servidor respondeu ${res.status} com corpo vazio`)

        const data = JSON.parse(text)
        if (!res.ok) throw new Error(data.error || `Erro HTTP ${res.status}`)

          setMessages([...nextMessages, { role: 'assistant', content: data.reply }])

      if (!res.ok) {
        throw new Error(data.error || 'Erro desconhecido')
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha na requisição.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="chat">
      <h1>Chat com DeepSeek</h1>
      <div ref={bottomRef} />
      <div className="messages">
        {messages.length === 0 && (
          <p className="empty">Envie uma mensagem para começar.</p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role}`}>
            {m.content}
          </div>
        ))}
        {loading && <div className="bubble assistant typing">...</div>}
      </div>

      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Digite sua mensagem..."
        rows={3}
        disabled={loading}
        />
        <button type="submit" disabled={loading || !input.trim()}>
          {loading ? 'Enviando...' : 'Enviar'}
        </button>
      </form>
    </div>
  )
}

export default App