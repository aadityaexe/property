'use client';

import { useEffect, useState, useCallback } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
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
import { TableSkeleton, CardSkeleton } from '@/components/ui/skeleton-loaders';
import { PropertySidebar } from './properties-tab/PropertySidebar';
import { PropertiesModals } from './properties-tab/PropertiesModals';
import { PropertiesTable } from './properties-tab/PropertiesTable';
import { PropertiesTabHeader } from './properties-tab/PropertiesTabHeader';

export function PropertiesTab() {
  const [properties, setProperties] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all'); // This maps to tabs: all, active, pending, sold, suspended, draft
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);
  const [typeFilter, setTypeFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [stats, setStats] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('grid');
  
  const [showModal, setShowModal] = useState(false);
  const [editingProperty, setEditingProperty] = useState<any>(null);
  const router = useRouter();
  
  // Selection and Sidebar State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedProperty, setSelectedProperty] = useState<any | null>(null);

  const [showDocModal, setShowDocModal] = useState(false);
  const [showAllDocsModal, setShowAllDocsModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [noteContent, setNoteContent] = useState('');
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docTitle, setDocTitle] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [visitTime, setVisitTime] = useState('');

  const [pageSize, setPageSize] = useState(10);

  const loadProperties = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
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
      if (debouncedSearch) p.set('search', debouncedSearch);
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
      if (showLoading) setLoading(false);
    }
  }, [page, pageSize, status, debouncedSearch, typeFilter, locationFilter]);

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
        loadProperties(false);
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
        loadProperties(false);
        if (selectedProperty?.id === id) setSelectedProperty({ ...selectedProperty, status: newStatus });
      } else toast.error('Failed to update status');
    } catch (e) {
      toast.error('Error updating status');
    }
  };

  const handleAddNote = async () => {
    if (!noteContent.trim() || !selectedProperty) return;
    try {
      const res = await fetch(`/api/v1/admin/properties/${selectedProperty.id}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: noteContent })
      });
      if (res.ok) {
        toast.success('Note added successfully');
        setNoteContent('');
        setShowNoteModal(false);
        loadProperties(false); // Refresh the list
        // Update the selected property in the sidebar immediately without closing it (I29)
        const data = await res.json();
        if (data.property) setSelectedProperty(data.property);
        else {
          const detailRes = await fetch(`/api/v1/admin/properties/${selectedProperty.id}`);
          if (detailRes.ok) {
            const detailJson = await detailRes.json();
            if (detailJson.data) setSelectedProperty(detailJson.data);
          }
        }
      } else {
        toast.error('Failed to add note');
      }
    } catch (err) {
      toast.error('Error adding note');
    }
  };

  const handleUploadDoc = async () => {
    if (!docFile || !docTitle || !selectedProperty) {
       toast.error('Document title and file are required');
       return;
    }
    try {
      const formData = new FormData();
      formData.append('title', docTitle);
      formData.append('file', docFile);
      
      const res = await fetch(`/api/v1/admin/properties/${selectedProperty.id}/documents`, {
        method: 'POST',
        body: formData
      });
      
      if (res.ok) {
        toast.success('Document uploaded successfully');
        setShowDocModal(false);
        setDocFile(null);
        setDocTitle('');
        loadProperties(false); // Refresh the list
        
        // Try to update the sidebar with new data (I29)
        const data = await res.json();
        if (data.property) setSelectedProperty(data.property);
        else {
          const detailRes = await fetch(`/api/v1/admin/properties/${selectedProperty.id}`);
          if (detailRes.ok) {
            const detailJson = await detailRes.json();
            if (detailJson.data) setSelectedProperty(detailJson.data);
          }
        }
      } else {
        toast.error('Failed to upload document');
      }
    } catch (err) {
      toast.error('Error uploading document');
    }
  };

  const handleScheduleVisit = async () => {
    if (!visitDate || !visitTime || !selectedProperty) {
       toast.error('Date and time are required');
       return;
    }
    try {
      const res = await fetch(`/api/v1/admin/properties/${selectedProperty.id}/visits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: visitDate, time: visitTime })
      });
      if (res.ok) {
        toast.success('Visit scheduled successfully');
        setShowVisitModal(false);
        setVisitDate('');
        setVisitTime('');
        loadProperties(false); // Refresh the list
        
        const data = await res.json();
        if (data.property) setSelectedProperty(data.property);
        else {
          const detailRes = await fetch(`/api/v1/admin/properties/${selectedProperty.id}`);
          if (detailRes.ok) {
            const detailJson = await detailRes.json();
            if (detailJson.data) setSelectedProperty(detailJson.data);
          }
        }
      } else {
        toast.error('Failed to schedule visit');
      }
    } catch (err) {
      toast.error('Error scheduling visit');
    }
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
  const getTrendStr = (val: number | undefined) => {
    if (val === undefined) return '0% vs last month';
    return `${val >= 0 ? '+' : ''}${val}% vs last month`;
  };

  const statCards = [
    { label: 'Total Properties', value: stats?.totalPropertiesCount || 0, trend: getTrendStr(stats?.trends?.totalProperties), trendUp: (stats?.trends?.totalProperties || 0) >= 0, iconBg: 'bg-[#e6f4ea]', iconColor: 'text-[#1e8e3e]', icon: 'home' },
    { label: 'Active Listings', value: stats?.activeListings || 0, trend: getTrendStr(stats?.trends?.activeListings), trendUp: (stats?.trends?.activeListings || 0) >= 0, iconBg: 'bg-[#e8f0fe]', iconColor: 'text-[#1a73e8]', icon: 'list' },
    { label: 'Under Verification', value: stats?.pendingProperties || 0, trend: getTrendStr(stats?.trends?.pendingProperties), trendUp: (stats?.trends?.pendingProperties || 0) >= 0, iconBg: 'bg-[#fef7e0]', iconColor: 'text-[#f29900]', icon: 'check' },
    { label: 'Sold / Closed', value: stats?.soldProperties || 0, trend: getTrendStr(stats?.trends?.soldProperties), trendUp: (stats?.trends?.soldProperties || 0) >= 0, iconBg: 'bg-[#e6f4ea]', iconColor: 'text-[#1e8e3e]', icon: 'verified' },
    { label: 'On Hold', value: stats?.suspendedProperties || 0, trend: getTrendStr(stats?.trends?.suspendedProperties), trendUp: (stats?.trends?.suspendedProperties || 0) >= 0, iconBg: 'bg-[#fce8e6]', iconColor: 'text-[#d93025]', icon: 'pause' },
    { label: 'Total Value', value: stats?.totalValue ? formatINR(stats.totalValue) : '₹0', trend: getTrendStr(stats?.trends?.totalValue), trendUp: (stats?.trends?.totalValue || 0) >= 0, iconBg: 'bg-[#fef7e0]', iconColor: 'text-[#f29900]', icon: 'rupee' },
  ];

    return (
    <div className="flex h-full w-full max-w-full flex-col gap-6 p-1 pb-10 min-w-0 ">
      
      <PropertiesTabHeader 
        setEditingProperty={setEditingProperty}
        setShowModal={setShowModal}
        statCards={statCards}
        status={status}
        setStatus={setStatus}
        setPage={setPage}
        exportCSV={exportCSV}
        search={search}
        setSearch={setSearch}
        typeFilter={typeFilter}
        setTypeFilter={setTypeFilter}
        locationFilter={locationFilter}
        setLocationFilter={setLocationFilter}
        statusLabel={statusLabel}
        viewMode={viewMode}
        setViewMode={setViewMode}
      />

      <div className="flex flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative min-w-0 max-w-full">
        
        <div className={`flex flex-col flex-1 min-w-0 overflow-hidden transition-all duration-300 ${selectedProperty ? 'lg:mr-[340px]' : ''}`}>
          <PropertiesTable 
            viewMode={viewMode}
            properties={properties}
            loading={loading}
            page={page}
            setPage={setPage}
            pageSize={pageSize}
            setPageSize={setPageSize}
            total={total}
            selectedIds={selectedIds}
            selectedProperty={selectedProperty}
            setSelectedProperty={setSelectedProperty}
            setEditingProperty={setEditingProperty}
            setShowModal={setShowModal}
            handleStatusChange={handleStatusChange}
            handleDelete={handleDelete}
            formatINR={formatINR}
            statusCls={statusCls}
            statusLabel={statusLabel}
            typeCls={typeCls}
          />
        </div>

        <PropertySidebar 
          selectedProperty={selectedProperty}
          setSelectedProperty={setSelectedProperty}
          statusLabel={statusLabel}
          statusCls={statusCls}
          formatINR={formatINR}
          setEditingProperty={setEditingProperty}
          setShowModal={setShowModal}
          handleStatusChange={handleStatusChange}
          handleDelete={handleDelete}
          setShowVisitModal={setShowVisitModal}
          setShowDocModal={setShowDocModal}
                setShowAllDocsModal={setShowAllDocsModal}
          setShowNoteModal={setShowNoteModal}
        />
      </div>
      
      <PropertiesModals 
        showModal={showModal}
        setShowModal={setShowModal}
        editingProperty={editingProperty}
        selectedProperty={selectedProperty}
        setSelectedProperty={setSelectedProperty}
        loadProperties={loadProperties}
        showNoteModal={showNoteModal}
        setShowNoteModal={setShowNoteModal}
        noteContent={noteContent}
        setNoteContent={setNoteContent}
        handleAddNote={handleAddNote}
        showDocModal={showDocModal}
        setShowDocModal={setShowDocModal}
        setDocFile={setDocFile}
        handleUploadDoc={handleUploadDoc}
        showVisitModal={showVisitModal}
        showAllDocsModal={showAllDocsModal}
        setShowAllDocsModal={setShowAllDocsModal}
        setShowVisitModal={setShowVisitModal}
        docTitle={docTitle}
        setDocTitle={setDocTitle}
        visitDate={visitDate}
        setVisitDate={setVisitDate}
        visitTime={visitTime}
        setVisitTime={setVisitTime}
        handleScheduleVisit={handleScheduleVisit}
      />
    </div>
  );
}