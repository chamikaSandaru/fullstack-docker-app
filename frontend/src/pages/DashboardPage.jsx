import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { api } from '../api/client'

export default function DashboardPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'

  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Add user form (admin only)
  const [newName, setNewName] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newRole, setNewRole] = useState('user')

  // Edit state
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [editPassword, setEditPassword] = useState('')
  const [editRole, setEditRole] = useState('user')

  useEffect(() => { fetchUsers() }, [])

  async function fetchUsers() {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get('/users')
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setUsers(await res.json())
    } catch (err) {
      setError('Failed to load users.')
    } finally {
      setLoading(false)
    }
  }

  async function handleAddUser(e) {
    e.preventDefault()
    setError(null)
    try {
      const res = await api.post('/users', {
        name: newName.trim(),
        email: newEmail.trim(),
        password: newPassword,
        role: newRole,
      })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || `HTTP ${res.status}`)
      }
      setNewName(''); setNewEmail(''); setNewPassword(''); setNewRole('user')
      await fetchUsers()
    } catch (err) {
      setError(err.message)
    }
  }

  function startEditing(u) {
    setEditingId(u.id)
    setEditName(u.name)
    setEditEmail(u.email)
    setEditPassword('')
    setEditRole(u.role)
  }

  function cancelEditing() {
    setEditingId(null)
    setEditName(''); setEditEmail(''); setEditPassword(''); setEditRole('user')
  }

  async function handleUpdateUser(e) {
    e.preventDefault()
    setError(null)
    const body = { name: editName.trim(), email: editEmail.trim(), role: editRole }
    if (editPassword) body.password = editPassword
    try {
      const res = await api.put(`/users/${editingId}`, body)
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || `HTTP ${res.status}`)
      }
      cancelEditing()
      await fetchUsers()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDeleteUser(id) {
    setError(null)
    try {
      const res = await api.delete(`/users/${id}`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      await fetchUsers()
    } catch {
      setError('Failed to delete user.')
    }
  }

  return (
    <>
      <section id="center">
        <h1>{isAdmin ? 'User Management' : 'My Profile'}</h1>
        <p>{isAdmin ? 'Manage all registered users' : 'View and update your account'}</p>

        {isAdmin && (
          <form className="user-form add-user-form" onSubmit={handleAddUser}>
            <input className="user-input" placeholder="Name" value={newName}
              onChange={(e) => setNewName(e.target.value)} required />
            <input className="user-input" type="email" placeholder="Email" value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)} required />
            <input className="user-input" type="password" placeholder="Password" value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)} required />
            <select className="user-input role-select" value={newRole}
              onChange={(e) => setNewRole(e.target.value)}>
              <option value="user">user</option>
              <option value="admin">admin</option>
            </select>
            <button type="submit" className="btn-add">Add User</button>
          </form>
        )}

        {error && <p className="error-msg">{error}</p>}
      </section>

      <div className="ticks"></div>

      <section id="user-list">
        <h2>{isAdmin ? 'All Users' : 'Your Account'}</h2>

        {loading ? (
          <p className="status-msg">Loading...</p>
        ) : (
          <ul className="users">
            {users.map((u) => (
              <li key={u.id} className="user-item">
                {editingId === u.id ? (
                  <form className="edit-form" onSubmit={handleUpdateUser}>
                    <input className="user-input" value={editName} placeholder="Name"
                      onChange={(e) => setEditName(e.target.value)} required autoFocus />
                    <input className="user-input" type="email" value={editEmail} placeholder="Email"
                      onChange={(e) => setEditEmail(e.target.value)} required />
                    <input className="user-input" type="password" value={editPassword}
                      placeholder="New password (optional)"
                      onChange={(e) => setEditPassword(e.target.value)} />
                    {isAdmin && (
                      <select className="user-input role-select" value={editRole}
                        onChange={(e) => setEditRole(e.target.value)}>
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    )}
                    <div className="edit-actions">
                      <button type="submit" className="btn-save">Save</button>
                      <button type="button" className="btn-cancel" onClick={cancelEditing}>Cancel</button>
                    </div>
                  </form>
                ) : (
                  <>
                    <span className="user-name">
                      {u.name}
                      <span className="user-email"> — {u.email}</span>
                      {isAdmin && <span className="user-role-badge">{u.role}</span>}
                    </span>
                    <div className="user-actions">
                      <button className="btn-edit" onClick={() => startEditing(u)}>Edit</button>
                      {isAdmin && (
                        <button className="btn-delete" onClick={() => handleDeleteUser(u.id)}>Delete</button>
                      )}
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}
