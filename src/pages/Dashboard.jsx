import { useEffect, useState } from 'react'
import { getCategories, getUsers, getProducts, getOrders, getPosts } from '../api'
import { StatCard, Badge, Spinner } from '../components/UI'

const statusColor = s => ({ pending:'amber', processing:'blue', shipped:'purple', delivered:'green', cancelled:'red' }[s] || 'gray')

export default function Dashboard() {
  const [stats, setStats]   = useState(null)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getCategories(), getUsers(), getProducts(), getOrders(), getPosts()])
      .then(([c, u, p, o, po]) => {
        const orderData = o.data.data || []
        setStats({
          categories: c.data.data?.length || 0,
          users:      u.data.data?.length || 0,
          products:   p.data.data?.length || 0,
          orders:     orderData.length,
          posts:      po.data.data?.length || 0,
          revenue:    orderData.reduce((s, x) => s + parseFloat(x.total_amount || 0), 0),
        })
        setOrders(orderData.slice(0, 6))
      })
      .catch(() => setStats({ categories:0, users:0, products:0, orders:0, posts:0, revenue:0 }))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">Welcome to TechShop admin panel</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard icon="📂" label="Categories"  value={stats.categories}                         color="indigo" />
        <StatCard icon="👥" label="Users"       value={stats.users}                              color="blue"   />
        <StatCard icon="📦" label="Products"    value={stats.products}                           color="purple" />
        <StatCard icon="🧾" label="Orders"      value={stats.orders}                             color="amber"  />
        <StatCard icon="📝" label="Posts"       value={stats.posts}                              color="pink"   />
        <StatCard icon="💰" label="Revenue"     value={`₹${stats.revenue.toLocaleString()}`}     color="green"  />
      </div>

      {/* Recent orders */}
      <div className="bg-white rounded-2xl border border-gray-100">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-800">Recent orders</h2>
          <a href="/orders" className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">View all →</a>
        </div>
        {!orders.length
          ? <div className="py-16 text-center text-gray-400 text-sm">No orders yet</div>
          : <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    {['Order','Customer','Amount','Status','Date'].map(h =>
                      <th key={h} className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-4 py-3">{h}</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {orders.map(o => (
                    <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-gray-400">#{o.id}</td>
                      <td className="px-4 py-3 font-medium text-gray-700">{o.user_name || '—'}</td>
                      <td className="px-4 py-3 font-semibold text-gray-800">₹{parseFloat(o.total_amount).toLocaleString()}</td>
                      <td className="px-4 py-3"><Badge color={statusColor(o.status)}>{o.status}</Badge></td>
                      <td className="px-4 py-3 text-gray-400 text-xs">{new Date(o.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
        }
      </div>
    </div>
  )
}
