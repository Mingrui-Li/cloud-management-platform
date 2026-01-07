import { useEffect, useState } from 'react'
import { Table, Button, Modal, Form, InputNumber, message, Tag, Space, Input, Select } from 'antd'
import { PlusOutlined, CopyOutlined } from '@ant-design/icons'
import { sshApi, SSHSession } from '../api/ssh'
import { resourcesApi } from '../api/resources'
import dayjs from 'dayjs'

export default function SSH({ user }: any) {
  const [sessions, setSessions] = useState<SSHSession[]>([])
  const [resources, setResources] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [sessionData, resourceData] = await Promise.all([
        sshApi.listSessions(),
        resourcesApi.list(user.tenant_id),
      ])
      setSessions(sessionData)
      setResources(resourceData.filter((r: any) => r.status === 'active'))
    } catch (error) {
      message.error('加载会话失败')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (values: any) => {
    try {
      const session = await sshApi.createSession(values.resource_id, user.id, values.ttl_minutes)
      message.success('创建SSH会话成功')
      setModalVisible(false)
      form.resetFields()
      loadData()
    } catch (error) {
      message.error('创建SSH会话失败')
    }
  }

  const handleCopyToken = (token: string) => {
    navigator.clipboard.writeText(token)
    message.success('Token已复制到剪贴板')
  }

  const columns = [
    {
      title: '资源ID',
      dataIndex: 'resource_id',
      key: 'resource_id',
      render: (id: string) => id.slice(0, 8) + '...',
    },
    {
      title: '用户ID',
      dataIndex: 'user_id',
      key: 'user_id',
      render: (id: string) => id.slice(0, 8) + '...',
    },
    {
      title: 'Token',
      dataIndex: 'token',
      key: 'token',
      render: (token: string) => (
        <Space>
          <Input value={token} readOnly style={{ width: 200 }} />
          <Button
            size="small"
            icon={<CopyOutlined />}
            onClick={() => handleCopyToken(token)}
          >
            复制
          </Button>
        </Space>
      ),
    },
    {
      title: '过期时间',
      dataIndex: 'expires_at',
      key: 'expires_at',
      render: (t: string) => {
        const expired = dayjs(t).isBefore(dayjs())
        return (
          <Tag color={expired ? 'red' : 'green'}>
            {dayjs(t).format('YYYY-MM-DD HH:mm:ss')}
          </Tag>
        )
      },
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>SSH 访问</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)}>
          创建SSH会话
        </Button>
      </div>
      <Table columns={columns} dataSource={sessions} rowKey="id" loading={loading} />
      <Modal
        title="创建SSH会话"
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
        }}
        onOk={() => form.submit()}
      >
        <Form form={form} onFinish={handleCreate} layout="vertical">
          <Form.Item name="resource_id" label="选择资源" rules={[{ required: true }]}>
            <Select placeholder="请选择资源">
              {resources.map((r) => (
                <Select.Option key={r.id} value={r.id}>
                  {r.name} ({r.type === 'compute' ? '通算' : '智算'})
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="ttl_minutes"
            label="有效期(分钟)"
            initialValue={60}
            rules={[{ required: true }]}
          >
            <InputNumber min={1} max={1440} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

