"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Edit, Trash2, Plus, RefreshCw, CheckCircle, XCircle } from "lucide-react"

export function TestimonialsTab() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editingItem, setEditingItem] = useState<any>(null)

  const [form, setForm] = useState({ name: '', location: '', text: '', rating: '5', isApproved: true })

  const loadItems = useCallback(async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/v1/admin/testimonials', { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      if (res.ok) {
        const json = await res.json()
        setItems(json.data)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadItems() }, [loadItems])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const token = localStorage.getItem('token')
    const method = editingItem ? 'PUT' : 'POST'
    const payload = editingItem ? { id: editingItem.id, ...form } : form

    const res = await fetch('/api/v1/admin/testimonials', {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(payload)
    })

    if (res.ok) {
      setShowModal(false)
      loadItems()
    }
  }

  const handleDelete = async (id: string) => {
    const token = localStorage.getItem('token')
    await fetch(`/api/v1/admin/testimonials?id=${id}`, {
      method: 'DELETE',
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })
    loadItems()
  }

  const toggleApproval = async (id: string, isApproved: boolean) => {
    const token = localStorage.getItem('token')
    await fetch(`/api/v1/admin/testimonials`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ id, isApproved })
    })
    loadItems()
  }

  const openNew = () => {
    setEditingItem(null)
    setForm({ name: '', location: '', text: '', rating: '5', isApproved: true })
    setShowModal(true)
  }

  const openEdit = (p: any) => {
    setEditingItem(p)
    setForm({ name: p.name, location: p.location, text: p.text, rating: String(p.rating), isApproved: p.isApproved })
    setShowModal(true)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Testimonials</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={loadItems}><RefreshCw className="h-4 w-4" /></Button>
          <Button onClick={openNew}><Plus className="mr-2 h-4 w-4" /> Add Testimonial</Button>
        </div>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <div className="md:hidden flex flex-col divide-y">
            {loading ? (
              <div className="p-4 text-center text-muted-foreground">Loading...</div>
            ) : items.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">No testimonials found</div>
            ) : items.map(p => (
              <div key={p.id} className="p-4 space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div className="flex flex-col">
                    <span className="font-semibold">{p.name}</span>
                    <span className="text-xs text-muted-foreground">{p.location}</span>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => toggleApproval(p.id, !p.isApproved)}>
                        {p.isApproved ? 'Mark as Pending' : 'Approve'}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => openEdit(p)}><Edit className="mr-2 h-3.5 w-3.5" /> Edit</DropdownMenuItem>
                      <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(p.id)}><Trash2 className="mr-2 h-3.5 w-3.5" /> Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span>Rating: {p.rating} / 5</span>
                  {p.isApproved ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs text-green-700">
                      <CheckCircle className="h-3 w-3" /> Approved
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2 py-1 text-xs text-yellow-700">
                      <XCircle className="h-3 w-3" /> Pending
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
          <Table className="hidden md:table">
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[150px]">Name</TableHead>
                <TableHead className="min-w-[150px]">Location</TableHead>
                <TableHead className="min-w-[100px]">Rating</TableHead>
                <TableHead className="min-w-[120px]">Status</TableHead>
                <TableHead className="text-right min-w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center">Loading...</TableCell></TableRow>
              ) : items.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center">No testimonials found</TableCell></TableRow>
              ) : items.map(p => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>{p.location}</TableCell>
                  <TableCell>{p.rating} / 5</TableCell>
                  <TableCell>
                    {p.isApproved ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs text-green-700">
                        <CheckCircle className="h-3 w-3" /> Approved
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2 py-1 text-xs text-yellow-700">
                        <XCircle className="h-3 w-3" /> Pending
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => toggleApproval(p.id, !p.isApproved)}>
                          {p.isApproved ? 'Mark as Pending' : 'Approve'}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEdit(p)}><Edit className="mr-2 h-3.5 w-3.5" /> Edit</DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(p.id)}><Trash2 className="mr-2 h-3.5 w-3.5" /> Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="w-[95vw] sm:w-full sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editingItem ? 'Edit Testimonial' : 'New Testimonial'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div className="space-y-2">
              <Label>Location</Label>
              <Input value={form.location} onChange={e => setForm({...form, location: e.target.value})} required />
            </div>
            <div className="space-y-2">
              <Label>Rating (1-5)</Label>
              <Input type="number" min="1" max="5" value={form.rating} onChange={e => setForm({...form, rating: e.target.value})} required />
            </div>
            <div className="space-y-2">
              <Label>Text</Label>
              <Textarea value={form.text} onChange={e => setForm({...form, text: e.target.value})} rows={4} required />
            </div>
            <Button type="submit" className="w-full">Save</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
