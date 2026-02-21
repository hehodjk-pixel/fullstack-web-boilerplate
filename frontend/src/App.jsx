import { useState, useEffect } from 'react'

const API = 'http://localhost:8000/api'

function PostCard({ post, onLike }) {
  return (
    <div style={{ border: '1px solid #e1e4e8', borderRadius: 8, padding: 16, marginBottom: 12 }}>
      <h3 style={{ margin: '0 0 8px' }}>{post.title}</h3>
      <p style={{ color: '#586069', marginBottom: 8 }}>{post.content}</p>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#888' }}>
        <span>By <strong>{post.author}</strong></span>
        <button onClick={() => onLike(post.id)} style={{ cursor: 'pointer', border: 'none', background: 'none', color: '#e25555' }}>
          ❤ {post.likes}
        </button>
      </div>
    </div>
  )
}

function RegisterForm({ onRegister }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const handleSubmit = async (e) => {
    e.preventDefault()
    const res = await fetch(`${API}/users`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
    if (res.ok) { const user = await res.json(); onRegister(user) }
  }
  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: 24 }}>
      <h2>Register</h2>
      {['name','email','password'].map(field => (
        <input key={field} type={field === 'password' ? 'password' : 'text'}
          placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
          value={form[field]} onChange={e => setForm({...form, [field]: e.target.value})}
          required style={{ display: 'block', width: '100%', padding: 8, marginBottom: 8, borderRadius: 4, border: '1px solid #ccc' }}
        />
      ))}
      <button type="submit" style={{ padding: '8px 16px', background: '#0366d6', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}>
        Register
      </button>
    </form>
  )
}

export default function App() {
  const [user, setUser] = useState(null)
  const [posts, setPosts] = useState([])
  const [newPost, setNewPost] = useState({ title: '', content: '' })

  const fetchPosts = async () => {
    const res = await fetch(`${API}/posts`)
    if (res.ok) setPosts(await res.json())
  }

  useEffect(() => { fetchPosts() }, [])

  const handlePost = async (e) => {
    e.preventDefault()
    const res = await fetch(`${API}/posts`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newPost, author_email: user.email })
    })
    if (res.ok) { setNewPost({ title: '', content: '' }); fetchPosts() }
  }

  const handleLike = async (id) => {
    await fetch(`${API}/posts/${id}/like`, { method: 'POST' })
    fetchPosts()
  }

  return (
    <div style={{ maxWidth: 680, margin: '40px auto', padding: '0 20px', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ borderBottom: '2px solid #e1e4e8', paddingBottom: 12 }}>Fullstack Boilerplate</h1>

      {!user ? (
        <RegisterForm onRegister={setUser} />
      ) : (
        <>
          <p>Welcome, <strong>{user.name}</strong>! <button onClick={() => setUser(null)} style={{ marginLeft: 8, cursor: 'pointer' }}>Logout</button></p>
          <form onSubmit={handlePost} style={{ marginBottom: 24 }}>
            <h2>New Post</h2>
            <input placeholder="Title" value={newPost.title} onChange={e => setNewPost({...newPost, title: e.target.value})}
              required style={{ display: 'block', width: '100%', padding: 8, marginBottom: 8, borderRadius: 4, border: '1px solid #ccc' }} />
            <textarea placeholder="Content" value={newPost.content} onChange={e => setNewPost({...newPost, content: e.target.value})}
              required rows={3} style={{ display: 'block', width: '100%', padding: 8, marginBottom: 8, borderRadius: 4, border: '1px solid #ccc' }} />
            <button type="submit" style={{ padding: '8px 16px', background: '#28a745', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}>
              Post
            </button>
          </form>
        </>
      )}

      <h2>Posts ({posts.length})</h2>
      {posts.length === 0 ? <p style={{ color: '#888' }}>No posts yet.</p> : posts.map(p => <PostCard key={p.id} post={p} onLike={handleLike} />)}
    </div>
  )
}
