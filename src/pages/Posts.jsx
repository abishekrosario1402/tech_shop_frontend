import { useEffect, useState } from 'react'
import { getPosts, getUsers, createPost, updatePost, deletePost } from '../api'
import { Modal, ConfirmModal, Input, Select, Textarea, Button, Table, Badge, Spinner, PageHeader, EmptyState } from '../components/UI'
import { useToast } from '../context/ToastContext'

const sc = s => ({ published:'green', draft:'amber', archived:'gray' }[s] || 'gray')
const INIT = { user_id: '', title: '', slug: '', content: '', status: 'draft' }

export default function Posts() {
  const toast = useToast()
  const [data, setData]         = useState([])
  const [users, setUsers]       = useState([])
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
    Promise.all([getPosts(), getUsers()])
      .then(([p, u]) => { setData(p.data.data || []); setUsers(u.data.data || []) })
      .catch(() => toast('Failed to load', 'error'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const autoSlug = e => {
    const title = e.target.value
    setForm(p => ({ ...p, title, slug: title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') }))
  }

  const openAdd  = () => { setEditing(null); setForm(INIT); setModal(true) }
  const openEdit = row => {
    setEditing(row)
    setForm({ user_id: row.user_id, title: row.title, slug: row.slug, content: row.content || '', status: row.status })
    setModal(true)
  }

  const handleSave = async () => {
    if (!form.user_id || !form.title || !form.slug) return toast('Author, title and slug required', 'error')
    setSaving(true)
    try {
      if (editing) { await updatePost(editing.id, form); toast('Post updated') }
      else         { await createPost(form);              toast('Post created') }
      setModal(false); load()
    } catch (e) { toast(e.response?.data?.message || 'Failed to save', 'error') }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try { await deletePost(confirmId); toast('Post deleted'); setConfirmId(null); load() }
    catch { toast('Failed to delete', 'error') }
    finally { setDeleting(false) }
  }

  return (
    <div>
      <PageHeader
        title="Posts"
        subtitle={`${data.length} posts`}
        action={<Button onClick={openAdd}>+ Write post</Button>}
      />

      <div className="bg-white rounded-2xl border border-gray-100">
        {loading
          ? <Spinner />
          : !data.length
            ? <EmptyState icon="📝" title="No posts yet" desc="Write your first blog post" action={<Button onClick={openAdd}>+ Write post</Button>} />
            : <Table
                columns={['#','Title','Author','Status','Created','']}
                data={data}
                renderRow={row => (<>
                  <td className="px-4 py-3.5 font-mono text-xs text-gray-400">#{row.id}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-gray-800">{row.title}</p>
                    <p className="text-xs text-gray-400 font-mono">{row.slug}</p>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-gray-600">{row.author || '—'}</td>
                  <td className="px-4 py-3.5"><Badge color={sc(row.status)}>{row.status}</Badge></td>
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

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit post' : 'Write post'}>
        <div className="space-y-4">
          <Select label="Author" value={form.user_id} onChange={f('user_id')}>
            <option value="">— Select author —</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </Select>
          <Input label="Title" value={form.title} onChange={autoSlug} placeholder="Post title..." autoFocus />
          <Input label="Slug"  value={form.slug}  onChange={f('slug')} placeholder="post-slug" />
          <Textarea label="Content" rows={5} value={form.content} onChange={f('content')} placeholder="Write your post content..." />
          <Select label="Status" value={form.status} onChange={f('status')}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </Select>
          <div className="flex gap-2 justify-end pt-2">
            <Button variant="ghost" onClick={() => setModal(false)}>Cancel</Button>
            <Button loading={saving} onClick={handleSave}>{editing ? 'Update' : 'Publish'}</Button>
          </div>
        </div>
      </Modal>

      <ConfirmModal open={!!confirmId} onClose={() => setConfirmId(null)} onConfirm={handleDelete}
        name={data.find(d => d.id === confirmId)?.title} loading={deleting} />
    </div>
  )
}
