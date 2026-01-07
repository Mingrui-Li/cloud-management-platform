import { useEffect, useState } from 'react'
import { Row, Col, Card, Table, message } from 'antd'
import { reportsApi } from '../api/reports'

export default function Reports({ user }: any) {
  const [capacityData, setCapacityData] = useState<Record<string, number>>({})
  const [costData, setCostData] = useState<Record<string, number>>({})
  const [sessionData, setSessionData] = useState<any>({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [capacity, cost, sessions] = await Promise.all([
        reportsApi.capacity(),
        reportsApi.cost(),
        reportsApi.sessions(),
      ])
      setCapacityData(capacity)
      setCostData(cost)
      setSessionData(sessions)
    } catch (error) {
      message.error('加载报表失败')
    } finally {
      setLoading(false)
    }
  }

  const capacityColumns = [
    { title: '租户', dataIndex: 'tenant', key: 'tenant' },
    { title: '资源数量', dataIndex: 'count', key: 'count' },
  ]

  const costColumns = [
    { title: '租户', dataIndex: 'tenant', key: 'tenant' },
    { title: '费用(元)', dataIndex: 'cost', key: 'cost', render: (v: number) => v.toFixed(2) },
  ]

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>统计报表</h1>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={12}>
          <Card title="容量统计" loading={loading}>
            <Table
              columns={capacityColumns}
              dataSource={Object.entries(capacityData).map(([tenant, count]) => ({
                key: tenant,
                tenant,
                count,
              }))}
              pagination={false}
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="费用统计" loading={loading}>
            <Table
              columns={costColumns}
              dataSource={Object.entries(costData).map(([tenant, cost]) => ({
                key: tenant,
                tenant,
                cost,
              }))}
              pagination={false}
            />
          </Card>
        </Col>
      </Row>
      <Card title="会话统计" loading={loading}>
        <div>总会话数: {sessionData.total_sessions || 0}</div>
        <div>活跃会话数: {sessionData.active_sessions || 0}</div>
      </Card>
    </div>
  )
}

