import { useEffect, useState } from 'react'
import { getUsers, createUser, updateUser, deleteUser } from '../api'
import { Modal, ConfirmModal, Input, Select, Button, Table, Badge, Spinner, PageHeader, EmptyState } from '../components/UI'
import { useToast } from '../context/ToastContext'

const roleColor = r => ({ admin: 'red', moderator: 'purple', user: 'blue' }[r] || 'gray')
const INIT = { name: '', email: '', password: '', role: 'user', is_active: true }

export default function Users() {
  const toast = useToast()
  const [data, setData]         = useState([])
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
    getUsers()
      .then(r => setData(r.data.data || []))
      .catch(() => toast('Failed to load users', 'error'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const openAdd  = () => { setEditing(null); setForm(INIT); setModal(true) }
  const openEdit = row => {
    setEditing(row)
    setForm({ name: row.name, email: row.email, password: '', role: row.role, is_active: !!row.is_active })
    setModal(true)
  }

  const handleSave = async () => {
    if (!form.name || !form.email) return toast('Name and email required', 'error')
    if (!editing && !form.password) return toast('Password is required', 'error')
    setSaving(true)
    try {
      if (editing) { await updateUser(editing.id, form); toast('User updated') }
      else         { await createUser(form);              toast('User created') }
      setModal(false); load()
    } catch (e) { toast(e.response?.data?.message || 'Failed to save', 'error') }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try { await deleteUser(confirmId); toast('User deleted'); setConfirmId(null); load() }
    catch { toast('Failed to delete', 'error') }
    finally { setDeleting(false) }
  }

  return (
    <div>
      <PageHeader
        title="Users"
        subtitle={`${data.length} registered`}
        action={<Button onClick={openAdd}>+ Add user</Button>}
      />

      <div className="bg-white rounded-2xl border border-gray-100">
        {loading
          ? <Spinner />
          : !data.length
            ? <EmptyState icon="👥" title="No users yet" desc="Add your first user to get started" action={<Button onClick={openAdd}>+ Add user</Button>} />
            : <Table
                columns={['#', 'Name', 'Email', 'Role', 'Status', 'Created', '']}
                data={data}
                renderRow={row => (<>
                  <td className="px-4 py-3.5 font-mono text-xs text-gray-400">#{row.id}</td>
                  <td className="px-4 py-3.5 font-medium text-gray-800">{row.name}</td>
                  <td className="px-4 py-3.5 text-gray-500 text-xs">{row.email}</td>
                  <td className="px-4 py-3.5"><Badge color={roleColor(row.role)}>{row.role}</Badge></td>
                  <td className="px-4 py-3.5"><Badge color={row.is_active ? 'green' : 'gray'}>{row.is_active ? 'Active' : 'Inactive'}</Badge></td>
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

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit user' : 'Add user'}>
        <div className="space-y-4">
          <Input label="Full name"  value={form.name}     onChange={f('name')}     placeholder="John Doe"          autoFocus />
          <Input label="Email"      value={form.email}    onChange={f('email')}    placeholder="john@example.com"  type="email" />
          <Input label={editing ? 'New password (blank = keep current)' : 'Password'}
            value={form.password} onChange={f('password')} placeholder="••••••••" type="password" />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Role" value={form.role} onChange={f('role')}>
              <option value="user">User</option>
              <option value="admin">Admin</option>
              <option value="moderator">Moderator</option>
            </Select>
            <Select label="Status" value={form.is_active} onChange={e => setForm(p => ({ ...p, is_active: e.target.value === 'true' }))}>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </Select>
          </div>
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
