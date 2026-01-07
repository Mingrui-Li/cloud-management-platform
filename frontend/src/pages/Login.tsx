import { useState } from 'react'
import { Form, Input, Button, Card, message } from 'antd'
import { UserOutlined } from '@ant-design/icons'
import { authApi } from '../api/auth'

interface LoginProps {
  onLogin: (userData: any) => void
}

export default function Login({ onLogin }: LoginProps) {
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (values: any) => {
    setLoading(true)
    try {
      const data = await authApi.login({ username: values.username })
      onLogin(data)
      message.success('登录成功')
    } catch (error: any) {
      message.error(error.response?.data?.detail || '登录失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f0f2f5' }}>
      <Card style={{ width: 400 }}>
        <h1 style={{ textAlign: 'center', marginBottom: 24 }}>云资源管理平台</h1>
        <Form onFinish={handleSubmit} layout="vertical">
          <Form.Item name="username" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input prefix={<UserOutlined />} placeholder="用户名" size="large" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block size="large">
              登录
            </Button>
          </Form.Item>
          <div style={{ color: '#999', fontSize: '12px', textAlign: 'center' }}>
            演示账号: platform-admin / tenant-admin / tenant-user
          </div>
        </Form>
      </Card>
    </div>
  )
}

