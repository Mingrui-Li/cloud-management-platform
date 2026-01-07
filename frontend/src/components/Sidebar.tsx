import { Layout, Menu } from 'antd'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  DashboardOutlined,
  CloudOutlined,
  TeamOutlined,
  FileTextOutlined,
  DollarOutlined,
  BarChartOutlined,
  TerminalOutlined,
} from '@ant-design/icons'

const { Sider } = Layout

interface SidebarProps {
  user: any
}

export default function Sidebar({ user }: SidebarProps) {
  const navigate = useNavigate()
  const location = useLocation()

  const menuItems = [
    { key: '/dashboard', icon: <DashboardOutlined />, label: '仪表盘' },
    { key: '/resources', icon: <CloudOutlined />, label: '资源管理' },
    { key: '/tenants', icon: <TeamOutlined />, label: '租户管理' },
    { key: '/requests', icon: <FileTextOutlined />, label: '申请审批' },
    { key: '/billing', icon: <DollarOutlined />, label: '计费管理' },
    { key: '/reports', icon: <BarChartOutlined />, label: '统计报表' },
    { key: '/ssh', icon: <TerminalOutlined />, label: 'SSH 访问' },
  ]

  return (
    <Sider width={200} style={{ background: '#001529' }}>
      <div style={{ color: '#fff', padding: '16px', fontSize: '18px', fontWeight: 'bold' }}>
        云资源管理平台
      </div>
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        onClick={({ key }) => navigate(key)}
      />
    </Sider>
  )
}

