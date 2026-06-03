import { useEffect, useState } from 'react'
import { getOrders, getOrderById, getUsers, getProducts, createOrder, updateOrderStatus, deleteOrder } from '../api'
import { Modal, ConfirmModal, Select, Input, Button, Table, Badge, Spinner, PageHeader, EmptyState } from '../components/UI'
import { useToast } from '../context/ToastContext'

const sc = s => ({ pending:'amber', processing:'blue', shipped:'purple', delivered:'green', cancelled:'red' }[s] || 'gray')
const STATUSES = ['pending','processing','shipped','delivered','cancelled']

export default function Orders() {
  const toast = useToast()
  const [data, setData]           = useState([])
  const [users, setUsers]         = useState([])
  const [products, setProducts]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [saving, setSaving]       = useState(false)
  const [deleting, setDeleting]   = useState(false)
  const [detail, setDetail]       = useState(null)
  const [detailLoad, setDetailLoad] = useState(false)
  const [statusRow, setStatusRow] = useState(null)
  const [newStatus, setNewStatus] = useState('')
  const [confirmId, setConfirmId] = useState(null)

  // ── Order form state ──────────────────────────────
  const [modal, setModal]   = useState(false)
  const [form, setForm]     = useState({ user_id: '', address: '' })
  const [items, setItems]   = useState([{ product_id: '', quantity: 1, price: '' }])

  const load = () => {
    setLoading(true)
    Promise.all([getOrders(), getUsers(), getProducts()])
      .then(([o, u, p]) => {
        setData(o.data.data || [])
        setUsers(u.data.data || [])
        setProducts(p.data.data || [])
      })
      .catch(() => toast('Failed to load', 'error'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  // Auto-fill price when product is selected
  const handleItemChange = (i, key, val) => {
    setItems(prev => {
      const updated = [...prev]
      updated[i] = { ...updated[i], [key]: val }
      if (key === 'product_id') {
        const prod = products.find(p => String(p.id) === String(val))
        if (prod) updated[i].price = prod.price
      }
      return updated
    })
  }

  const addItem    = () => setItems(prev => [...prev, { product_id: '', quantity: 1, price: '' }])
  const removeItem = i  => setItems(prev => prev.filter((_, idx) => idx !== i))

  const openAdd = () => {
    setForm({ user_id: '', address: '' })
    setItems([{ product_id: '', quantity: 1, price: '' }])
    setModal(true)
  }

  const total = items.reduce((sum, it) => sum + (parseFloat(it.price) || 0) * (parseInt(it.quantity) || 0), 0)

  const handleSave = async () => {
    if (!form.user_id)                    return toast('Please select a customer', 'error')
    if (items.some(it => !it.product_id)) return toast('Select a product for each item', 'error')
    if (items.some(it => !it.price))      return toast('Each item must have a price', 'error')
    setSaving(true)
    try {
      await createOrder({
        user_id: form.user_id,
        address: form.address,
        items: items.map(it => ({
          product_id: parseInt(it.product_id),
          quantity:   parseInt(it.quantity) || 1,
          price:      parseFloat(it.price),
        }))
      })
      toast('Order created')
      setModal(false)
      load()
    } catch (e) { toast(e.response?.data?.error || 'Failed to create order', 'error') }
    finally { setSaving(false) }
  }

  const viewDetail = async id => {
    setDetailLoad(true); setDetail({})
    try { const r = await getOrderById(id); setDetail(r.data.data) }
    catch { toast('Failed to load order', 'error'); setDetail(null) }
    finally { setDetailLoad(false) }
  }

  const handleStatus = async () => {
    setSaving(true)
    try { await updateOrderStatus(statusRow.id, newStatus); toast('Status updated'); setStatusRow(null); load() }
    catch { toast('Update failed', 'error') }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try { await deleteOrder(confirmId); toast('Order deleted'); setConfirmId(null); load() }
    catch { toast('Delete failed', 'error') }
    finally { setDeleting(false) }
  }

  return (
    <div>
      <PageHeader
        title="Orders"
        subtitle={`${data.length} total`}
        action={<Button onClick={openAdd}>+ Add order</Button>}
      />

      <div className="bg-white rounded-2xl border border-gray-100">
        {loading
          ? <Spinner />
          : !data.length
            ? <EmptyState icon="🧾" title="No orders yet" desc="Create your first order" action={<Button onClick={openAdd}>+ Add order</Button>} />
            : <Table
                columns={['#','Customer','Amount','Status','Date','']}
                data={data}
                renderRow={row => (<>
                  <td className="px-4 py-3.5 font-mono text-xs text-gray-400">#{row.id}</td>
                  <td className="px-4 py-3.5 font-medium text-gray-800">{row.user_name || '—'}</td>
                  <td className="px-4 py-3.5 font-semibold text-gray-800">₹{parseFloat(row.total_amount).toLocaleString()}</td>
                  <td className="px-4 py-3.5"><Badge color={sc(row.status)}>{row.status}</Badge></td>
                  <td className="px-4 py-3.5 text-xs text-gray-400">{new Date(row.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5 justify-end">
                      <Button variant="ghost"   className="!py-1.5 !px-3 text-xs" onClick={() => viewDetail(row.id)}>View</Button>
                      <Button variant="ghost"   className="!py-1.5 !px-3 text-xs" onClick={() => { setStatusRow(row); setNewStatus(row.status) }}>Status</Button>
                      <Button variant="outline" className="!py-1.5 !px-3 text-xs text-red-500 hover:bg-red-50" onClick={() => setConfirmId(row.id)}>Delete</Button>
                    </div>
                  </td>
                </>)}
              />
        }
      </div>

      {/* ── Create Order Modal ── */}
      <Modal open={modal} onClose={() => setModal(false)} title="Create order">
        <div className="space-y-4">

          {/* Customer */}
          <Select label="Customer" value={form.user_id} onChange={e => setForm(p => ({ ...p, user_id: e.target.value }))}>
            <option value="">— Select customer —</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
          </Select>

          {/* Delivery address */}
          <Input
            label="Delivery address"
            value={form.address}
            onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
            placeholder="123 Main Street, City"
          />

          {/* Order items */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">Order items</label>
              <button onClick={addItem}
                className="text-xs text-indigo-600 hover:text-indigo-700 font-medium cursor-pointer bg-transparent border-none">
                + Add item
              </button>
            </div>

            <div className="space-y-2">
              {items.map((item, i) => (
                <div key={i} className="flex gap-2 items-end p-3 bg-gray-50 rounded-xl border border-gray-100">

                  {/* Product select */}
                  <div className="flex-1">
                    <label className="text-xs text-gray-500 mb-1 block">Product</label>
                    <select
                      value={item.product_id}
                      onChange={e => handleItemChange(i, 'product_id', e.target.value)}
                      className="w-full border border-gray-200 bg-white rounded-lg px-2 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500">
                      <option value="">— Select —</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name} (₹{parseFloat(p.price).toLocaleString()})</option>
                      ))}
                    </select>
                  </div>

                  {/* Quantity */}
                  <div className="w-16">
                    <label className="text-xs text-gray-500 mb-1 block">Qty</label>
                    <input
                      type="number" min="1" value={item.quantity}
                      onChange={e => handleItemChange(i, 'quantity', e.target.value)}
                      className="w-full border border-gray-200 bg-white rounded-lg px-2 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-center" />
                  </div>

                  {/* Price */}
                  <div className="w-24">
                    <label className="text-xs text-gray-500 mb-1 block">Price ₹</label>
                    <input
                      type="number" value={item.price}
                      onChange={e => handleItemChange(i, 'price', e.target.value)}
                      className="w-full border border-gray-200 bg-white rounded-lg px-2 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                      placeholder="0" />
                  </div>

                  {/* Remove */}
                  {items.length > 1 && (
                    <button onClick={() => removeItem(i)}
                      className="text-red-400 hover:text-red-600 text-lg leading-none pb-1.5 cursor-pointer bg-transparent border-none">×</button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Total */}
          <div className="flex items-center justify-between px-3 py-2.5 bg-indigo-50 rounded-xl border border-indigo-100">
            <span className="text-sm font-medium text-indigo-700">Total amount</span>
            <span className="text-lg font-bold text-indigo-700">₹{total.toLocaleString()}</span>
          </div>

          <div className="flex gap-2 justify-end pt-1">
            <Button variant="ghost" onClick={() => setModal(false)}>Cancel</Button>
            <Button loading={saving} onClick={handleSave}>Place order</Button>
          </div>
        </div>
      </Modal>

      {/* ── Order detail modal ── */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={`Order #${detail?.id}`}>
        {detailLoad
          ? <Spinner size="md" />
          : detail?.id && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-400 mb-1">Total</p>
                  <p className="text-xl font-bold text-gray-900">₹{parseFloat(detail.total_amount).toLocaleString()}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-400 mb-1">Status</p>
                  <Badge color={sc(detail.status)}>{detail.status}</Badge>
                </div>
              </div>
              {detail.address && (
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                  <p className="text-xs font-medium text-blue-500 mb-1">📍 Delivery address</p>
                  <p className="text-sm text-blue-800">{detail.address}</p>
                </div>
              )}
              {detail.items?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Items</p>
                  <div className="space-y-2">
                    {detail.items.map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                        <div>
                          <p className="text-sm font-medium text-gray-800">{item.product_name}</p>
                          <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-semibold text-gray-700">₹{parseFloat(item.price).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        }
      </Modal>

      {/* ── Status modal ── */}
      <Modal open={!!statusRow} onClose={() => setStatusRow(null)} title="Update order status">
        <div className="space-y-4">
          <Select label="New status" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
            {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </Select>
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setStatusRow(null)}>Cancel</Button>
            <Button loading={saving} onClick={handleStatus}>Update</Button>
          </div>
        </div>
      </Modal>

      <ConfirmModal open={!!confirmId} onClose={() => setConfirmId(null)} onConfirm={handleDelete}
        name={`Order #${confirmId}`} loading={deleting} />
    </div>
  )
}
