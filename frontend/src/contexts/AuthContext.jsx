import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

// Predefined users (only existing users who can login)
const USERS = {
  'abhishekhosamani123@gmail.com': {
    email: 'abhishekhosamani123@gmail.com',
    password: '12345678',
    name: 'Abhishek Hosamani',
    role: 'Analyst',
    joinDate: '2024-01-15',
    organization: 'Tech Corp',
  },
  'abhishekhosamani522@gmail.com': {
    email: 'abhishekhosamani522@gmail.com',
    password: '12345678',
    name: 'Abhishek Hosamani',
    role: 'Analyst',
    joinDate: '2024-01-20',
    organization: 'Tech Corp',
  },
  'Gubbii@123': {
    email: 'Gubbii@123',
    password: '12345678',
    name: 'Gubbii',
    role: 'Analyst',
    joinDate: '2024-01-25',
    organization: 'Tech Corp',
  },
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('authUser')
    return saved ? JSON.parse(saved) : null
  })
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!localStorage.getItem('authUser')
  })

  useEffect(() => {
    if (user) {
      localStorage.setItem('authUser', JSON.stringify(user))
      setIsAuthenticated(true)
    } else {
      localStorage.removeItem('authUser')
      setIsAuthenticated(false)
    }
  }, [user])

  const login = (email, password) => {
    const userData = USERS[email]
    if (userData && userData.password === password) {
      setUser(userData)
      return { success: true }
    }
    return { success: false, error: 'User does not exist. Please sign up.' }
  }

  const signup = (email, password) => {
    if (USERS[email]) {
      return { success: false, error: 'User already exists. Please login.' }
    }
    
    // Only allow signup for riteshshetty000@gmail.com
    if (email === 'riteshshetty000@gmail.com' && password === '12345678') {
      const newUser = {
        email: 'riteshshetty000@gmail.com',
        password: '12345678',
        name: 'Ritesh Shetty',
        role: 'Manager',
        joinDate: new Date().toISOString().split('T')[0],
        organization: 'Data Solutions Inc',
      }
      USERS[email] = newUser
      setUser(newUser)
      return { success: true }
    }
    
    return { success: false, error: 'Invalid signup credentials.' }
  }

  const logout = () => {
    setUser(null)
    setIsAuthenticated(false)
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

