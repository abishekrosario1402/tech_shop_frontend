import { useEffect, useState } from 'react'
import { getCategories, createCategory, updateCategory, deleteCategory } from '../api'
import { Modal, ConfirmModal, Input, Button, Table, Badge, Spinner, PageHeader, EmptyState } from '../components/UI'
import { useToast } from '../context/ToastContext'

export default function Categories() {
  const toast = useToast()
  const [data, setData]         = useState([])
  const [loading, setLoading]   = useState(true)
  const [saving, setSaving]     = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [modal, setModal]       = useState(false)
  const [confirmId, setConfirmId] = useState(null)
  const [editing, setEditing]   = useState(null)
  const [form, setForm]         = useState({ name: '', slug: '' })

  const load = () => {
    setLoading(true)
    getCategories()
      .then(r => setData(r.data.data || []))
      .catch(() => toast('Failed to load categories', 'error'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const openAdd  = () => { setEditing(null); setForm({ name: '', slug: '' }); setModal(true) }
  const openEdit = row => { setEditing(row); setForm({ name: row.name, slug: row.slug }); setModal(true) }

  const autoSlug = e => {
    const name = e.target.value
    setForm(f => ({ ...f, name, slug: name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') }))
  }

  const handleSave = async () => {
    if (!form.name || !form.slug) return toast('Name and slug are required', 'error')
    setSaving(true)
    try {
      if (editing) { await updateCategory(editing.id, form); toast('Category updated') }
      else         { await createCategory(form);              toast('Category created') }
      setModal(false); load()
    } catch { toast('Failed to save', 'error') }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try { await deleteCategory(confirmId); toast('Category deleted'); setConfirmId(null); load() }
    catch { toast('Failed to delete', 'error') }
    finally { setDeleting(false) }
  }

  return (
    <div>
      <PageHeader
        title="Categories"
        subtitle={`${data.length} total`}
        action={<Button onClick={openAdd}>+ Add category</Button>}
      />

      <div className="bg-white rounded-2xl border border-gray-100">
        {loading
          ? <Spinner />
          : !data.length
            ? <EmptyState icon="📂" title="No categories yet" desc="Add your first category to get started" action={<Button onClick={openAdd}>+ Add category</Button>} />
            : <Table
                columns={['#', 'Name', 'Slug', 'Created', '']}
                data={data}
                renderRow={row => (<>
                  <td className="px-4 py-3.5 font-mono text-xs text-gray-400">#{row.id}</td>
                  <td className="px-4 py-3.5 font-medium text-gray-800">{row.name}</td>
                  <td className="px-4 py-3.5"><Badge color="indigo">{row.slug}</Badge></td>
                  <td className="px-4 py-3.5 text-xs text-gray-400">{new Date(row.created_at).toLocaleDateString()}</td>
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

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit category' : 'Add category'}>
        <div className="space-y-4">
          <Input label="Name" value={form.name} onChange={autoSlug} placeholder="e.g. Electronics" autoFocus />
          <Input label="Slug" value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} placeholder="e.g. electronics" />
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
