import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react'

import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {

  const [user, setUser] = useState(null)

  const [loading, setLoading] = useState(true)

  // Restore authentication when the application loads
  useEffect(() => {

    const token = localStorage.getItem('ticketly_token')

    if (!token) {
      setLoading(false)
      return
    }

    async function restoreSession() {
      try {

        const response = await api.get('/api/auth/me')

        setUser(response.data)

        localStorage.setItem(
          'ticketly_user',
          JSON.stringify(response.data)
        )

      } catch (error) {

        localStorage.removeItem('ticketly_token')
        localStorage.removeItem('ticketly_user')

        setUser(null)

      } finally {
        setLoading(false)
      }
    }

    restoreSession()

  }, [])

  // Save authenticated user
  function login(accessToken, userData) {

    localStorage.setItem('ticketly_token', accessToken)

    localStorage.setItem(
      'ticketly_user',
      JSON.stringify(userData)
    )

    setUser(userData)
  }

  // Logout user
  function logout() {

    localStorage.removeItem('ticketly_token')
    localStorage.removeItem('ticketly_user')

    setUser(null)
  }

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    login,
    logout
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {

  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    )
  }

  return context
}