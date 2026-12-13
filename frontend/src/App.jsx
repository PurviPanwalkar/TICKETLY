import { BrowserRouter, Routes, Route } from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'

import Navbar from './components/Navbar'
import Footer from './components/Footer'

import Home from './pages/Home'
import Explore from './pages/Explore'
import Login from './pages/Login'
import Register from './pages/Register'

import Profile from './pages/Profile'
import ProtectedRoute from './components/ProtectedRoute'
import MyBookings from './pages/MyBookings'
import AdminDashboard from './pages/AdminDashboard'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[#0b0d19] text-white">

          <Navbar />

          <Routes>

            <Route path="/" element={<Home />} />

            <Route path="/explore" element={<Explore />} />

            <Route path="/login" element={<Login />} />

            <Route path="/register" element={<Register />} />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            <Route
              path="/my-bookings"
              element={
                <ProtectedRoute>
                  <MyBookings />
                </ProtectedRoute>
              }
            />

            {/* ADMIN DASHBOARD */}

            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            {/* 404 PAGE */}

            <Route
              path="*"
              element={
                <main className="flex min-h-[70vh] flex-col items-center justify-center">
                  <h1 className="text-5xl font-extrabold">404</h1>

                  <p className="mt-4 text-gray-400">
                    Page not found
                  </p>
                </main>
              }
            />

          </Routes>

          <Footer />

        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App