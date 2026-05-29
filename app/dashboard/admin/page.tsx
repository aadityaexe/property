'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { DashboardShell } from '@/components/dashboard-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ImageUpload } from '@/components/image-upload';
import {
  Users,
  Building,
  AlertCircle,
  CheckCircle,
  Clock,
  FileText,
  Search,
  Shield,
  Ban,
  Trash2,
  Edit,
  RefreshCw,
  UserCheck,
  XCircle,
  MoreHorizontal,
  Plus,
  MessageSquare,
} from 'lucide-react';
import { ServicesTab } from '@/components/admin/ServicesTab';
import { GovtServicesTab } from '@/components/admin/GovtServicesTab';
import { BlogTab } from '@/components/admin/BlogTab';
import { TestimonialsTab } from '@/components/admin/TestimonialsTab';
import { HowItWorksTab } from '@/components/admin/HowItWorksTab';

/* ─── Types ─── */

interface DashboardStats {
  totalUsers: number;
  activeListings: number;
  pendingProperties: number;
  totalDocuments: number;
  pendingDocuments: number;
  pendingCommissions: number;
}

interface AdminUser {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  role: string;
  status: string;
  createdAt: string;
}

interface AdminProperty {
  id: string;
  title: string;
  description: string | null;
  location: string;
  price: number;
  status: string;
  listingType: string;
  beds: number;
  baths: number;
  area: number;
  imageUrl: string | null;
  createdAt: string;
  owner: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string;
  };
}

/* ─── Constants ─── */

const ROLES = ['buyer', 'seller', 'agent', 'surveyor', 'government', 'admin', 'renter'];
const STATUSES = ['active', 'suspended', 'banned'];
const PROP_STATUSES = ['active', 'pending', 'sold', 'draft'];
const LISTING_TYPES = ['villa', 'apartment', 'land', 'commercial', 'duplex'];
const PAGE_SIZE = 15;

const EMPTY_PROP_FORM = {
  title: '',
  location: '',
  price: '',
  beds: '',
  baths: '',
  area: '',
  listingType: 'apartment',
  description: '',
  imageUrl: '',
  ownerId: '',
};

/* ─── Helpers ─── */

function getToken(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem('token') || '';
}

async function apiFetch(url: string, options: RequestInit = {}) {
  const token = getToken();
  return fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers as Record<string, string> | undefined),
    },
  });
}

function formatINR(n: number): string {
  if (n >= 10_000_000) return `₹${(n / 10_000_000).toFixed(2)}Cr`;
  if (n >= 100_000) return `₹${(n / 100_000).toFixed(1)}L`;
  return `₹${n.toLocaleString('en-IN')}`;
}

function roleCls(role: string): string {
  const m: Record<string, string> = {
    seller: 'bg-blue-100 text-blue-700',
    buyer: 'bg-green-100 text-green-700',
    agent: 'bg-purple-100 text-purple-700',
    surveyor: 'bg-orange-100 text-orange-700',
    admin: 'bg-red-100 text-red-700',
    government: 'bg-yellow-100 text-yellow-700',
    renter: 'bg-teal-100 text-teal-700',
  };
  return m[role] ?? 'bg-gray-100 text-gray-700';
}

function statusCls(status: string): string {
  const m: Record<string, string> = {
    active: 'bg-green-100 text-green-700',
    pending: 'bg-yellow-100 text-yellow-700',
    suspended: 'bg-red-100 text-red-700',
    banned: 'bg-red-200 text-red-800',
    flagged: 'bg-orange-100 text-orange-700',
    sold: 'bg-blue-100 text-blue-700',
    draft: 'bg-gray-100 text-gray-600',
  };
  return m[status] ?? 'bg-gray-100 text-gray-700';
}

function userName(u: Pick<AdminUser, 'firstName' | 'lastName' | 'email'>): string {
  const full = `${u.firstName ?? ''} ${u.lastName ?? ''}`.trim();
  return full || u.email;
}

function SkeletonRows({ cols, rows = 8 }: { cols: number; rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <TableRow key={i}>
          {Array.from({ length: cols }).map((__, j) => (
            <TableCell key={j}>
              <div className="h-4 rounded bg-muted animate-pulse" />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

/* ─── Component ─── */

function AdminDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState('users');

  useEffect(() => {
    if (tabParam) {
      const validTabs = ['users', 'properties', 'inquiries', 'tours', 'notifications', 'services', 'govt-services', 'blog', 'testimonials', 'how-it-works'];
      if (validTabs.includes(tabParam)) {
        setActiveTab(tabParam);
      }
    }
  }, [tabParam]);

  /* ─── View mode ─── */
  const isOverview = !tabParam

  const sectionTitles: Record<string, { label: string }> = {
    'users':        { label: 'User Management' },
    'properties':   { label: 'Properties' },
    'inquiries':    { label: 'Inquiries' },
    'tours':        { label: 'Tours' },
    'notifications':{ label: 'Send Notification' },
    'services':     { label: 'Services' },
    'govt-services':{ label: 'Govt Services' },
    'blog':         { label: 'Blog' },
    'testimonials': { label: 'Testimonials' },
    'how-it-works': { label: 'How It Works' },
  }
  const currentSection = sectionTitles[activeTab]

  /* Stats */
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  /* Users */
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [userRole, setUserRole] = useState('all');
  const [userStatus, setUserStatus] = useState('all');
  const [userPage, setUserPage] = useState(1);

  /* Properties */
  const [properties, setProperties] = useState<AdminProperty[]>([]);
  const [propsTotal, setPropsTotal] = useState(0);
  const [propsLoading, setPropsLoading] = useState(false);
  const [propSearch, setPropSearch] = useState('');
  const [propStatus, setPropStatus] = useState('all');
  const [propPage, setPropPage] = useState(1);

  /* Inquiries */
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [inquiriesTotal, setInquiriesTotal] = useState(0);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);
  const [inquiryStatus, setInquiryStatus] = useState('all');
  const [inquiryPage, setInquiryPage] = useState(1);

  /* Tours */
  const [tours, setTours] = useState<any[]>([]);
  const [toursTotal, setToursTotal] = useState(0);
  const [toursLoading, setToursLoading] = useState(false);
  const [tourStatus, setTourStatus] = useState('all');
  const [tourPage, setTourPage] = useState(1);
  const [updatingTourId, setUpdatingTourId] = useState<string | null>(null);

  /* Notifications */
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifUserId, setNotifUserId] = useState('all');
  const [notifSending, setNotifSending] = useState(false);

  /* Edit User Dialog */
  const [editUser, setEditUser] = useState<AdminUser | null>(null);
  const [editRole, setEditRole] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [editLoading, setEditLoading] = useState(false);

  /* Delete User Dialog */
  const [deleteUserId, setDeleteUserId] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  /* Add Property Dialog */
  const [showAddProp, setShowAddProp] = useState(false);
  const [addPropForm, setAddPropForm] = useState({ ...EMPTY_PROP_FORM });
  const [addPropLoading, setAddPropLoading] = useState(false);

  /* Edit Property Dialog */
  const [editProp, setEditProp] = useState<AdminProperty | null>(null);
  const [editPropForm, setEditPropForm] = useState({ ...EMPTY_PROP_FORM });
  const [editPropLoading, setEditPropLoading] = useState(false);

  /* Delete Property Dialog */
  const [deletePropId, setDeletePropId] = useState<string | null>(null);
  const [deletePropLoading, setDeletePropLoading] = useState(false);

  /* ─── Data Loaders ─── */

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await apiFetch('/api/v1/admin/dashboard');
      if (res.ok) {
        const json = await res.json();
        setStats(json.data);
      }
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const p = new URLSearchParams({ page: String(userPage), pageSize: String(PAGE_SIZE) });
      if (userSearch) p.set('search', userSearch);
      if (userRole !== 'all') p.set('role', userRole);
      if (userStatus !== 'all') p.set('status', userStatus);
      const res = await apiFetch(`/api/v1/admin/users?${p}`);
      if (res.ok) {
        const json = await res.json();
        setUsers(json.data);
        setUsersTotal(json.total);
      }
    } finally {
      setUsersLoading(false);
    }
  }, [userPage, userSearch, userRole, userStatus]);

  const loadProperties = useCallback(async () => {
    setPropsLoading(true);
    try {
      const p = new URLSearchParams({ page: String(propPage), pageSize: String(PAGE_SIZE) });
      if (propSearch) p.set('search', propSearch);
      if (propStatus !== 'all') p.set('status', propStatus);
      const res = await apiFetch(`/api/v1/admin/properties?${p}`);
      if (res.ok) {
        const json = await res.json();
        setProperties(json.data);
        setPropsTotal(json.total);
      }
    } finally {
      setPropsLoading(false);
    }
  }, [propPage, propSearch, propStatus]);

  const loadInquiries = useCallback(async () => {
    setInquiriesLoading(true);
    try {
      const p = new URLSearchParams({ page: String(inquiryPage), pageSize: String(PAGE_SIZE) });
      if (inquiryStatus !== 'all') p.set('status', inquiryStatus);
      const res = await apiFetch(`/api/v1/admin/inquiries?${p}`);
      if (res.ok) {
        const json = await res.json();
        setInquiries(json.data);
        setInquiriesTotal(json.total);
      }
    } finally {
      setInquiriesLoading(false);
    }
  }, [inquiryPage, inquiryStatus]);

  const loadTours = useCallback(async () => {
    setToursLoading(true);
    try {
      const p = new URLSearchParams({ page: String(tourPage), pageSize: String(PAGE_SIZE) });
      if (tourStatus !== 'all') p.set('status', tourStatus);
      const res = await apiFetch(`/api/v1/admin/tours?${p}`);
      if (res.ok) {
        const json = await res.json();
        setTours(json.data);
        setToursTotal(json.total);
      }
    } finally {
      setToursLoading(false);
    }
  }, [tourPage, tourStatus]);

  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => { loadUsers(); }, [loadUsers]);
  useEffect(() => { loadProperties(); }, [loadProperties]);
  useEffect(() => { loadInquiries(); }, [loadInquiries]);
  useEffect(() => { loadTours(); }, [loadTours]);

  const handleUpdateTourStatus = async (id: string, status: string) => {
    setUpdatingTourId(id);
    try {
      const res = await apiFetch('/api/v1/admin/tours', {
        method: 'PUT',
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        loadTours();
        loadStats();
      }
    } finally {
      setUpdatingTourId(null);
    }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotifSending(true);
    try {
      const res = await apiFetch('/api/v1/admin/notifications', {
        method: 'POST',
        body: JSON.stringify({
          userId: notifUserId,
          title: notifTitle,
          message: notifMessage,
        }),
      });
      if (res.ok) {
        alert('Notification sent successfully!');
        setNotifTitle('');
        setNotifMessage('');
        loadStats();
      } else {
        alert('Failed to send notification');
      }
    } finally {
      setNotifSending(false);
    }
  };

  const handleMessageUser = async (targetUserId: string) => {
    const res = await apiFetch('/api/v1/chat/initiate', {
      method: 'POST',
      body: JSON.stringify({ targetUserId }),
    });
    if (res.ok) {
      router.push('/dashboard/chat');
    } else {
      alert('Failed to initiate chat');
    }
  };

  /* ─── User Actions ─── */

  const quickUpdateUser = async (id: string, data: Partial<{ role: string; status: string }>) => {
    await apiFetch(`/api/v1/admin/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    loadUsers();
    loadStats();
  };

  const handleSaveUser = async () => {
    if (!editUser) return;
    setEditLoading(true);
    try {
      const res = await apiFetch(`/api/v1/admin/users/${editUser.id}`, {
        method: 'PUT',
        body: JSON.stringify({ role: editRole, status: editStatus }),
      });
      if (res.ok) {
        setEditUser(null);
        loadUsers();
        loadStats();
      }
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteUserId) return;
    setDeleteLoading(true);
    try {
      const res = await apiFetch(`/api/v1/admin/users/${deleteUserId}`, { method: 'DELETE' });
      if (res.ok) {
        setDeleteUserId(null);
        loadUsers();
        loadStats();
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  /* ─── Property Actions ─── */

  const handlePropertyStatus = async (id: string, status: string) => {
    const res = await apiFetch('/api/v1/admin/properties', {
      method: 'PUT',
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      loadProperties();
      loadStats();
    }
  };

  const handleAddProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddPropLoading(true);
    try {
      const res = await apiFetch('/api/v1/admin/properties', {
        method: 'POST',
        body: JSON.stringify(addPropForm),
      });
      if (res.ok) {
        setShowAddProp(false);
        setAddPropForm({ ...EMPTY_PROP_FORM });
        loadProperties();
        loadStats();
      }
    } finally {
      setAddPropLoading(false);
    }
  };

  const openEditProp = (p: AdminProperty) => {
    setEditProp(p);
    setEditPropForm({
      title: p.title,
      location: p.location,
      price: String(p.price),
      beds: String(p.beds),
      baths: String(p.baths),
      area: String(p.area),
      listingType: p.listingType,
      description: p.description || '',
      imageUrl: p.imageUrl || '',
      ownerId: p.owner.id,
    });
  };

  const handleEditProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProp) return;
    setEditPropLoading(true);
    try {
      const res = await apiFetch('/api/v1/admin/properties', {
        method: 'PUT',
        body: JSON.stringify({ id: editProp.id, ...editPropForm }),
      });
      if (res.ok) {
        setEditProp(null);
        loadProperties();
        loadStats();
      }
    } finally {
      setEditPropLoading(false);
    }
  };

  const handleDeleteProperty = async () => {
    if (!deletePropId) return;
    setDeletePropLoading(true);
    try {
      const res = await apiFetch('/api/v1/admin/properties', {
        method: 'DELETE',
        body: JSON.stringify({ id: deletePropId }),
      });
      if (res.ok) {
        setDeletePropId(null);
        loadProperties();
        loadStats();
      }
    } finally {
      setDeletePropLoading(false);
    }
  };

  /* ─── Stat Cards ─── */

  const statCards = [
    { label: 'Total Users', value: stats?.totalUsers ?? 0, icon: Users, color: 'bg-blue-500/10 text-blue-600' },
    { label: 'Active Listings', value: stats?.activeListings ?? 0, icon: Building, color: 'bg-green-500/10 text-green-600' },
    { label: 'Pending Approval', value: stats?.pendingProperties ?? 0, icon: Clock, color: 'bg-amber-500/10 text-amber-600' },
    { label: 'Total Documents', value: stats?.totalDocuments ?? 0, icon: FileText, color: 'bg-violet-500/10 text-violet-600' },
    { label: 'Pending Docs', value: stats?.pendingDocuments ?? 0, icon: AlertCircle, color: 'bg-orange-500/10 text-orange-600' },
    { label: 'Pending Commission', value: formatINR(stats?.pendingCommissions ?? 0), icon: Shield, color: 'bg-red-500/10 text-red-600' },
  ];

  /* ─── Property Form JSX (shared between Add/Edit) ─── */

  function PropertyFormFields({
    form,
    setForm,
    showOwner = false,
  }: {
    form: typeof EMPTY_PROP_FORM;
    setForm: (f: typeof EMPTY_PROP_FORM) => void;
    showOwner?: boolean;
  }) {
    return (
      <div className="grid gap-4">
        <div className="flex flex-col gap-2">
          <Label>Property Title *</Label>
          <Input
            placeholder="e.g. 3BHK Villa in Ranchi"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <Label>Location *</Label>
            <Input
              placeholder="City, State"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Price (INR) *</Label>
            <Input
              type="number"
              placeholder="0"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              required
            />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="flex flex-col gap-2">
            <Label>Beds</Label>
            <Input
              type="number"
              placeholder="0"
              value={form.beds}
              onChange={(e) => setForm({ ...form, beds: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Baths</Label>
            <Input
              type="number"
              placeholder="0"
              value={form.baths}
              onChange={(e) => setForm({ ...form, baths: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Area (sq ft)</Label>
            <Input
              type="number"
              placeholder="0"
              value={form.area}
              onChange={(e) => setForm({ ...form, area: e.target.value })}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <Label>Listing Type *</Label>
            <Select value={form.listingType} onValueChange={(v) => setForm({ ...form, listingType: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {LISTING_TYPES.map((t) => (
                  <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {showOwner && (
            <div className="flex flex-col gap-2">
              <Label>Owner ID (optional)</Label>
              <Input
                placeholder="Leave blank for admin"
                value={form.ownerId}
                onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
              />
            </div>
          )}
        </div>
        <ImageUpload
          value={form.imageUrl}
          onChange={(url) => setForm({ ...form, imageUrl: url })}
          folder="properties"
        />
        <div className="flex flex-col gap-2">
          <Label>Description</Label>
          <Textarea
            placeholder="Describe the property..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
          />
        </div>
      </div>
    );
  }

  /* ─── Render ─── */

  return (
    <DashboardShell
      title="Admin Panel"
      description="Manage users, properties, documents and platform settings"
    >
      {/* Stats — overview only */}
      {isOverview && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {statCards.map((s) => {
            const Icon = s.icon;
            return (
              <Card key={s.label} className="group overflow-hidden border-0 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
                <CardContent className="p-4">
                  <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-110 ${s.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <p className="text-xl font-bold text-foreground">
                    {statsLoading ? (
                      <span className="inline-block h-6 w-12 animate-pulse rounded bg-muted" />
                    ) : (
                      s.value
                    )}
                  </p>
                  <p className="text-xs leading-tight text-muted-foreground mt-0.5">{s.label}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Section header — shown when on a specific tab */}
      {!isOverview && currentSection && (
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Shield className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground leading-tight">{currentSection.label}</h1>
            <p className="text-xs text-muted-foreground">Admin Panel › {currentSection.label}</p>
          </div>
          <div className="ml-auto">
            <Button variant="outline" size="sm" className="gap-1.5 h-8" onClick={() => router.push('/dashboard/admin')}>
              ← Overview
            </Button>
          </div>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={(value) => {
        setActiveTab(value);
        router.push(`/dashboard/admin?tab=${value}`, { scroll: false });
      }}>
        {isOverview && (
          <TabsList className="mb-4 h-auto flex-wrap gap-1">
            <TabsTrigger value="users">User Management</TabsTrigger>
            <TabsTrigger value="properties">Properties</TabsTrigger>
            <TabsTrigger value="inquiries">Inquiries</TabsTrigger>
            <TabsTrigger value="tours">Tours</TabsTrigger>
            <TabsTrigger value="notifications">Send Notification</TabsTrigger>
            <TabsTrigger value="services">Services</TabsTrigger>
            <TabsTrigger value="govt-services">Govt Services</TabsTrigger>
            <TabsTrigger value="blog">Blog</TabsTrigger>
            <TabsTrigger value="testimonials">Testimonials</TabsTrigger>
            <TabsTrigger value="how-it-works">How It Works</TabsTrigger>
          </TabsList>
        )}

        {/* ═══════════ Users Tab ═══════════ */}
        <TabsContent value="users" className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative min-w-48 flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                className="pl-9"
                value={userSearch}
                onChange={(e) => { setUserSearch(e.target.value); setUserPage(1); }}
              />
            </div>
            <Select value={userRole} onValueChange={(v) => { setUserRole(v); setUserPage(1); }}>
              <SelectTrigger className="w-36"><SelectValue placeholder="All Roles" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                {ROLES.map((r) => <SelectItem key={r} value={r} className="capitalize">{r}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={userStatus} onValueChange={(v) => { setUserStatus(v); setUserPage(1); }}>
              <SelectTrigger className="w-36"><SelectValue placeholder="All Statuses" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {STATUSES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={loadUsers} title="Refresh">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>

          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersLoading ? (
                    <SkeletonRows cols={6} />
                  ) : users.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">No users found</TableCell>
                    </TableRow>
                  ) : users.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell>
                        <p className="font-medium text-foreground">{userName(u)}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </TableCell>
                      <TableCell>
                        <Badge className={`text-xs capitalize ${roleCls(u.role)}`}>{u.role}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={`text-xs capitalize ${statusCls(u.status)}`}>{u.status}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{u.phone || '--'}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(u.createdAt).toLocaleDateString('en-IN')}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleMessageUser(u.id)}>
                              <MessageSquare className="mr-2 h-3.5 w-3.5" /> Message
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => { setEditUser(u); setEditRole(u.role); setEditStatus(u.status); }}>
                              <Edit className="mr-2 h-3.5 w-3.5" /> Edit Role / Status
                            </DropdownMenuItem>
                            {u.status === 'active' && (
                              <DropdownMenuItem className="text-orange-600" onClick={() => quickUpdateUser(u.id, { status: 'suspended' })}>
                                <Ban className="mr-2 h-3.5 w-3.5" /> Suspend
                              </DropdownMenuItem>
                            )}
                            {u.status === 'suspended' && (
                              <DropdownMenuItem className="text-green-600" onClick={() => quickUpdateUser(u.id, { status: 'active' })}>
                                <UserCheck className="mr-2 h-3.5 w-3.5" /> Reactivate
                              </DropdownMenuItem>
                            )}
                            {u.status !== 'banned' && (
                              <DropdownMenuItem className="text-red-700" onClick={() => quickUpdateUser(u.id, { status: 'banned' })}>
                                <Shield className="mr-2 h-3.5 w-3.5" /> Ban
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem className="text-red-600" onClick={() => setDeleteUserId(u.id)}>
                              <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>

          {usersTotal > PAGE_SIZE && (
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Showing {(userPage - 1) * PAGE_SIZE + 1}–{Math.min(userPage * PAGE_SIZE, usersTotal)} of {usersTotal}</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={userPage === 1} onClick={() => setUserPage((p) => p - 1)}>Prev</Button>
                <Button variant="outline" size="sm" disabled={userPage * PAGE_SIZE >= usersTotal} onClick={() => setUserPage((p) => p + 1)}>Next</Button>
              </div>
            </div>
          )}
        </TabsContent>

        {/* ═══════════ Properties Tab ═══════════ */}
        <TabsContent value="properties" className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-48 flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by title or location..."
                className="pl-9"
                value={propSearch}
                onChange={(e) => { setPropSearch(e.target.value); setPropPage(1); }}
              />
            </div>
            <Select value={propStatus} onValueChange={(v) => { setPropStatus(v); setPropPage(1); }}>
              <SelectTrigger className="w-40"><SelectValue placeholder="All Statuses" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {PROP_STATUSES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={loadProperties} title="Refresh">
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button size="sm" className="gap-1" onClick={() => setShowAddProp(true)}>
              <Plus className="h-4 w-4" /> Add Property
            </Button>
          </div>

          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Property</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Listed</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {propsLoading ? (
                    <SkeletonRows cols={7} />
                  ) : properties.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="py-12 text-center text-muted-foreground">No properties found</TableCell>
                    </TableRow>
                  ) : properties.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>
                        <p className="max-w-[180px] truncate font-medium text-foreground">{p.title}</p>
                        <p className="text-xs text-muted-foreground">{p.location}</p>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm text-foreground">{userName(p.owner)}</p>
                        <p className="text-xs text-muted-foreground">{p.owner.email}</p>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs capitalize">{p.listingType}</Badge>
                      </TableCell>
                      <TableCell className="font-semibold text-foreground">{formatINR(p.price)}</TableCell>
                      <TableCell>
                        <Badge className={`text-xs capitalize ${statusCls(p.status)}`}>{p.status}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(p.createdAt).toLocaleDateString('en-IN')}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleMessageUser(p.owner.id)}>
                              <MessageSquare className="mr-2 h-3.5 w-3.5" /> Message Owner
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openEditProp(p)}>
                              <Edit className="mr-2 h-3.5 w-3.5" /> Edit Property
                            </DropdownMenuItem>
                            {p.status === 'pending' && (
                              <DropdownMenuItem className="text-green-600" onClick={() => handlePropertyStatus(p.id, 'active')}>
                                <CheckCircle className="mr-2 h-3.5 w-3.5" /> Approve
                              </DropdownMenuItem>
                            )}
                            {p.status === 'pending' && (
                              <DropdownMenuItem className="text-orange-600" onClick={() => handlePropertyStatus(p.id, 'draft')}>
                                <XCircle className="mr-2 h-3.5 w-3.5" /> Reject
                              </DropdownMenuItem>
                            )}
                            {p.status === 'active' && (
                              <DropdownMenuItem className="text-orange-600" onClick={() => handlePropertyStatus(p.id, 'draft')}>
                                <XCircle className="mr-2 h-3.5 w-3.5" /> Deactivate
                              </DropdownMenuItem>
                            )}
                            {p.status === 'draft' && (
                              <DropdownMenuItem className="text-green-600" onClick={() => handlePropertyStatus(p.id, 'active')}>
                                <CheckCircle className="mr-2 h-3.5 w-3.5" /> Activate
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem className="text-red-600" onClick={() => setDeletePropId(p.id)}>
                              <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>

          {propsTotal > PAGE_SIZE && (
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Showing {(propPage - 1) * PAGE_SIZE + 1}–{Math.min(propPage * PAGE_SIZE, propsTotal)} of {propsTotal}</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={propPage === 1} onClick={() => setPropPage((p) => p - 1)}>Prev</Button>
                <Button variant="outline" size="sm" disabled={propPage * PAGE_SIZE >= propsTotal} onClick={() => setPropPage((p) => p + 1)}>Next</Button>
              </div>
            </div>
          )}
        </TabsContent>

        {/* ═══════════ Inquiries Tab ═══════════ */}
        <TabsContent value="inquiries" className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Select value={inquiryStatus} onValueChange={(v) => { setInquiryStatus(v); setInquiryPage(1); }}>
              <SelectTrigger className="w-40"><SelectValue placeholder="All Statuses" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="contacted">Contacted</SelectItem>
                <SelectItem value="qualified">Qualified</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={loadInquiries} title="Refresh">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>

          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Buyer</TableHead>
                    <TableHead>Property</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inquiriesLoading ? (
                    <SkeletonRows cols={6} />
                  ) : inquiries.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">No inquiries found</TableCell>
                    </TableRow>
                  ) : inquiries.map((inq) => {
                    const buyerName = inq.user ? `${inq.user.firstName ?? ''} ${inq.user.lastName ?? ''}`.trim() || inq.user.email : '—';
                    return (
                      <TableRow key={inq.id}>
                        <TableCell>
                          <p className="font-medium text-foreground">{buyerName}</p>
                          <p className="text-xs text-muted-foreground">{inq.user?.email || '—'}</p>
                          <p className="text-xs text-muted-foreground">{inq.user?.phone || ''}</p>
                        </TableCell>
                        <TableCell className="font-medium max-w-[200px] truncate">{inq.property?.title || '—'}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{inq.property?.location || '—'}</TableCell>
                        <TableCell className="text-sm font-semibold">{inq.property?.price ? formatINR(inq.property.price) : '—'}</TableCell>
                        <TableCell>
                          <Badge className={`text-xs capitalize ${statusCls(inq.status)}`}>{inq.status}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(inq.createdAt).toLocaleDateString('en-IN')}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </Card>

          {inquiriesTotal > PAGE_SIZE && (
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Showing {(inquiryPage - 1) * PAGE_SIZE + 1}–{Math.min(inquiryPage * PAGE_SIZE, inquiriesTotal)} of {inquiriesTotal}</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={inquiryPage === 1} onClick={() => setInquiryPage((p) => p - 1)}>Prev</Button>
                <Button variant="outline" size="sm" disabled={inquiryPage * PAGE_SIZE >= inquiriesTotal} onClick={() => setInquiryPage((p) => p + 1)}>Next</Button>
              </div>
            </div>
          )}
        </TabsContent>

        {/* ═══════════ Tours Tab ═══════════ */}
        <TabsContent value="tours" className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Select value={tourStatus} onValueChange={(v) => { setTourStatus(v); setTourPage(1); }}>
              <SelectTrigger className="w-40"><SelectValue placeholder="All Statuses" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={loadTours} title="Refresh">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>

          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Property</TableHead>
                    <TableHead>User / Booker</TableHead>
                    <TableHead>Schedule Date</TableHead>
                    <TableHead>Schedule Time</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Notes</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {toursLoading ? (
                    <SkeletonRows cols={7} />
                  ) : tours.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="py-12 text-center text-muted-foreground">No tour bookings found</TableCell>
                    </TableRow>
                  ) : tours.map((t) => {
                    const userNameStr = t.user ? `${t.user.firstName ?? ''} ${t.user.lastName ?? ''}`.trim() || t.user.email : '—';
                    return (
                      <TableRow key={t.id}>
                        <TableCell>
                          <p className="font-medium text-foreground max-w-[180px] truncate">{t.property?.title || '—'}</p>
                          <p className="text-xs text-muted-foreground">{t.property?.location || '—'}</p>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm font-medium">{userNameStr}</p>
                          <p className="text-xs text-muted-foreground">{t.user?.email || ''}</p>
                        </TableCell>
                        <TableCell className="text-sm font-semibold">{t.date}</TableCell>
                        <TableCell className="text-sm">{t.time}</TableCell>
                        <TableCell>
                          <Badge className={`text-xs capitalize ${statusCls(t.status)}`}>{t.status}</Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-40 truncate">{t.notes || '—'}</TableCell>
                        <TableCell className="text-right">
                          {t.status === 'pending' && (
                            <div className="flex justify-end gap-1.5">
                              <Button size="sm" variant="outline" className="h-7 text-xs bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
                                disabled={updatingTourId === t.id}
                                onClick={() => handleUpdateTourStatus(t.id, 'confirmed')}>
                                Confirm
                              </Button>
                              <Button size="sm" variant="outline" className="h-7 text-xs bg-red-50 border-red-200 text-red-700 hover:bg-red-100"
                                disabled={updatingTourId === t.id}
                                onClick={() => handleUpdateTourStatus(t.id, 'cancelled')}>
                                Cancel
                              </Button>
                            </div>
                          )}
                          {t.status === 'confirmed' && (
                            <Button size="sm" variant="outline" className="h-7 text-xs"
                              disabled={updatingTourId === t.id}
                              onClick={() => handleUpdateTourStatus(t.id, 'completed')}>
                              Mark Completed
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </Card>

          {toursTotal > PAGE_SIZE && (
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Showing {(tourPage - 1) * PAGE_SIZE + 1}–{Math.min(tourPage * PAGE_SIZE, toursTotal)} of {toursTotal}</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={tourPage === 1} onClick={() => setTourPage((p) => p - 1)}>Prev</Button>
                <Button variant="outline" size="sm" disabled={tourPage * PAGE_SIZE >= toursTotal} onClick={() => setTourPage((p) => p + 1)}>Next</Button>
              </div>
            </div>
          )}
        </TabsContent>

        {/* ═══════════ Send Notification Tab ═══════════ */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader className="border-b px-4 py-3">
              <CardTitle className="text-sm font-semibold">Send Custom System Notification</CardTitle>
            </CardHeader>
            <CardContent className="p-6 max-w-lg">
              <form onSubmit={handleSendNotification} className="space-y-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="notif-user">Target Recipient User</Label>
                  <Select value={notifUserId} onValueChange={setNotifUserId}>
                    <SelectTrigger id="notif-user"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Users (Broadcast)</SelectItem>
                      {users.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {userName(u)} ({u.role} - {u.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="notif-title">Notification Title</Label>
                  <Input
                    id="notif-title"
                    placeholder="e.g. Schedule Maintenance Notice"
                    value={notifTitle}
                    onChange={(e) => setNotifTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="notif-message">Notification Message</Label>
                  <Textarea
                    id="notif-message"
                    placeholder="Provide details about this notification..."
                    value={notifMessage}
                    onChange={(e) => setNotifMessage(e.target.value)}
                    required
                    rows={4}
                  />
                </div>
                <Button type="submit" disabled={notifSending} className="w-full">
                  {notifSending ? 'Sending...' : 'Send Notification'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="services">
          <ServicesTab />
        </TabsContent>

        <TabsContent value="govt-services">
          <GovtServicesTab />
        </TabsContent>

        <TabsContent value="blog">
          <BlogTab />
        </TabsContent>

        <TabsContent value="testimonials">
          <TestimonialsTab />
        </TabsContent>

        <TabsContent value="how-it-works">
          <HowItWorksTab />
        </TabsContent>
      </Tabs>

      {/* ═══════════ Edit User Dialog ═══════════ */}
      <Dialog open={!!editUser} onOpenChange={(open) => !open && setEditUser(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
          </DialogHeader>
          {editUser && (
            <div className="space-y-4 py-2">
              <div className="rounded-lg border bg-muted/40 p-3">
                <p className="text-sm font-medium text-foreground">{editUser.email}</p>
                <p className="text-xs text-muted-foreground">{editUser.firstName} {editUser.lastName}</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-role">Role</Label>
                <Select value={editRole} onValueChange={setEditRole}>
                  <SelectTrigger id="edit-role"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ROLES.map((r) => <SelectItem key={r} value={r} className="capitalize">{r}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-status">Status</Label>
                <Select value={editStatus} onValueChange={setEditStatus}>
                  <SelectTrigger id="edit-status"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditUser(null)}>Cancel</Button>
            <Button onClick={handleSaveUser} disabled={editLoading}>
              {editLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ═══════════ Delete User Dialog ═══════════ */}
      <Dialog open={!!deleteUserId} onOpenChange={(open) => !open && setDeleteUserId(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete User</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This action cannot be undone. The user and all their associated data will be permanently removed from the platform.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteUserId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteUser} disabled={deleteLoading}>
              {deleteLoading ? 'Deleting...' : 'Delete User'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ═══════════ Add Property Dialog ═══════════ */}
      <Dialog open={showAddProp} onOpenChange={setShowAddProp}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Property</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddProperty}>
            <PropertyFormFields form={addPropForm} setForm={setAddPropForm} showOwner />
            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" onClick={() => setShowAddProp(false)}>Cancel</Button>
              <Button type="submit" disabled={addPropLoading}>
                {addPropLoading ? 'Creating...' : 'Create Property'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ═══════════ Edit Property Dialog ═══════════ */}
      <Dialog open={!!editProp} onOpenChange={(open) => !open && setEditProp(null)}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Property</DialogTitle>
          </DialogHeader>
          {editProp && (
            <form onSubmit={handleEditProperty}>
              <div className="mb-4 rounded-lg border bg-muted/40 p-3">
                <p className="text-xs text-muted-foreground">Owner: {userName(editProp.owner)} ({editProp.owner.email})</p>
              </div>
              <PropertyFormFields form={editPropForm} setForm={setEditPropForm} />
              <DialogFooter className="mt-4">
                <Button type="button" variant="outline" onClick={() => setEditProp(null)}>Cancel</Button>
                <Button type="submit" disabled={editPropLoading}>
                  {editPropLoading ? 'Saving...' : 'Save Changes'}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* ═══════════ Delete Property Dialog ═══════════ */}
      <Dialog open={!!deletePropId} onOpenChange={(open) => !open && setDeletePropId(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Property</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This action cannot be undone. The property and all related records (inquiries, documents, commissions) will be permanently deleted.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletePropId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteProperty} disabled={deletePropLoading}>
              {deletePropLoading ? 'Deleting...' : 'Delete Property'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}

export default function AdminDashboard() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-xs text-muted-foreground font-medium">Loading Admin Panel...</p>
        </div>
      </div>
    }>
      <AdminDashboardContent />
    </Suspense>
  );
}
