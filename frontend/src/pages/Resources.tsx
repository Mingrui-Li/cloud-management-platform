import { useEffect, useState } from 'react'
import { Table, Button, Modal, Form, Input, Select, message, Tag, Space, Popconfirm } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { resourcesApi, Resource, ResourceCreate } from '../api/resources'
import { tenantsApi } from '../api/tenants'

export default function Resources({ user }: any) {
  const [resources, setResources] = useState<Resource[]>([])
  const [tenants, setTenants] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [resData, tenantData] = await Promise.all([
        resourcesApi.list(user.tenant_id),
        tenantsApi.list(),
      ])
      setResources(resData)
      setTenants(tenantData)
    } catch (error) {
      message.error('加载资源失败')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (values: any) => {
    try {
      await resourcesApi.create({
        ...values,
        owner_user_id: user.id,
        tenant_id: values.tenant_id || user.tenant_id,
      })
      message.success('创建资源成功')
      setModalVisible(false)
      form.resetFields()
      loadData()
    } catch (error) {
      message.error('创建资源失败')
    }
  }

  const handleRecycle = async (id: string) => {
    try {
      await resourcesApi.updateStatus(id, 'recycled')
      message.success('资源已回收')
      loadData()
    } catch (error) {
      message.error('回收资源失败')
    }
  }

  const columns = [
    { title: '资源名称', dataIndex: 'name', key: 'name' },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (t: string) => <Tag>{t === 'compute' ? '通算' : '智算'}</Tag>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors: Record<string, string> = {
          active: 'green',
          pending: 'orange',
          recycled: 'red',
        }
        const names: Record<string, string> = {
          active: '运行中',
          pending: '待激活',
          recycled: '已回收',
        }
        return <Tag color={colors[status]}>{names[status]}</Tag>
      },
    },
    { title: '过期时间', dataIndex: 'expires_at', key: 'expires_at', render: (t: string) => t || '-' },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Resource) => (
        <Space>
          {record.status === 'active' && (
            <Popconfirm title="确定要回收此资源吗？" onConfirm={() => handleRecycle(record.id)}>
              <Button size="small" danger>回收</Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>资源管理</h1>
        {(user.role === 'platform_admin' || user.role === 'tenant_admin') && (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)}>
            创建资源
          </Button>
        )}
      </div>
      <Table
        columns={columns}
        dataSource={resources}
        rowKey="id"
        loading={loading}
      />
      <Modal
        title="创建资源"
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
        }}
        onOk={() => form.submit()}
      >
        <Form form={form} onFinish={handleCreate} layout="vertical">
          <Form.Item name="name" label="资源名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="type" label="资源类型" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="compute">通算</Select.Option>
              <Select.Option value="ai">智算</Select.Option>
            </Select>
          </Form.Item>
          {user.role === 'platform_admin' && (
            <Form.Item name="tenant_id" label="所属租户" rules={[{ required: true }]}>
              <Select>
                {tenants.map((t) => (
                  <Select.Option key={t.id} value={t.id}>{t.name}</Select.Option>
                ))}
              </Select>
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  )
}

