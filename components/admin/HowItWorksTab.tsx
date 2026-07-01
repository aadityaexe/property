'use client';

import { useState, useEffect, useCallback } from "react"
import { useDebounce } from '@/hooks/use-debounce';
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Checkbox } from "@/components/ui/checkbox"
import { MoreHorizontal, Edit, Trash2, Plus, RefreshCw, X, Search, FileText } from "lucide-react"
import { TableSkeleton, CardSkeleton } from '@/components/ui/skeleton-loaders';

export function HowItWorksTab() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editingItem, setEditingItem] = useState<any>(null)
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);

  const [form, setForm] = useState({ stepNumber: '', title: '', description: '' })

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [selectedItem, setSelectedItem] = useState<any | null>(null)

  const loadItems = useCallback(async (showLoading = true) => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/v1/admin/how-it-works', { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      if (res.ok) {
        const json = await res.json()
        setItems(json.data)
        if (selectedItem) {
          const updated = (json.data || []).find((i: any) => i.id === selectedItem.id)
          if (updated) setSelectedItem(updated)
        }
      }
    } finally {
      setLoading(false)
    }
  }, [selectedItem])

  useEffect(() => { loadItems(false) }, [loadItems])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const token = localStorage.getItem('token')
    const method = editingItem ? 'PUT' : 'POST'
    const payload = editingItem ? { id: editingItem.id, ...form } : form

    const res = await fetch('/api/v1/admin/how-it-works', {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(payload)
    })

    if (res.ok) {
      setShowModal(false)
      loadItems(false)
    }
  }

  const handleDelete = async (id: string) => {
    const token = localStorage.getItem('token')
    await fetch(`/api/v1/admin/how-it-works?id=${id}`, {
      method: 'DELETE',
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })
    if (selectedItem?.id === id) setSelectedItem(null)
    loadItems(false)
  }

  const openNew = () => {
    setEditingItem(null)
    setForm({ stepNumber: String(items.length + 1), title: '', description: '' })
    setShowModal(true)
  }

  const openEdit = (p: any) => {
    setEditingItem(p)
    setForm({ stepNumber: String(p.stepNumber), title: p.title, description: p.description })
    setShowModal(true)
  }

  const filteredItems = items.filter(p => p.title.toLowerCase().includes(search.toLowerCase()))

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
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">How It Works Steps</h1>
          <p className="text-sm text-gray-500 mt-1">Manage the tutorial steps on the website</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="border-gray-200 text-gray-700 bg-white shadow-sm" onClick={() => loadItems()} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
          <Button className="bg-[#005c42] hover:bg-[#004733] text-white shadow-sm" onClick={openNew}>
            <Plus className="mr-2 h-4 w-4" /> Add Step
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
                placeholder="Search steps by title..."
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
                  
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Step</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Title</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Description</TableHead>
                  <TableHead className="py-3 text-right pr-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableSkeleton columns={5} />
                ) : filteredItems.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="h-32 text-center text-gray-500">No steps found.</TableCell></TableRow>
                ) : filteredItems.map((p) => {
                  const isSelected = selectedIds.has(p.id)
                  const isPanelOpenForThis = selectedItem?.id === p.id

                  return (
                    <TableRow 
                      key={p.id} 
                      className={`cursor-pointer transition-colors hover:bg-gray-50 ${isSelected || isPanelOpenForThis ? 'bg-gray-50' : ''}`}
                      onClick={() => setSelectedItem(p)}
                    >
                      
                      <TableCell className="py-4 font-mono font-semibold text-sm text-gray-900">{p.stepNumber}</TableCell>
                      <TableCell className="py-4">
                        <span className="font-bold text-sm text-gray-900 leading-tight truncate">{p.title}</span>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className="text-xs text-gray-500 line-clamp-2 max-w-[300px]">{p.description}</span>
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
                            <DropdownMenuItem onClick={() => { setSelectedItem(p); openEdit(p); }}>Edit</DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(p.id)}>Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden flex flex-col space-y-3 p-3 bg-gray-50/50">
            {loading ? (
              <CardSkeleton />
            ) : filteredItems.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No steps found.</div>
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
                        <span className="self-start text-[10px] font-bold text-[#005c42] bg-[#e6f6ee] px-2 py-0.5 rounded uppercase tracking-wide mb-1">
                          Step {p.stepNumber}
                        </span>
                        <span className="font-bold text-sm text-gray-900 leading-tight">{p.title}</span>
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
                          <DropdownMenuItem onClick={() => { setSelectedItem(p); openEdit(p); }}>Edit</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(p.id)}>Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-2 pl-7 mt-1">
                    <div className="text-xs text-gray-500 line-clamp-3">
                      {p.description}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
            <span className="text-xs text-gray-500">
              Showing {filteredItems.length} step(s)
            </span>
          </div>

        </div>

        {/* ─── Right Sidebar: Step Details ─── */}
        <div 
          className={`absolute right-0 top-0 bottom-0 w-full sm:w-[400px] bg-white border-l border-gray-100 transition-transform duration-300 transform flex flex-col z-10 ${
            selectedItem ? 'translate-x-0 shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)]' : 'translate-x-full'
          }`}
        >
          {selectedItem && (
            <>
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                <h3 className="text-base font-bold text-gray-900">Step Details</h3>
                <div className="flex items-center gap-1">
                  <button onClick={() => openEdit(selectedItem)} className="p-1 rounded-md text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors" title="Edit Step">
                    <Edit className="h-5 w-5" />
                  </button>
                  <button onClick={() => setSelectedItem(null)} className="p-1 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                
                {/* Info */}
                <div className="flex flex-col gap-3 pb-4 border-b border-gray-100">
                  <span className="self-start text-[10px] font-bold text-[#005c42] bg-[#e6f6ee] px-2 py-0.5 rounded uppercase tracking-wide">
                    Step {selectedItem.stepNumber}
                  </span>
                  <h2 className="text-xl font-bold text-gray-900 leading-snug break-words">
                    {selectedItem.title}
                  </h2>
                </div>

                {/* Description */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5" />
                    Description
                  </h4>
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {selectedItem.description}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="pt-6 border-t border-gray-100 space-y-3">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Quick Actions</h4>
                  
                  <div className="flex flex-col gap-2">
                    <Button variant="outline" className="w-full h-9 border-gray-200 text-gray-700 hover:bg-gray-50 flex items-center gap-2" onClick={() => openEdit(selectedItem)}>
                      <Edit className="h-4 w-4" /> Edit Step
                    </Button>
                    <Button variant="outline" className="w-full h-9 border-red-200 text-red-700 hover:bg-red-50 flex items-center gap-2" onClick={() => handleDelete(selectedItem.id)}>
                      <Trash2 className="h-4 w-4" /> Delete Step
                    </Button>
                  </div>
                </div>

              </div>
            </>
          )}
        </div>
      </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="w-[95vw] sm:w-full sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editingItem ? 'Edit Step' : 'New Step'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Step Number</Label>
              <Input type="number" value={form.stepNumber} onChange={e => setForm({...form, stepNumber: e.target.value})} required />
            </div>
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3} required />
            </div>
            <Button type="submit" className="w-full">Save</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
