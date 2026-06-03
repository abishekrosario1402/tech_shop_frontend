import { useEffect, useState } from 'react'
import { getProducts, getCategories, createProduct, updateProduct, deleteProduct } from '../api'
import { Modal, ConfirmModal, Input, Select, Textarea, Button, Table, Badge, Spinner, PageHeader, EmptyState } from '../components/UI'
import { useToast } from '../context/ToastContext'

const INIT = { name: '', description: '', price: '', stock: 0, category_id: '', image_url: '' }

export default function Products() {
  const toast = useToast()
  const [data, setData]         = useState([])
  const [cats, setCats]         = useState([])
  const [loading, setLoading]   = useState(true)
  const [saving, setSaving]     = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [modal, setModal]       = useState(false)
  const [confirmId, setConfirmId] = useState(null)
  const [editing, setEditing]   = useState(null)
  const [form, setForm]         = useState(INIT)
  const f = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  const load = () => {
    setLoading(true)
    Promise.all([getProducts(), getCategories()])
      .then(([p, c]) => { setData(p.data.data || []); setCats(c.data.data || []) })
      .catch(() => toast('Failed to load', 'error'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const openAdd  = () => { setEditing(null); setForm(INIT); setModal(true) }
  const openEdit = row => {
    setEditing(row)
    setForm({ name: row.name, description: row.description || '', price: row.price, stock: row.stock, category_id: row.category_id || '', image_url: row.image_url || '' })
    setModal(true)
  }

  const handleSave = async () => {
    if (!form.name || !form.price) return toast('Name and price required', 'error')
    setSaving(true)
    try {
      const payload = { ...form, price: parseFloat(form.price), stock: parseInt(form.stock) || 0 }
      if (editing) { await updateProduct(editing.id, payload); toast('Product updated') }
      else         { await createProduct(payload);              toast('Product created') }
      setModal(false); load()
    } catch { toast('Failed to save', 'error') }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try { await deleteProduct(confirmId); toast('Product deleted'); setConfirmId(null); load() }
    catch { toast('Failed to delete', 'error') }
    finally { setDeleting(false) }
  }

  const stockColor = s => s > 10 ? 'green' : s > 0 ? 'amber' : 'red'

  return (
    <div>
      <PageHeader
        title="Products"
        subtitle={`${data.length} items`}
        action={<Button onClick={openAdd}>+ Add product</Button>}
      />

      <div className="bg-white rounded-2xl border border-gray-100">
        {loading
          ? <Spinner />
          : !data.length
            ? <EmptyState icon="📦" title="No products yet" desc="Add your first product to the catalog" action={<Button onClick={openAdd}>+ Add product</Button>} />
            : <Table
                columns={['#', 'Product', 'Category', 'Price', 'Stock', '']}
                data={data}
                renderRow={row => (<>
                  <td className="px-4 py-3.5 font-mono text-xs text-gray-400">#{row.id}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-gray-800">{row.name}</p>
                    {row.description && <p className="text-xs text-gray-400 truncate max-w-48">{row.description}</p>}
                  </td>
                  <td className="px-4 py-3.5"><Badge color="indigo">{row.category_name || 'Uncategorised'}</Badge></td>
                  <td className="px-4 py-3.5 font-semibold text-gray-800">₹{parseFloat(row.price).toLocaleString()}</td>
                  <td className="px-4 py-3.5"><Badge color={stockColor(row.stock)}>{row.stock} units</Badge></td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5 justify-end">
                      <Button variant="ghost"   className="!py-1.5 !px-3 text-xs" onClick={() => openEdit(row)}>Edit</Button>
                      <Button variant="outline" className="!py-1.5 !px-3 text-xs text-red-500 hover:bg-red-50" onClick={() => setConfirmId(row.id)}>Delete</Button>
                    </div>
                  </td>
                </>)}
              />
        }
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit product' : 'Add product'}>
        <div className="space-y-4">
          <Input label="Product name" value={form.name} onChange={f('name')} placeholder="e.g. iPhone 15 Pro" autoFocus />
          <Textarea label="Description" rows={3} value={form.description} onChange={f('description')} placeholder="Product details..." />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Price (₹)" type="number" value={form.price}  onChange={f('price')} placeholder="79999" />
            <Input label="Stock"     type="number" value={form.stock}  onChange={f('stock')} placeholder="50"    />
          </div>
          <Select label="Category" value={form.category_id} onChange={f('category_id')}>
            <option value="">— Select category —</option>
            {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Input label="Image URL (optional)" value={form.image_url} onChange={f('image_url')} placeholder="https://..." />
          <div className="flex gap-2 justify-end pt-2">
            <Button variant="ghost" onClick={() => setModal(false)}>Cancel</Button>
            <Button loading={saving} onClick={handleSave}>{editing ? 'Update' : 'Create'}</Button>
          </div>
        </div>
      </Modal>

      <ConfirmModal open={!!confirmId} onClose={() => setConfirmId(null)} onConfirm={handleDelete}
        name={data.find(d => d.id === confirmId)?.name} loading={deleting} />
    </div>
  )
}
