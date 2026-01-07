import { useEffect, useState } from 'react'
import { Table, Button, Modal, Form, Input, InputNumber, message, Space } from 'antd'
import { PlusOutlined, EditOutlined } from '@ant-design/icons'
import { tenantsApi, Tenant, TenantCreate } from '../api/tenants'

export default function Tenants({ user }: any) {
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [quotaModalVisible, setQuotaModalVisible] = useState(false)
  const [selectedTenant, setSelectedTenant] = useState<string | null>(null)
  const [form] = Form.useForm()
  const [quotaForm] = Form.useForm()

  useEffect(() => {
    if (user.role === 'platform_admin') {
      loadData()
    }
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const data = await tenantsApi.list()
      setTenants(data)
    } catch (error) {
      message.error('加载租户失败')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (values: TenantCreate) => {
    try {
      await tenantsApi.create(values)
      message.success('创建租户成功')
      setModalVisible(false)
      form.resetFields()
      loadData()
    } catch (error) {
      message.error('创建租户失败')
    }
  }

  const handleUpdateQuota = async (values: any) => {
    if (!selectedTenant) return
    try {
      await tenantsApi.updateQuota(selectedTenant, values)
      message.success('更新配额成功')
      setQuotaModalVisible(false)
      quotaForm.resetFields()
      setSelectedTenant(null)
      loadData()
    } catch (error) {
      message.error('更新配额失败')
    }
  }

  const openQuotaModal = (tenant: Tenant) => {
    setSelectedTenant(tenant.id)
    quotaForm.setFieldsValue(tenant.quota || {})
    setQuotaModalVisible(true)
  }

  const columns = [
    { title: '租户ID', dataIndex: 'id', key: 'id' },
    { title: '租户名称', dataIndex: 'name', key: 'name' },
    {
      title: '配额',
      key: 'quota',
      render: (_: any, record: Tenant) => (
        <div>
          {record.quota ? (
            <div>
              CPU: {record.quota.cpu || 0} | GPU: {record.quota.gpu_card || 0} | 
              内存: {record.quota.memory_gb || 0}GB | 存储: {record.quota.storage_gb || 0}GB
            </div>
          ) : (
            <span>未设置</span>
          )}
        </div>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Tenant) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openQuotaModal(record)}>
            设置配额
          </Button>
        </Space>
      ),
    },
  ]

  if (user.role !== 'platform_admin') {
    return <div>无权限访问</div>
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>租户管理</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)}>
          创建租户
        </Button>
      </div>
      <Table columns={columns} dataSource={tenants} rowKey="id" loading={loading} />
      <Modal
        title="创建租户"
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
        }}
        onOk={() => form.submit()}
      >
        <Form form={form} onFinish={handleCreate} layout="vertical">
          <Form.Item name="name" label="租户名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        title="设置配额"
        open={quotaModalVisible}
        onCancel={() => {
          setQuotaModalVisible(false)
          quotaForm.resetFields()
          setSelectedTenant(null)
        }}
        onOk={() => quotaForm.submit()}
      >
        <Form form={quotaForm} onFinish={handleUpdateQuota} layout="vertical">
          <Form.Item name="cpu" label="CPU核心数">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="gpu_card" label="GPU卡数">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="memory_gb" label="内存(GB)">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="storage_gb" label="存储(GB)">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

