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
import { MoreHorizontal, Edit, Trash2, Plus, RefreshCw, CheckCircle, XCircle, Search, Star, MapPin, AlignLeft, X } from "lucide-react"
import { toast } from 'sonner'
import { TableSkeleton, CardSkeleton } from '@/components/ui/skeleton-loaders';

export function TestimonialsTab() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editingItem, setEditingItem] = useState<any>(null)
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);

  // Selection and Sidebar State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [selectedItem, setSelectedItem] = useState<any | null>(null)

  const [form, setForm] = useState({ name: '', location: '', text: '', rating: '5', isApproved: true })

  const loadItems = useCallback(async (showLoading = true) => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/v1/admin/testimonials', { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      if (res.ok) {
        const json = await res.json()
        setItems(json.data)
        if (selectedItem) {
          const updated = json.data.find((i: any) => i.id === selectedItem.id);
          if (updated) setSelectedItem(updated);
        }
      }
    } finally {
      setLoading(false)
    }
  }, [selectedItem])

  useEffect(() => { loadItems(false) }, [loadItems])

  const filteredItems = items.filter(item => {
    const s = search.toLowerCase();
    return item.name.toLowerCase().includes(s) || item.location.toLowerCase().includes(s) || item.text.toLowerCase().includes(s);
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const token = localStorage.getItem('token')
    const method = editingItem ? 'PUT' : 'POST'
    const payload = editingItem ? { id: editingItem.id, ...form } : form

    try {
      const res = await fetch('/api/v1/admin/testimonials', {
        method,
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        toast.success(editingItem ? 'Testimonial updated' : 'Testimonial created')
        setShowModal(false)
        loadItems(false)
      } else {
        toast.error('Failed to save testimonial')
      }
    } catch (err) {
      toast.error('Network error')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this testimonial?')) return;
    const token = localStorage.getItem('token')
    try {
      const res = await fetch(`/api/v1/admin/testimonials?id=${id}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      })
      if (res.ok) {
        toast.success('Testimonial deleted')
        if (selectedItem?.id === id) setSelectedItem(null);
        loadItems(false)
      }
    } catch (err) {
      toast.error('Failed to delete testimonial')
    }
  }

  const toggleApproval = async (id: string, isApproved: boolean) => {
    const token = localStorage.getItem('token')
    try {
      const res = await fetch(`/api/v1/admin/testimonials`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ id, isApproved })
      })
      if (res.ok) {
        toast.success(isApproved ? 'Testimonial approved' : 'Testimonial marked pending')
        loadItems(false)
      }
    } catch (err) {
      toast.error('Failed to update status')
    }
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

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredItems.length) setSelectedIds(new Set())
    else setSelectedIds(new Set(filteredItems.map((i) => i.id)))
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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Testimonials</h1>
          <p className="text-sm text-gray-500 mt-1">Manage customer reviews and feedback</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="border-gray-200 text-gray-700 bg-white" onClick={() => loadItems()} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
          <Button className="bg-[#005c42] hover:bg-[#004733] text-white shadow-sm" onClick={openNew}>
            <Plus className="mr-2 h-4 w-4" /> Add Testimonial
          </Button>
        </div>
      </div>

      {/* ─── Main Content Area (Table + Sidebar) ─── */}
      <div className="flex flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative min-h-[500px]">
        
        {/* ─── Table Section ─── */}
        <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ${selectedItem ? 'lg:mr-[360px]' : ''}`}>
          
          {/* Search Bar */}
          <div className="p-3 flex flex-wrap items-center gap-3 bg-white border-b border-gray-100">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search testimonials by name, location, or text..."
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
                  
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Author</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Rating</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Preview</TableHead>
                  <TableHead className="py-3 text-right pr-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableSkeleton columns={6} />
                ) : filteredItems.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="h-32 text-center text-gray-500">No testimonials found.</TableCell></TableRow>
                ) : filteredItems.map((p) => {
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
                          <span className="font-bold text-sm text-gray-900 leading-tight truncate">{p.name}</span>
                          <span className="text-xs text-gray-500 truncate mt-0.5 flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {p.location}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium text-sm text-gray-900">{p.rating}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        {p.isApproved ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f6ee] px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[#00a85a]">
                            Approved
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-yellow-700">
                            Pending
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="text-sm text-gray-500 max-w-[250px] truncate">
                          "{p.text}"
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
                            <DropdownMenuItem onClick={() => toggleApproval(p.id, !p.isApproved)}>
                              {p.isApproved ? 'Mark as Pending' : 'Approve'}
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openEdit(p)}>Edit Testimonial</DropdownMenuItem>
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
            ) : filteredItems.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No testimonials found.</div>
            ) : filteredItems.map((p) => {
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
                        <span className="font-bold text-sm text-gray-900 leading-tight">{p.name}</span>
                        <span className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {p.location}
                        </span>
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
                          <DropdownMenuItem onClick={() => toggleApproval(p.id, !p.isApproved)}>
                            {p.isApproved ? 'Mark as Pending' : 'Approve'}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openEdit(p)}>Edit Testimonial</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(p.id)}>Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-2 pl-7 mt-1">
                    <div className="text-sm text-gray-500 italic">
                      "{p.text}"
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center justify-between mt-2 pt-3 border-t border-gray-100 gap-2 pl-7">
                    <div className="flex gap-2">
                      {p.isApproved ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f6ee] px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[#00a85a]">
                          Approved
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-yellow-700">
                          Pending
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium text-sm text-gray-900">{p.rating}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
            <span className="text-xs text-gray-500">
              Showing {filteredItems.length} testimonial(s)
            </span>
          </div>

        </div>

        {/* ─── Right Sidebar: Testimonial Details ─── */}
        <div 
          className={`absolute right-0 top-0 bottom-0 w-[360px] bg-white border-l border-gray-100 transition-transform duration-300 transform flex flex-col z-10 ${
            selectedItem ? 'translate-x-0 shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)]' : 'translate-x-full'
          }`}
        >
          {selectedItem && (
            <>
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <h3 className="text-base font-bold text-gray-900">Testimonial Details</h3>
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
                
                {/* Author Info */}
                <div className="flex flex-col gap-2 pb-2 border-b border-gray-100">
                  <h2 className="text-xl font-bold text-gray-900 leading-tight">
                    {selectedItem.name}
                  </h2>
                  <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-1">
                    <MapPin className="h-4 w-4 text-gray-400 shrink-0" />
                    <span>{selectedItem.location}</span>
                  </div>
                </div>

                {/* Rating & Status */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-xs text-gray-500 font-medium">Rating</span>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`h-4 w-4 ${i < selectedItem.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                      ))}
                      <span className="text-sm font-bold ml-1">{selectedItem.rating}/5</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-gray-500 font-medium">Status</span>
                    <div>
                      {selectedItem.isApproved ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f6ee] px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[#00a85a]">
                          <CheckCircle className="h-3 w-3" /> Approved
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-yellow-700">
                          <XCircle className="h-3 w-3" /> Pending
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Review Text */}
                <div className="space-y-3 pt-4 border-t border-gray-100">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Review Content</h4>
                  <div className="text-sm text-gray-700 bg-gray-50 p-4 rounded-xl border border-gray-100 min-h-[100px] whitespace-pre-wrap leading-relaxed relative italic">
                    "{selectedItem.text}"
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="pt-6 border-t border-gray-100 space-y-3">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Quick Actions</h4>
                  
                  <div className="flex flex-col gap-2">
                    {selectedItem.isApproved ? (
                      <Button variant="outline" className="w-full h-9 border-yellow-200 text-yellow-700 hover:bg-yellow-50" onClick={() => toggleApproval(selectedItem.id, false)}>
                        Mark as Pending
                      </Button>
                    ) : (
                      <Button className="w-full h-9 bg-[#00a85a] hover:bg-[#008f4c] text-white" onClick={() => toggleApproval(selectedItem.id, true)}>
                        Approve Testimonial
                      </Button>
                    )}
                    <Button variant="outline" className="w-full h-9 border-red-200 text-red-700 hover:bg-red-50" onClick={() => handleDelete(selectedItem.id)}>
                      Delete Testimonial
                    </Button>
                  </div>
                </div>

              </div>
            </>
          )}
        </div>
      </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="w-[95vw] sm:w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">{editingItem ? 'Edit Testimonial' : 'New Testimonial'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-gray-700">Author Name</Label>
              <Input className="h-10 rounded-xl" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-gray-700">Location</Label>
              <Input className="h-10 rounded-xl" value={form.location} onChange={e => setForm({...form, location: e.target.value})} required placeholder="e.g. New York, NY" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-gray-700">Rating (1-5)</Label>
              <Input className="h-10 rounded-xl" type="number" min="1" max="5" value={form.rating} onChange={e => setForm({...form, rating: e.target.value})} required />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-gray-700">Review Text</Label>
              <Textarea className="rounded-xl" value={form.text} onChange={e => setForm({...form, text: e.target.value})} rows={4} required />
            </div>
            <div className="flex items-center space-x-2 pt-2">
              <Checkbox id="isApproved" checked={form.isApproved} onCheckedChange={(checked) => setForm({...form, isApproved: checked as boolean})} />
              <Label htmlFor="isApproved" className="text-sm font-medium">Approved for display</Label>
            </div>
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" className="rounded-xl h-10" onClick={() => setShowModal(false)}>Cancel</Button>
              <Button type="submit" className="rounded-xl h-10 bg-[#005c42] hover:bg-[#004733] text-white">Save Testimonial</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
