"use client"

import { useState, useEffect, useCallback } from "react"
import { useDebounce } from '@/hooks/use-debounce';
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Checkbox } from "@/components/ui/checkbox"
import { MoreHorizontal, Edit, Trash2, Plus, RefreshCw, Search, Calendar, FileText, User, X } from "lucide-react"
import { toast } from 'sonner'
import dynamic from 'next/dynamic'
import 'react-quill-new/dist/quill.snow.css'
import { TableSkeleton, CardSkeleton } from '@/components/ui/skeleton-loaders';

const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false })

export function BlogTab() {
  const [posts, setPosts] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editingPost, setEditingPost] = useState<any>(null)
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);

  // Selection and Sidebar State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [selectedItem, setSelectedItem] = useState<any | null>(null)

  const [form, setForm] = useState({ title: '', slug: '', excerpt: '', content: '', category: '', imageUrl: '', date: '' })

  const loadPosts = useCallback(async (showLoading = true) => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/v1/admin/blog', { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      if (res.ok) {
        const json = await res.json()
        setPosts(json.data)
        if (selectedItem) {
          const updated = json.data.find((i: any) => i.id === selectedItem.id);
          if (updated) setSelectedItem(updated);
        }
      }
    } finally {
      setLoading(false)
    }
  }, [selectedItem])

  useEffect(() => { loadPosts(false) }, [loadPosts])

  const filteredPosts = posts.filter(post => {
    const s = search.toLowerCase();
    return post.title.toLowerCase().includes(s) || 
           post.category.toLowerCase().includes(s) || 
           (post.author && `${post.author.firstName} ${post.author.lastName}`.toLowerCase().includes(s));
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const token = localStorage.getItem('token')
    const method = editingPost ? 'PUT' : 'POST'
    const payload = editingPost ? { id: editingPost.id, ...form } : form

    try {
      const res = await fetch('/api/v1/admin/blog', {
        method,
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        toast.success(editingPost ? 'Post updated successfully' : 'Post created successfully')
        setShowModal(false)
        loadPosts(false)
      } else {
        toast.error('Failed to save post')
      }
    } catch (err) {
      toast.error('Network error')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this post?')) return;
    const token = localStorage.getItem('token')
    try {
      const res = await fetch(`/api/v1/admin/blog?id=${id}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      })
      if (res.ok) {
        toast.success('Post deleted successfully')
        if (selectedItem?.id === id) setSelectedItem(null);
        loadPosts(false)
      }
    } catch (err) {
      toast.error('Failed to delete post')
    }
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

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredPosts.length) setSelectedIds(new Set())
    else setSelectedIds(new Set(filteredPosts.map((i) => i.id)))
  }

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds)
    if (newSet.has(id)) newSet.delete(id)
    else newSet.add(id)
    setSelectedIds(newSet)
  }

  return (
    <div className="flex h-full w-full max-w-full flex-col min-w-0 gap-6 p-1 pb-10">
      
      {/* ─── Top Header ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Blog Management</h1>
          <p className="text-sm text-gray-500 mt-1">Create and manage content for the company blog</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="border-gray-200 text-gray-700 bg-white" onClick={() => loadPosts()} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
          <Button className="bg-[#005c42] hover:bg-[#004733] text-white shadow-sm" onClick={openNew}>
            <Plus className="mr-2 h-4 w-4" /> New Post
          </Button>
        </div>
      </div>

      {/* ─── Main Content Area (Table + Sidebar) ─── */}
      <div className="flex flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative min-h-[500px]">
        
        {/* ─── Table Section ─── */}
        <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ${selectedItem ? 'lg:mr-[400px]' : ''}`}>
          
          {/* Search Bar */}
          <div className="p-3 flex flex-wrap items-center gap-3 bg-white border-b border-gray-100">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search posts by title, category, or author..."
                className="pl-9 h-9 bg-white border-gray-200 text-sm shadow-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <Table>
              <TableHeader className="bg-white hover:bg-white border-y border-gray-100">
                <TableRow className="hover:bg-white">
                  
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Title & Category</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Author</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</TableHead>
                  <TableHead className="py-3 text-right pr-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableSkeleton columns={5} />
                ) : filteredPosts.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="h-32 text-center text-gray-500">No posts found.</TableCell></TableRow>
                ) : filteredPosts.map((p) => {
                  const isSelected = selectedIds.has(p.id);
                  const isPanelOpenForThis = selectedItem?.id === p.id;

                  return (
                    <TableRow 
                      key={p.id} 
                      className={`cursor-pointer transition-colors hover:bg-gray-50 ${isSelected || isPanelOpenForThis ? 'bg-gray-50' : ''}`}
                      onClick={() => setSelectedItem(p)}
                    >
                      
                      <TableCell className="py-4">
                        <div className="flex flex-col min-w-0">
                          <span className="font-bold text-sm text-gray-900 leading-tight truncate max-w-[300px]">{p.title}</span>
                          <span className="text-xs font-medium text-blue-600 uppercase tracking-wider mt-1">{p.category}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-1.5 text-sm text-gray-700">
                          <User className="h-3.5 w-3.5 text-gray-400" />
                          <span>{p.author ? `${p.author.firstName || ''} ${p.author.lastName || ''}`.trim() : 'System'}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-1.5 text-sm text-gray-500">
                          <Calendar className="h-3.5 w-3.5 text-gray-400" />
                          <span>{new Date(p.date).toLocaleDateString()}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4 pr-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-900">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setSelectedItem(p)}>View Details</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openEdit(p)}>Edit Post</DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(p.id)}>Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden flex flex-col space-y-3 p-3 bg-gray-50/50">
            {loading ? (
              <CardSkeleton />
            ) : filteredPosts.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No posts found.</div>
            ) : filteredPosts.map((p) => {
              const isSelected = selectedIds.has(p.id);
              const isPanelOpenForThis = selectedItem?.id === p.id;
              
              return (
                <div 
                  key={p.id} 
                  onClick={() => setSelectedItem(p)} 
                  className={`bg-white p-4 rounded-xl shadow-sm border ${isPanelOpenForThis ? 'border-[#005c42] ring-1 ring-[#005c42]' : 'border-gray-200'} flex flex-col gap-3 cursor-pointer`}
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex gap-3">
                      
                      <div className="flex flex-col">
                        <span className="font-bold text-sm text-gray-900 leading-tight">{p.title}</span>
                        <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider mt-1">{p.category}</span>
                      </div>
                    </div>
                    <div onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 text-gray-400 hover:text-gray-900">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setSelectedItem(p)}>View Details</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openEdit(p)}>Edit Post</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(p.id)}>Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-2 pl-7 mt-1">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <User className="h-4 w-4 shrink-0 text-gray-400" />
                      <span className="font-medium truncate">{p.author ? `${p.author.firstName || ''} ${p.author.lastName || ''}`.trim() : 'System'}</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center justify-between mt-2 pt-3 border-t border-gray-100 gap-2 pl-7">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                      <Calendar className="h-3.5 w-3.5 text-gray-400" />
                      <span>{new Date(p.date).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
            <span className="text-xs text-gray-500">
              Showing {filteredPosts.length} post(s)
            </span>
          </div>

        </div>

        {/* ─── Right Sidebar: Blog Post Details ─── */}
        <div 
          className={`absolute right-0 top-0 bottom-0 w-full sm:w-[400px] bg-white border-l border-gray-100 transition-transform duration-300 transform flex flex-col z-10 ${
            selectedItem ? 'translate-x-0 shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)]' : 'translate-x-full'
          }`}
        >
          {selectedItem && (
            <>
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                <h3 className="text-base font-bold text-gray-900">Post Details</h3>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-gray-400 hover:text-blue-600" onClick={() => openEdit(selectedItem)}>
                    <Edit className="h-3.5 w-3.5" />
                  </Button>
                  <button onClick={() => setSelectedItem(null)} className="p-1 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                
                {/* Title & Category Info */}
                <div className="flex flex-col gap-3 pb-4 border-b border-gray-100">
                  <div className="flex items-center">
                    <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-blue-700">
                      {selectedItem.category}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 leading-snug">
                    {selectedItem.title}
                  </h2>
                  <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                    <div className="flex items-center gap-1">
                      <User className="h-4 w-4 text-gray-400" />
                      <span>{selectedItem.author ? `${selectedItem.author.firstName} ${selectedItem.author.lastName}` : 'System'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span>{new Date(selectedItem.date).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="text-xs text-gray-400 font-mono mt-1">
                    Slug: /{selectedItem.slug}
                  </div>
                </div>

                {/* Excerpt */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5" />
                    Excerpt
                  </h4>
                  <p className="text-sm text-gray-700 italic bg-gray-50 p-3 rounded-lg border border-gray-100">
                    "{selectedItem.excerpt}"
                  </p>
                </div>

                {/* Content Preview (Truncated text version of HTML for quick view) */}
                <div className="space-y-2 pt-2">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Content Preview</h4>
                  <div className="text-sm text-gray-600 line-clamp-6 leading-relaxed">
                    {/* Very basic stripping of HTML tags for preview just to give a sense of text */}
                    {selectedItem.content?.replace(/<[^>]*>?/gm, ' ') || 'No content provided.'}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="pt-6 border-t border-gray-100 space-y-3">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Quick Actions</h4>
                  
                  <div className="flex flex-col gap-2">
                    <Button className="w-full h-9 bg-blue-600 hover:bg-blue-700 text-white" onClick={() => openEdit(selectedItem)}>
                      Edit Post Content
                    </Button>
                    <Button variant="outline" className="w-full h-9 border-red-200 text-red-700 hover:bg-red-50" onClick={() => handleDelete(selectedItem.id)}>
                      Delete Post
                    </Button>
                  </div>
                </div>

              </div>
            </>
          )}
        </div>
      </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="w-[95vw] sm:w-full sm:max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl p-0">
          <DialogHeader className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
            <DialogTitle className="text-xl font-bold">{editingPost ? 'Edit Blog Post' : 'Create New Post'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Left Column: Metadata */}
              <div className="md:col-span-1 space-y-5">
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-gray-700">Category</Label>
                  <Input className="h-10 rounded-xl" placeholder="e.g. Real Estate Tips" value={form.category} onChange={e => setForm({...form, category: e.target.value})} required />
                </div>
                
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-gray-700">Publish Date</Label>
                  <Input className="h-10 rounded-xl" type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-gray-700">URL Slug</Label>
                  <Input 
                    className="h-10 rounded-xl bg-gray-50 text-gray-600 font-mono text-sm"
                    value={form.slug} 
                    onChange={e => {
                      const slug = e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/(^-|-$)+/g, '');
                      setForm({...form, slug});
                    }} 
                    required 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-gray-700">Image URL (Optional)</Label>
                  <Input className="h-10 rounded-xl" placeholder="https://..." value={form.imageUrl} onChange={e => setForm({...form, imageUrl: e.target.value})} />
                </div>
              </div>

              {/* Right Column: Content */}
              <div className="md:col-span-2 space-y-5">
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-gray-700">Post Title</Label>
                  <Input 
                    className="h-10 rounded-xl text-lg font-medium"
                    placeholder="Enter a compelling title..."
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
                  <Label className="text-xs font-semibold text-gray-700">Short Excerpt</Label>
                  <Textarea 
                    className="rounded-xl resize-none text-sm" 
                    placeholder="A brief summary of the post..."
                    rows={3}
                    value={form.excerpt} 
                    onChange={e => setForm({...form, excerpt: e.target.value})} 
                    required 
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-gray-700">Full Content</Label>
                  <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <ReactQuill 
                      theme="snow" 
                      value={form.content} 
                      onChange={content => setForm({...form, content})} 
                      className="h-[300px] mb-10" // mb-10 prevents toolbar overlap
                    />
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter className="pt-6 mt-6 border-t border-gray-100 flex items-center justify-end gap-2">
              <Button type="button" variant="outline" className="rounded-xl h-10 px-6" onClick={() => setShowModal(false)}>Cancel</Button>
              <Button type="submit" className="rounded-xl h-10 px-6 bg-[#005c42] hover:bg-[#004733] text-white">
                {editingPost ? 'Update Post' : 'Publish Post'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
