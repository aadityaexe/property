'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, RefreshCw, Eye, Plus, Calendar, Bell, MessageSquare, SlidersHorizontal, Download, List, Grid, MoreVertical, X, CheckCircle, Edit, MapPin, User, FileText, UploadCloud, CalendarClock } from 'lucide-react';
import { toast } from 'sonner';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { PropertyFormModal } from './PropertyFormModal';
import { useRouter } from 'next/navigation';

export function PropertiesTab() {
  const [properties, setProperties] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all'); // This maps to tabs: all, active, pending, sold, suspended, draft
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [stats, setStats] = useState<any>(null);
  
  const [showModal, setShowModal] = useState(false);
  const [editingProperty, setEditingProperty] = useState<any>(null);
  const router = useRouter();
  
  // Selection and Sidebar State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedProperty, setSelectedProperty] = useState<any | null>(null);

  const [showDocModal, setShowDocModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [noteContent, setNoteContent] = useState('');
  const [docFile, setDocFile] = useState<File | null>(null);

  const [pageSize, setPageSize] = useState(10);

  const loadProperties = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
      if (status !== 'all') {
        // Map UI tabs to DB statuses
        if (status === 'active') p.set('status', 'active,approved');
        else if (status === 'under_verification') p.set('status', 'pending');
        else if (status === 'sold') p.set('status', 'sold');
        else if (status === 'on_hold') p.set('status', 'suspended');
        else p.set('status', status);
      }
      if (search) p.set('search', search);
      if (typeFilter !== 'all') p.set('type', typeFilter);
      if (locationFilter !== 'all') p.set('location', locationFilter);

      const token = localStorage.getItem('token');
      const res = await fetch(`/api/v1/admin/properties?${p}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const json = await res.json();
        setProperties(json.data);
        setTotal(json.total);
      }
      
      // Also load dashboard stats for the top cards
      const statsRes = await fetch('/api/v1/admin/dashboard', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (statsRes.ok) {
        const statsJson = await statsRes.json();
        setStats(statsJson.data);
      }
    } catch (error) {
      console.error("Failed to load properties:", error);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, status, search, typeFilter, locationFilter]);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this property?')) return;
    try {
      const res = await fetch('/api/v1/admin/properties', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        toast.success('Property deleted');
        loadProperties();
        if (selectedProperty?.id === id) setSelectedProperty(null);
      } else toast.error('Failed to delete property');
    } catch (e) {
      toast.error('Error deleting property');
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const res = await fetch('/api/v1/admin/properties', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (res.ok) {
        toast.success(`Property marked as ${newStatus}`);
        loadProperties();
        if (selectedProperty?.id === id) setSelectedProperty({ ...selectedProperty, status: newStatus });
      } else toast.error('Failed to update status');
    } catch (e) {
      toast.error('Error updating status');
    }
  };

  const handleAddNote = async () => {
    if (!noteContent || !selectedProperty) return;
    try {
      const res = await fetch('/api/v1/admin/properties/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ propertyId: selectedProperty.id, content: noteContent }),
      });
      if (res.ok) {
        toast.success('Note added successfully');
        setShowNoteModal(false);
        setNoteContent('');
      } else toast.error('Failed to add note');
    } catch (e) {
      toast.error('Error adding note');
    }
  };

  const handleUploadDoc = async () => {
    if (!docFile || !selectedProperty) return;
    toast.success('Document uploaded successfully (mock integration)');
    setShowDocModal(false);
    setDocFile(null);
  };

  const handleScheduleVisit = async () => {
    toast.success('Visit scheduled successfully (mock integration)');
    setShowVisitModal(false);
  };

  const exportCSV = () => {
    if (properties.length === 0) return toast.error('No properties to export');
    const headers = ['ID', 'Title', 'Location', 'Price', 'Type', 'Status', 'Owner', 'Beds', 'Baths', 'Area'];
    const rows = properties.map(p => [
      p.id, `"${p.title}"`, `"${p.location}"`, p.price, p.listingType, p.status, `"${p.owner?.firstName || ''} ${p.owner?.lastName || ''}"`, p.beds || 0, p.baths || 0, p.area || 0
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `properties_export_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === properties.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(properties.map(p => p.id)));
    }
  };

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const formatINR = (n: number): string => {
    if (n >= 10_000_000) return `₹${(n / 10_000_000).toFixed(2)} Cr`;
    if (n >= 100_000) return `₹${(n / 100_000).toFixed(1)} L`;
    return `₹${n.toLocaleString('en-IN')}`;
  };

  const statusCls = (s: string) => {
    const m: Record<string, string> = {
      active: 'bg-[#e6f4ea] text-[#1e8e3e]',
      approved: 'bg-[#e6f4ea] text-[#1e8e3e]',
      pending: 'bg-[#fef7e0] text-[#f29900]',
      surveyor_assigned: 'bg-[#e8f0fe] text-[#1a73e8]',
      sold: 'bg-[#e6f4ea] text-[#1e8e3e]',
      suspended: 'bg-[#fce8e6] text-[#d93025]',
      rejected: 'bg-[#fce8e6] text-[#d93025]',
      draft: 'bg-gray-100 text-gray-700',
    };
    return m[s] || 'bg-gray-100 text-gray-700';
  };
  
  const statusLabel = (s: string) => {
    if (s === 'pending') return 'Under Verification';
    if (s === 'suspended') return 'On Hold';
    if (s === 'approved') return 'Active';
    return s;
  };

  const typeCls = (t: string) => {
    const m: Record<string, string> = {
      plot: 'bg-[#e6f4ea] text-[#1e8e3e]',
      apartment: 'bg-[#e8f0fe] text-[#1a73e8]',
      land: 'bg-[#f3e8fd] text-[#9333ea]',
      villa: 'bg-[#fef7e0] text-[#f29900]',
      commercial: 'bg-[#e8f0fe] text-[#1a73e8]',
    };
    return m[t] || 'bg-gray-100 text-gray-700';
  };

  // Stats Data
  const statCards = [
    { label: 'Total Properties', value: stats?.totalPropertiesCount || 0, trend: '+18% vs last month', trendUp: true, iconBg: 'bg-[#e6f4ea]', iconColor: 'text-[#1e8e3e]', icon: 'home' },
    { label: 'Active Listings', value: stats?.activeListings || 0, trend: '+12% vs last month', trendUp: true, iconBg: 'bg-[#e8f0fe]', iconColor: 'text-[#1a73e8]', icon: 'list' },
    { label: 'Under Verification', value: stats?.pendingProperties || 0, trend: '+5% vs last month', trendUp: true, iconBg: 'bg-[#fef7e0]', iconColor: 'text-[#f29900]', icon: 'check' },
    { label: 'Sold / Closed', value: stats?.soldProperties || 0, trend: '+22% vs last month', trendUp: true, iconBg: 'bg-[#e6f4ea]', iconColor: 'text-[#1e8e3e]', icon: 'verified' },
    { label: 'On Hold', value: stats?.suspendedProperties || 0, trend: '-8% vs last month', trendUp: false, iconBg: 'bg-[#fce8e6]', iconColor: 'text-[#d93025]', icon: 'pause' },
    { label: 'Total Value', value: stats?.totalValue ? formatINR(stats.totalValue) : '₹0', trend: '+24% vs last month', trendUp: true, iconBg: 'bg-[#fef7e0]', iconColor: 'text-[#f29900]', icon: 'rupee' },
  ];

  return (
    <div className="flex h-full w-full flex-col gap-6 p-1 pb-10">
      
      {/* ─── Top Header ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Property Management</h1>
          <p className="text-sm text-gray-500 mt-1">Manage all your properties, track status and verifications</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="border-gray-300 text-gray-700 bg-white">
            <Calendar className="mr-2 h-4 w-4 text-gray-500" />
            20 May 2025 - 20 Jun 2025
          </Button>
          <Button className="bg-[#004733] hover:bg-[#003324] text-white" onClick={() => { setEditingProperty(null); setShowModal(true); }}>
            <Plus className="mr-2 h-4 w-4" /> Add New Property
          </Button>
        </div>
      </div>

      {/* ─── Stats Cards ─── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((s, i) => (
          <Card key={i} className="border border-gray-100 shadow-sm bg-white rounded-xl overflow-hidden hover:shadow-md hover:border-[#a3e4c4] transition-all">
            <CardContent className="p-4 flex flex-col gap-3">
              <div className="flex justify-between items-start">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-gray-500">{s.label}</span>
                  <span className="text-2xl font-bold text-gray-900">{s.value}</span>
                </div>
                <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${s.iconBg}`}>
                  {/* Icon Placeholder based on string */}
                  {s.icon === 'home' && <svg className={`h-4 w-4 ${s.iconColor}`} fill="currentColor" viewBox="0 0 24 24"><path d="M12 3L2 12h3v8h6v-6h2v6h6v-8h3L12 3zm0 2.83l5 4.5V18h-2v-6H9v6H7v-7.67l5-4.5z"/></svg>}
                  {s.icon === 'list' && <svg className={`h-4 w-4 ${s.iconColor}`} fill="currentColor" viewBox="0 0 24 24"><path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z"/></svg>}
                  {s.icon === 'check' && <svg className={`h-4 w-4 ${s.iconColor}`} fill="currentColor" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>}
                  {s.icon === 'verified' && <svg className={`h-4 w-4 ${s.iconColor}`} fill="currentColor" viewBox="0 0 24 24"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>}
                  {s.icon === 'pause' && <svg className={`h-4 w-4 ${s.iconColor}`} fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>}
                  {s.icon === 'rupee' && <span className={`text-sm font-bold ${s.iconColor}`}>₹</span>}
                </div>
              </div>
              <div className="flex items-center gap-1 mt-1">
                {s.trendUp ? (
                  <svg className="h-3 w-3 text-[#1e8e3e]" fill="currentColor" viewBox="0 0 24 24"><path d="M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z"/></svg>
                ) : (
                  <svg className="h-3 w-3 text-[#d93025]" fill="currentColor" viewBox="0 0 24 24"><path d="M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z"/></svg>
                )}
                <span className={`text-[11px] font-semibold ${s.trendUp ? 'text-[#1e8e3e]' : 'text-[#d93025]'}`}>{s.trend}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ─── Main Content Area (Table + Sidebar) ─── */}
      <div className="flex bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative">
        
        {/* ─── Table Section ─── */}
        <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ${selectedProperty ? 'lg:mr-[340px]' : ''}`}>
          
          {/* Tabs */}
          <div className="flex items-center justify-between border-b border-gray-100 px-4 bg-white/50">
            <div className="flex items-center gap-6">
              {[
                { id: 'all', label: 'All Properties' },
                { id: 'active', label: 'Active' },
                { id: 'under_verification', label: 'Under Verification' },
                { id: 'sold', label: 'Sold' },
                { id: 'on_hold', label: 'On Hold' },
                { id: 'draft', label: 'Draft' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => { setStatus(tab.id); setPage(1); }}
                  className={`py-3.5 text-sm font-bold transition-all border-b-2 relative top-[1px] ${
                    status === tab.id 
                      ? 'border-[#004733] text-[#004733]' 
                      : 'border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            
            <div className="flex items-center gap-3 py-2">
              <Button variant="outline" size="sm" className="h-8 px-3 bg-white text-gray-700 shadow-sm border-gray-200" onClick={exportCSV}>
                <Download className="mr-1.5 h-3.5 w-3.5" /> Export
              </Button>
              <div className="flex bg-gray-100 p-0.5 rounded-md border border-gray-200 shadow-inner">
                <button className="p-1.5 rounded bg-white shadow-sm text-[#004733]"><List className="h-4 w-4" /></button>
                <button className="p-1.5 rounded text-gray-400 hover:text-gray-700 transition-colors"><Grid className="h-4 w-4" /></button>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="p-3 flex flex-wrap items-center gap-3 bg-white border-b border-gray-100">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by property ID, owner, location..."
                className="pl-9 h-9 bg-white border-gray-200 text-sm shadow-sm"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
            <Button variant="outline" className="h-9 px-3 bg-white text-gray-700 font-semibold border-gray-200 shadow-sm">
              <SlidersHorizontal className="mr-2 h-4 w-4 text-gray-500" />
              Filters
            </Button>
            <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(1); }}>
              <SelectTrigger className="w-[130px] h-9 bg-white border-gray-200 font-medium shadow-sm"><SelectValue placeholder="All Type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Type</SelectItem>
                <SelectItem value="apartment">Apartment</SelectItem>
                <SelectItem value="villa">Villa</SelectItem>
                <SelectItem value="plot">Plot</SelectItem>
                <SelectItem value="commercial">Commercial</SelectItem>
              </SelectContent>
            </Select>
            <Select value={locationFilter} onValueChange={(v) => { setLocationFilter(v); setPage(1); }}>
              <SelectTrigger className="w-[140px] h-9 bg-white border-gray-200 font-medium shadow-sm"><SelectValue placeholder="All Location" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Location</SelectItem>
                <SelectItem value="patna">Patna</SelectItem>
                <SelectItem value="gaya">Gaya</SelectItem>
                <SelectItem value="bhagalpur">Bhagalpur</SelectItem>
                <SelectItem value="muzaffarpur">Muzaffarpur</SelectItem>
              </SelectContent>
            </Select>
            <Select value={status === 'all' ? 'pending' : status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
              <SelectTrigger className="w-[130px] h-9 bg-white border-gray-200 font-medium shadow-sm"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="sold">Sold</SelectItem>
                <SelectItem value="suspended">On Hold</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="ghost" className="h-9 px-3 text-xs font-bold text-gray-500 hover:text-gray-900 border border-gray-200/50 hover:bg-gray-50 shadow-sm" onClick={() => { setSearch(''); setStatus('all'); setTypeFilter('all'); setLocationFilter('all'); setPage(1); }}>
              Reset Filters
            </Button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-white hover:bg-white border-y border-gray-100">
                <TableRow className="hover:bg-white">
                  <TableHead className="w-12 pl-4 py-3">
                    <Checkbox checked={selectedIds.size === properties.length && properties.length > 0} onCheckedChange={toggleSelectAll} className="border-gray-300" />
                  </TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Property Details</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Property ID</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Type</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Location</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Owner</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Price</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</TableHead>
                  <TableHead className="py-3 text-right pr-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={10} className="h-32 text-center text-gray-500">Loading...</TableCell></TableRow>
                ) : properties.length === 0 ? (
                  <TableRow><TableCell colSpan={10} className="h-32 text-center text-gray-500">No properties found.</TableCell></TableRow>
                ) : properties.map((p, index) => {
                  const isSelected = selectedIds.has(p.id);
                  const isPanelOpenForThis = selectedProperty?.id === p.id;
                  const displayId = `PBC-${p.listingType === 'apartment' ? 'APT' : p.listingType === 'plot' || p.listingType === 'land' ? 'LND' : 'VIL'}-2025-${String(index + 12).padStart(5, '0')}`;

                  return (
                    <TableRow 
                      key={p.id} 
                      className={`cursor-pointer transition-colors hover:bg-gray-50 ${isSelected || isPanelOpenForThis ? 'bg-gray-50' : ''}`}
                      onClick={() => setSelectedProperty({...p, displayId})}
                    >
                      <TableCell className="pl-4 py-4" onClick={(e) => e.stopPropagation()}>
                        <Checkbox checked={isSelected} onCheckedChange={() => toggleSelect(p.id)} className="border-gray-300" />
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-14 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                            {p.imageUrl ? (
                              <img src={p.imageUrl} alt={p.title} className="h-full w-full object-cover" />
                            ) : (
                              <div className="h-full w-full bg-gray-200 flex items-center justify-center">
                                <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 24 24"><path d="M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-4.86 8.86l-3 3.87L9 13.14 6 17h12l-3.86-5.14z"/></svg>
                              </div>
                            )}
                          </div>
                          <div className="flex flex-col max-w-[150px]">
                            <span className="text-sm font-semibold text-gray-900 truncate">{p.title}</span>
                            <span className="text-[11px] text-gray-500">{p.area || 1000} Sq.ft</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4 text-xs font-medium text-gray-600">{displayId}</TableCell>
                      <TableCell className="py-4">
                        <Badge variant="outline" className={`border-none px-2 py-1 text-[11px] capitalize font-medium ${typeCls(p.listingType)}`}>
                          {p.listingType}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-4 text-xs text-gray-600 truncate max-w-[120px]">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-gray-400" /> {p.location}
                        </div>
                      </TableCell>
                      <TableCell className="py-4 text-xs text-gray-900 font-medium">{p.owner ? `${p.owner.firstName || ''} ${p.owner.lastName || ''}`.trim() || p.owner.email : 'Admin'}</TableCell>
                      <TableCell className="py-4 text-sm font-semibold text-gray-900">{formatINR(p.price)}</TableCell>
                      <TableCell className="py-4">
                        <span className={`px-2.5 py-1 rounded-md text-[11px] font-semibold capitalize ${statusCls(p.status)}`}>
                          {statusLabel(p.status)}
                        </span>
                      </TableCell>
                      <TableCell className="py-4 pr-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-900">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => router.push(`/dashboard/admin/properties/${p.id}`)}>View Details</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => { setEditingProperty(p); setShowModal(true); }}>Edit Property</DropdownMenuItem>
                            {p.status !== 'approved' && <DropdownMenuItem onClick={() => handleStatusChange(p.id, 'approved')}>Activate</DropdownMenuItem>}
                            {p.status === 'approved' && <DropdownMenuItem onClick={() => handleStatusChange(p.id, 'draft')}>Deactivate</DropdownMenuItem>}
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

          {/* Pagination Footer */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
            <span className="text-xs text-gray-500">
              Showing {total === 0 ? 0 : (page - 1) * pageSize + 1} to {Math.min(page * pageSize, total)} of {total} properties
            </span>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" className="h-8 w-8 p-0" disabled={page === 1} onClick={() => setPage(p => p - 1)}>&lt;</Button>
              {Array.from({ length: Math.min(5, Math.ceil(total / pageSize)) }).map((_, i) => {
                const pageNum = i + 1;
                return (
                  <Button 
                    key={pageNum}
                    variant={page === pageNum ? "default" : "outline"}
                    size="sm" 
                    className={`h-8 w-8 p-0 ${page === pageNum ? 'bg-[#004733] text-white hover:bg-[#003324] border-none' : 'text-gray-600'}`}
                    onClick={() => setPage(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}
              {Math.ceil(total / pageSize) > 5 && <span className="px-2 text-gray-400">...</span>}
              {Math.ceil(total / pageSize) > 5 && (
                 <Button variant="outline" size="sm" className="h-8 w-8 p-0 text-gray-600" onClick={() => setPage(Math.ceil(total / pageSize))}>{Math.ceil(total / pageSize)}</Button>
              )}
              <Button variant="outline" size="sm" className="h-8 w-8 p-0" disabled={page * pageSize >= total} onClick={() => setPage(p => p + 1)}>&gt;</Button>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Rows per page</span>
              <Select value={pageSize.toString()} onValueChange={(v) => { setPageSize(Number(v)); setPage(1); }}>
                <SelectTrigger className="h-8 w-16 text-xs bg-white"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="10">10</SelectItem><SelectItem value="20">20</SelectItem><SelectItem value="50">50</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* ─── Right Sidebar: Property Overview ─── */}
        <div 
          className={`absolute right-0 top-0 bottom-0 w-[340px] bg-white border-l border-gray-100 transition-transform duration-300 transform flex flex-col z-10 ${
            selectedProperty ? 'translate-x-0 shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)]' : 'translate-x-full'
          }`}
        >
          {selectedProperty && (
            <>
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
                <h3 className="text-base font-bold text-gray-900">Property Overview</h3>
                <button onClick={() => setSelectedProperty(null)} className="p-1 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                
                {/* Image & Main Info */}
                <div>
                  <div className="relative h-40 w-full rounded-xl overflow-hidden bg-gray-100 mb-3">
                    {selectedProperty.imageUrl ? (
                      <img src={selectedProperty.imageUrl} alt={selectedProperty.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full bg-gray-200 flex items-center justify-center">
                        <svg className="h-8 w-8 text-gray-400" fill="currentColor" viewBox="0 0 24 24"><path d="M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-4.86 8.86l-3 3.87L9 13.14 6 17h12l-3.86-5.14z"/></svg>
                      </div>
                    )}
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase bg-[#004733]/80 text-white backdrop-blur-sm">
                      {statusLabel(selectedProperty.status)}
                    </div>
                    <div className="absolute top-2 right-2 h-7 w-7 rounded-full bg-white/90 flex items-center justify-center text-gray-600 shadow-sm backdrop-blur-sm cursor-pointer hover:bg-white hover:text-red-500 transition-colors">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
                    </div>
                    <div className="absolute bottom-2 left-2 bg-black/60 text-white text-[10px] px-2 py-1 rounded flex items-center gap-1 backdrop-blur-sm">
                      <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                      1 / 6
                    </div>
                  </div>

                  <h2 className="text-lg font-bold text-gray-900 leading-tight">{selectedProperty.title}</h2>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-xs text-gray-500 font-medium">{selectedProperty.displayId}</p>
                  </div>
                </div>

                {/* Details List */}
                <div className="space-y-3 border-t border-gray-100 pt-4">
                  {[
                    { icon: MapPin, label: 'Location', value: selectedProperty.location },
                    { icon: <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16v16H4zM4 9h16M9 4v16"/></svg>, label: 'Area', value: `${selectedProperty.area || 1000} Sq.ft` },
                    { icon: User, label: 'Owner', value: selectedProperty.owner ? `${selectedProperty.owner.firstName || ''} ${selectedProperty.owner.lastName || ''}`.trim() || selectedProperty.owner.email : 'Admin' },
                    { icon: <span className="font-bold">₹</span>, label: 'Price', value: formatINR(selectedProperty.price) },
                    { icon: CalendarClock, label: 'Added On', value: new Date(selectedProperty.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-gray-500">
                        {typeof item.icon === 'function' ? <item.icon className="h-3.5 w-3.5" /> : <div className="flex h-3.5 w-3.5 items-center justify-center">{item.icon}</div>}
                        <span>{item.label}</span>
                      </div>
                      <span className="font-semibold text-gray-900">{item.value}</span>
                    </div>
                  ))}
                  
                  <div className="flex items-center justify-between text-sm pt-1">
                    <div className="flex items-center gap-2 text-gray-500">
                      <User className="h-3.5 w-3.5" />
                      <span>Assigned To</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-gray-50 pr-2 rounded-full overflow-hidden border border-gray-200">
                      <div className="h-6 w-6 bg-[#004733] text-white flex items-center justify-center text-[10px] font-bold">AR</div>
                      <span className="font-semibold text-xs text-gray-900">Aman Raj</span>
                    </div>
                  </div>
                </div>

                <Button className="w-full bg-[#004733] hover:bg-[#003324] text-white shadow-sm mt-2" onClick={() => router.push(`/dashboard/admin/properties/${selectedProperty.id}`)}>
                  View Full Details
                </Button>

                {/* Quick Actions */}
                <div className="border-t border-gray-100 pt-4">
                  <h4 className="text-sm font-bold text-gray-900 mb-3">Quick Actions</h4>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { icon: Edit, label: 'Edit Property', onClick: () => { setEditingProperty(selectedProperty); setShowModal(true); } },
                      { icon: UploadCloud, label: 'Upload Docs', onClick: () => setShowDocModal(true) },
                      { icon: FileText, label: 'Add Note', onClick: () => setShowNoteModal(true) },
                      { icon: Calendar, label: 'Schedule Visit', onClick: () => setShowVisitModal(true) },
                    ].map((action, i) => (
                      <button key={i} onClick={action.onClick} className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-lg border border-gray-100 bg-white hover:bg-gray-50 hover:border-gray-200 transition-all text-gray-600 group">
                        <action.icon className="h-4 w-4 group-hover:text-[#004733]" />
                        <span className="text-[9px] font-semibold text-center leading-tight">{action.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Documents */}
                <div className="border-t border-gray-100 pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-bold text-gray-900">Documents (3/6 Verified)</h4>
                    <span className="text-xs text-[#004733] font-semibold cursor-pointer hover:underline">View All</span>
                  </div>
                  <div className="flex justify-between items-center px-2">
                    {[
                      { label: 'Registry', status: 'Verified', color: 'text-[#1e8e3e]' },
                      { label: 'LPC', status: 'Verified', color: 'text-[#1e8e3e]' },
                      { label: 'Mutation', status: 'Pending', color: 'text-[#f29900]' },
                      { label: 'Tax Receipt', status: 'Verified', color: 'text-[#1e8e3e]' },
                      { label: 'Aadhaar', status: 'Pending', color: 'text-[#f29900]' },
                      { label: 'Others', status: 'Pending', color: 'text-gray-400' },
                    ].map((doc, i) => (
                      <div key={i} className="flex flex-col items-center gap-1">
                        <FileText className={`h-5 w-5 ${doc.status === 'Verified' ? 'text-[#004733]' : 'text-gray-300'}`} />
                        <span className="text-[9px] font-semibold text-gray-700">{doc.label}</span>
                        <span className={`text-[8px] font-bold ${doc.color}`}>{doc.status}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="border-t border-gray-100 pt-4 pb-2">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-bold text-gray-900">Recent Activity</h4>
                    <span className="text-xs text-[#004733] font-semibold cursor-pointer hover:underline">View All</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 h-6 w-6 rounded-full bg-[#e6f4ea] flex items-center justify-center shrink-0">
                      <CheckCircle className="h-3 w-3 text-[#1e8e3e]" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-gray-900 leading-tight">Verification request submitted</p>
                      <p className="text-[10px] text-gray-500 mt-0.5">by Aman Raj</p>
                    </div>
                    <span className="text-[10px] text-gray-400 shrink-0">1 hr ago</span>
                  </div>
                </div>

              </div>
            </>
          )}
        </div>
      </div>
      
      <PropertyFormModal 
        open={showModal} 
        onOpenChange={setShowModal} 
        property={editingProperty} 
        onSuccess={() => {
          loadProperties();
          if (editingProperty && selectedProperty?.id === editingProperty.id) {
            // Need to reload selected property data, setting to null closes panel
            setSelectedProperty(null); 
          }
        }} 
      />

      <Dialog open={showNoteModal} onOpenChange={setShowNoteModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Note for Property</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <textarea
              className="w-full p-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#004733]"
              rows={4}
              placeholder="Enter your administrative note here..."
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNoteModal(false)}>Cancel</Button>
            <Button className="bg-[#004733] hover:bg-[#003324] text-white" onClick={handleAddNote}>Save Note</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showDocModal} onOpenChange={setShowDocModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Document</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Input type="file" onChange={(e) => setDocFile(e.target.files?.[0] || null)} />
            <p className="text-xs text-gray-500">Allowed formats: PDF, JPG, PNG.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDocModal(false)}>Cancel</Button>
            <Button className="bg-[#004733] hover:bg-[#003324] text-white" onClick={handleUploadDoc}>Upload</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showVisitModal} onOpenChange={setShowVisitModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule Visit</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold">Date</label>
              <Input type="date" />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold">Time</label>
              <Input type="time" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowVisitModal(false)}>Cancel</Button>
            <Button className="bg-[#004733] hover:bg-[#003324] text-white" onClick={handleScheduleVisit}>Schedule</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
