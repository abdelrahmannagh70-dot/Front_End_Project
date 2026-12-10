import { useState } from 'react'
import { getLoginUsers } from '../utils/adminStorage'
import { AuthContext } from './authContext'

const STORAGE_KEY = 'uni-portal-session'

function loadSession() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadSession)

  function login(email, password) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const found = getLoginUsers().find(
          (u) => u.email === email.trim().toLowerCase() && u.password === password
        )

        if (!found) {
          reject(new Error('Invalid email or password'))
          return
        }

        if (found.suspended) {
          reject(new Error('This account is suspended. Please contact the administrator.'))
          return
        }

        const { password: _password, suspended: _suspended, ...safeUser } = found
        localStorage.setItem(STORAGE_KEY, JSON.stringify(safeUser))
        setUser(safeUser)
        resolve(safeUser)
      }, 700)
    })
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}