import { useState } from 'react'
import axios from 'axios'
import './index.css'

function App() {
  const [url, setUrl] = useState('')
  const [shortUrl, setShortUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setShortUrl('')
    setCopied(false)

    if (!url) return

    setLoading(true)
    try {
      const response = await axios.post('http://localhost:3000/api/shorten', {
        originalUrl: url
      })
      setShortUrl(response.data.shortUrl)
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shortUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="glass-card">
      <h1>LinkShrink</h1>
      <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: '2rem' }}>
        Shorten your links with style
      </p>

      <form onSubmit={handleSubmit} className="input-group">
        <input
          type="url"
          placeholder="Paste your long URL here..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Shrinking...' : 'Shorten URL'}
        </button>
      </form>

      {error && <p className="error-msg">{error}</p>}

      {shortUrl && (
        <div className="result-container">
          <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: 'rgba(255,255,255,0.6)' }}>
            Your shortened URL:
          </p>
          <a href={shortUrl} target="_blank" rel="noopener noreferrer" className="short-url">
            {shortUrl}
          </a>
          <button onClick={copyToClipboard} className="copy-btn">
            {copied ? 'Copied!' : 'Copy to Clipboard'}
          </button>
        </div>
      )}
    </div>
  )
}

export default App
