import { useEffect, useState } from 'react'
import { Table, Button, Modal, Form, Select, message, Tag, Space } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { requestsApi, Request, RequestCreate } from '../api/requests'
import { tenantsApi } from '../api/tenants'

export default function Requests({ user }: any) {
  const [requests, setRequests] = useState<Request[]>([])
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
      const approverRole = user.role === 'platform_admin' ? 'platform_admin' : undefined
      const data = await requestsApi.list(undefined, approverRole)
      setRequests(data)
      
      if (user.role === 'platform_admin') {
        const tenantData = await tenantsApi.list()
        setTenants(tenantData)
      }
    } catch (error) {
      message.error('加载申请失败')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (values: any) => {
    try {
      await requestsApi.create({
        ...values,
        applicant_id: user.id,
        tenant_id: values.tenant_id || user.tenant_id,
      })
      message.success('提交申请成功')
      setModalVisible(false)
      form.resetFields()
      loadData()
    } catch (error) {
      message.error('提交申请失败')
    }
  }

  const handleApprove = async (id: string) => {
    try {
      await requestsApi.approve(id)
      message.success('审批通过')
      loadData()
    } catch (error) {
      message.error('审批失败')
    }
  }

  const handleReject = async (id: string) => {
    try {
      await requestsApi.reject(id)
      message.success('已拒绝')
      loadData()
    } catch (error) {
      message.error('操作失败')
    }
  }

  const columns = [
    { title: '申请ID', dataIndex: 'id', key: 'id', width: 200, render: (id: string) => id.slice(0, 8) + '...' },
    { title: '申请人', dataIndex: 'applicant_id', key: 'applicant_id', width: 150, render: (id: string) => id.slice(0, 8) + '...' },
    {
      title: '审批角色',
      dataIndex: 'approver_role',
      key: 'approver_role',
      render: (role: string) => role === 'platform_admin' ? '平台管理员' : '租户管理员',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors: Record<string, string> = {
          submitted: 'orange',
          approved: 'green',
          rejected: 'red',
        }
        const names: Record<string, string> = {
          submitted: '待审批',
          approved: '已通过',
          rejected: '已拒绝',
        }
        return <Tag color={colors[status]}>{names[status]}</Tag>
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Request) => {
        const canApprove = 
          (user.role === 'platform_admin' && record.approver_role === 'platform_admin') ||
          (user.role === 'tenant_admin' && record.approver_role === 'tenant_admin')
        
        return (
          <Space>
            {canApprove && record.status === 'submitted' && (
              <>
                <Button size="small" type="primary" onClick={() => handleApprove(record.id)}>
                  通过
                </Button>
                <Button size="small" danger onClick={() => handleReject(record.id)}>
                  拒绝
                </Button>
              </>
            )}
          </Space>
        )
      },
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h1>申请审批</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)}>
          提交申请
        </Button>
      </div>
      <Table columns={columns} dataSource={requests} rowKey="id" loading={loading} />
      <Modal
        title="提交申请"
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false)
          form.resetFields()
        }}
        onOk={() => form.submit()}
      >
        <Form form={form} onFinish={handleCreate} layout="vertical">
          <Form.Item
            name="approver_role"
            label="申请对象"
            rules={[{ required: true }]}
            initialValue={user.role === 'tenant_user' ? 'tenant_admin' : 'platform_admin'}
          >
            <Select>
              <Select.Option value="platform_admin">平台管理员</Select.Option>
              <Select.Option value="tenant_admin">租户管理员</Select.Option>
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

