import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Layout, message } from 'antd'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Resources from './pages/Resources'
import Tenants from './pages/Tenants'
import Requests from './pages/Requests'
import Billing from './pages/Billing'
import Reports from './pages/Reports'
import SSH from './pages/SSH'
import Sidebar from './components/Sidebar'
import Header from './components/Header'

const { Content } = Layout

function App() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')
    if (token && savedUser) {
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  const handleLogin = (userData: any) => {
    setUser(userData.user)
    localStorage.setItem('token', userData.token)
    localStorage.setItem('user', JSON.stringify(userData.user))
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    message.success('已退出登录')
  }

  if (loading) {
    return <div>加载中...</div>
  }

  if (!user) {
    return <Login onLogin={handleLogin} />
  }

  return (
    <BrowserRouter>
      <Layout style={{ minHeight: '100vh' }}>
        <Sidebar user={user} />
        <Layout>
          <Header user={user} onLogout={handleLogout} />
          <Content style={{ margin: '24px', background: '#fff', padding: '24px' }}>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard user={user} />} />
              <Route path="/resources" element={<Resources user={user} />} />
              <Route path="/tenants" element={<Tenants user={user} />} />
              <Route path="/requests" element={<Requests user={user} />} />
              <Route path="/billing" element={<Billing user={user} />} />
              <Route path="/reports" element={<Reports user={user} />} />
              <Route path="/ssh" element={<SSH user={user} />} />
            </Routes>
          </Content>
        </Layout>
      </Layout>
    </BrowserRouter>
  )
}

export default App

