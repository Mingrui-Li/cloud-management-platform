import { useEffect, useState } from 'react'
import { Table, Card, Tabs, message } from 'antd'
import { billingApi, UsageRecord, Bill } from '../api/billing'
import dayjs from 'dayjs'

export default function Billing({ user }: any) {
  const [usageRecords, setUsageRecords] = useState<UsageRecord[]>([])
  const [bills, setBills] = useState<Bill[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [usageData, billsData] = await Promise.all([
        billingApi.listUsage(),
        billingApi.listBills(user.tenant_id),
      ])
      setUsageRecords(usageData)
      setBills(billsData)
    } catch (error) {
      message.error('加载数据失败')
    } finally {
      setLoading(false)
    }
  }

  const usageColumns = [
    {
      title: '资源ID',
      dataIndex: 'resource_id',
      key: 'resource_id',
      render: (id: string) => id.slice(0, 8) + '...',
    },
    {
      title: '计量类型',
      dataIndex: 'metric',
      key: 'metric',
      render: (m: string) => {
        const names: Record<string, string> = {
          card_hours: '卡时',
          cpu_hours: 'CPU时',
          gpu_hours: 'GPU时',
        }
        return names[m] || m
      },
    },
    { title: '用量', dataIndex: 'amount', key: 'amount' },
    {
      title: '时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (t: string) => dayjs(t).format('YYYY-MM-DD HH:mm:ss'),
    },
  ]

  const billColumns = [
    { title: '账单ID', dataIndex: 'id', key: 'id', render: (id: string) => id.slice(0, 8) + '...' },
    { title: '租户ID', dataIndex: 'tenant_id', key: 'tenant_id', render: (id: string) => id.slice(0, 8) + '...' },
    { title: '周期', dataIndex: 'period', key: 'period' },
    { title: '金额', dataIndex: 'amount', key: 'amount', render: (a: number) => `¥${a.toFixed(2)}` },
  ]

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>计费管理</h1>
      <Tabs
        items={[
          {
            key: 'usage',
            label: '用量记录',
            children: (
              <Table
                columns={usageColumns}
                dataSource={usageRecords}
                rowKey="id"
                loading={loading}
              />
            ),
          },
          {
            key: 'bills',
            label: '账单',
            children: (
              <Table
                columns={billColumns}
                dataSource={bills}
                rowKey="id"
                loading={loading}
              />
            ),
          },
        ]}
      />
    </div>
  )
}

