import { createContext, useContext, useState } from 'react'
import { users } from '../data/users'

const AuthContext = createContext(null)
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
        const found = users.find(
          (u) => u.email === email.trim().toLowerCase() && u.password === password
        )

        if (!found) {
          reject(new Error('Invalid email or password'))
          return
        }

        const { password: _password, ...safeUser } = found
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

export function useAuth() {
  return useContext(AuthContext)
}