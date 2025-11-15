import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { ThemeProvider } from './contexts/ThemeContext'
import { DataProvider } from './contexts/DataContext'
import { AuthProvider } from './contexts/AuthContext'
import MainLayout from './components/Layout/MainLayout'
import ProtectedRoute from './components/ProtectedRoute'
import Dashboard from './pages/Dashboard'
import UploadData from './pages/UploadData'
import Insights from './pages/Insights'
import ReviewExplorer from './pages/ReviewExplorer'
import Settings from './pages/Settings'
import Profile from './pages/Profile'
import Login from './pages/Login'
import SignUp from './pages/SignUp'

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <Router>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<SignUp />} />
              <Route
                path="/*"
                element={
                  <MainLayout>
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route
                        path="/upload"
                        element={
                          <ProtectedRoute>
                            <UploadData />
                          </ProtectedRoute>
                        }
                      />
                      <Route path="/insights" element={<Insights />} />
                      <Route path="/reviews" element={<ReviewExplorer />} />
                      <Route path="/settings" element={<Settings />} />
                      <Route path="/profile" element={<Profile />} />
                    </Routes>
                  </MainLayout>
                }
              />
            </Routes>
          </Router>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App

