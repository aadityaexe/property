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
import { MoreHorizontal, Edit, Trash2, Plus, RefreshCw } from "lucide-react"
import dynamic from 'next/dynamic'
import 'react-quill-new/dist/quill.snow.css'

const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false })

export function BlogTab() {
  const [posts, setPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editingPost, setEditingPost] = useState<any>(null)

  const [form, setForm] = useState({ title: '', slug: '', excerpt: '', content: '', category: '', imageUrl: '', date: '' })

  const loadPosts = useCallback(async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/v1/admin/blog', { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      if (res.ok) {
        const json = await res.json()
        setPosts(json.data)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadPosts() }, [loadPosts])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const token = localStorage.getItem('token')
    const method = editingPost ? 'PUT' : 'POST'
    const payload = editingPost ? { id: editingPost.id, ...form } : form

    const res = await fetch('/api/v1/admin/blog', {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(payload)
    })

    if (res.ok) {
      setShowModal(false)
      loadPosts()
    }
  }

  const handleDelete = async (id: string) => {
    const token = localStorage.getItem('token')
    await fetch(`/api/v1/admin/blog?id=${id}`, {
      method: 'DELETE',
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })
    loadPosts()
  }

  const openNew = () => {
    setEditingPost(null)
    setForm({ title: '', slug: '', excerpt: '', content: '', category: '', imageUrl: '', date: new Date().toISOString().slice(0,10) })
    setShowModal(true)
  }

  const openEdit = (p: any) => {
    setEditingPost(p)
    setForm({ title: p.title, slug: p.slug, excerpt: p.excerpt, content: p.content || '', category: p.category, imageUrl: p.imageUrl || '', date: new Date(p.date).toISOString().slice(0,10) })
    setShowModal(true)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Blog Management</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={loadPosts}><RefreshCw className="h-4 w-4" /></Button>
          <Button onClick={openNew}><Plus className="mr-2 h-4 w-4" /> New Post</Button>
        </div>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <div className="md:hidden flex flex-col divide-y">
            {loading ? (
              <div className="p-4 text-center text-muted-foreground">Loading...</div>
            ) : posts.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">No posts found</div>
            ) : posts.map(p => (
              <div key={p.id} className="p-4 space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div className="flex flex-col">
                    <span className="font-semibold">{p.title}</span>
                    <span className="text-xs text-muted-foreground">{p.category}</span>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEdit(p)}><Edit className="mr-2 h-3.5 w-3.5" /> Edit</DropdownMenuItem>
                      <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(p.id)}><Trash2 className="mr-2 h-3.5 w-3.5" /> Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="flex justify-between items-center text-sm text-muted-foreground">
                  <span>{p.author ? `${p.author.firstName || ''} ${p.author.lastName || ''}`.trim() : '—'}</span>
                  <span>{new Date(p.date).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
          <Table className="hidden md:table">
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[200px]">Title</TableHead>
                <TableHead className="min-w-[120px]">Category</TableHead>
                <TableHead className="min-w-[120px]">Author</TableHead>
                <TableHead className="min-w-[120px]">Date</TableHead>
                <TableHead className="text-right min-w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center">Loading...</TableCell></TableRow>
              ) : posts.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center">No posts found</TableCell></TableRow>
              ) : posts.map(p => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.title}</TableCell>
                  <TableCell>{p.category}</TableCell>
                  <TableCell>{p.author ? `${p.author.firstName || ''} ${p.author.lastName || ''}`.trim() : '—'}</TableCell>
                  <TableCell>{new Date(p.date).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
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
        <DialogContent className="w-[95vw] sm:w-full sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editingPost ? 'Edit Post' : 'New Post'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input 
                  value={form.title} 
                  onChange={e => {
                    const title = e.target.value;
                    if (!editingPost) {
                      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
                      setForm({...form, title, slug});
                    } else {
                      setForm({...form, title});
                    }
                  }} 
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input 
                  value={form.slug} 
                  onChange={e => {
                    const slug = e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/(^-|-$)+/g, '');
                    setForm({...form, slug});
                  }} 
                  required 
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Input value={form.category} onChange={e => setForm({...form, category: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label>Publish Date</Label>
                <Input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Excerpt</Label>
              <Input value={form.excerpt} onChange={e => setForm({...form, excerpt: e.target.value})} required />
            </div>
            <div className="space-y-2">
              <Label>Content</Label>
              <div className="bg-background rounded-md border">
                <ReactQuill 
                  theme="snow" 
                  value={form.content} 
                  onChange={content => setForm({...form, content})} 
                  className="h-64 mb-12"
                />
              </div>
            </div>
            <Button type="submit" className="w-full">Save Post</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
