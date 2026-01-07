import { useEffect, useState } from 'react'
import { Row, Col, Card, Statistic, Table, Tag } from 'antd'
import { CloudOutlined, TeamOutlined, DollarOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { resourcesApi } from '../api/resources'
import { tenantsApi } from '../api/tenants'
import { billingApi } from '../api/billing'
import { reportsApi } from '../api/reports'

export default function Dashboard({ user }: any) {
  const [stats, setStats] = useState({
    resources: 0,
    tenants: 0,
    totalCost: 0,
    activeRequests: 0,
  })
  const [recentResources, setRecentResources] = useState([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [resources, tenants, costReport] = await Promise.all([
        resourcesApi.list(),
        tenantsApi.list(),
        reportsApi.cost(),
      ])

      setStats({
        resources: resources.length,
        tenants: tenants.length,
        totalCost: Object.values(costReport).reduce((a: number, b: number) => a + b, 0),
        activeRequests: 0,
      })

      setRecentResources(resources.slice(0, 5) as any)
    } catch (error) {
      console.error('加载数据失败:', error)
    }
  }

  const columns = [
    { title: '资源名称', dataIndex: 'name', key: 'name' },
    { title: '类型', dataIndex: 'type', key: 'type', render: (t: string) => t === 'compute' ? '通算' : '智算' },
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
        return <Tag color={colors[status]}>{status === 'active' ? '运行中' : status === 'pending' ? '待激活' : '已回收'}</Tag>
      },
    },
  ]

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>仪表盘</h1>
      <Row gutter={16}>
        <Col span={6}>
          <Card>
            <Statistic title="资源总数" value={stats.resources} prefix={<CloudOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="租户数量" value={stats.tenants} prefix={<TeamOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="总费用" value={stats.totalCost} prefix={<DollarOutlined />} precision={2} suffix="元" />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="待处理申请" value={stats.activeRequests} prefix={<CheckCircleOutlined />} />
          </Card>
        </Col>
      </Row>
      <Card style={{ marginTop: 24 }} title="最近资源">
        <Table columns={columns} dataSource={recentResources} rowKey="id" pagination={false} />
      </Card>
    </div>
  )
}

