'use client';

import { ThemeSpinner } from "@/components/ui/skeleton-loaders"

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ImageUpload } from '@/components/image-upload';
import { toast } from 'sonner';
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
  ArrowRight,
  TrendingUp,
  Zap,
  User,
  Eye,
  Phone,
} from 'lucide-react';

import { ServicesTab } from '@/components/admin/ServicesTab';
import { GovtServicesTab } from '@/components/admin/GovtServicesTab';
import { BlogTab } from '@/components/admin/BlogTab';
import { TestimonialsTab } from '@/components/admin/TestimonialsTab';
import { HowItWorksTab } from '@/components/admin/HowItWorksTab';
import { SurveysTab } from '@/components/admin/SurveysTab';
import { GovtServiceRequestsTab } from '@/components/admin/GovtServiceRequestsTab';
import { DocumentsTab } from '@/components/admin/DocumentsTab';
import { LeadsTab } from '@/components/admin/LeadsTab';
import { AssignmentsTab } from '@/components/admin/AssignmentsTab';
import { AuditLogsTab } from '@/components/admin/AuditLogsTab';
import { PermissionsTab } from '@/components/admin/PermissionsTab';
import { ContactsTab } from '@/components/admin/ContactsTab';
import { PerformanceTab } from '@/components/admin/PerformanceTab';
import { AdminGovtRequestsTab } from '@/components/admin/AdminGovtRequestsTab';
import { SettingsTab } from '@/components/admin/SettingsTab';
import { AnimatedSection, StaggerChildren } from '@/components/animated';
import { PropertiesTab } from '@/components/admin/PropertiesTab';
import { OverviewTab } from '@/components/admin/OverviewTab';
import { UsersTab } from '@/components/admin/UsersTab';
import { ToursTab } from '@/components/admin/ToursTab';
import { NotificationsTab } from '@/components/admin/NotificationsTab';
import { TasksTab } from '@/components/admin/TasksTab';

/* ─── Types ─── */

interface DashboardStats {
  totalUsers: number;
  activeListings: number;
  pendingProperties: number;
  totalDocuments: number;
  pendingDocuments: number;
  pendingCommissions: number;
  userRoleData?: any[];
  propertyTypeData?: any[];
  growthData?: any[];
  pendingPropertiesList?: any[];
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
  profile?: { avatarUrl: string | null };
}

interface AdminProperty {
  id: string;
  title: string;
  description: string | null;
  location: string;
  price: number;
  status: string;
  listingType: string;
  purpose: string;
  beds: number;
  baths: number;
  area: number;
  imageUrl: string | null;
  createdAt: string;
  isVerified?: boolean;
  owner: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string;
  };
  surveyTasks?: { id: string; status: string; surveyorId: string }[];
  documents?: { id: string; url: string; type: string }[];
}

/* ─── Constants ─── */

const ROLES = ['user', 'agent', 'surveyor', 'government', 'admin', 'renter'];
const STATUSES = ['active', 'suspended', 'banned'];
const PROP_STATUSES = ['pending', 'surveyor_assigned', 'admin_review', 'approved', 'rejected', 'sold', 'draft'];
const LISTING_TYPES = ['villa', 'apartment', 'land', 'commercial', 'duplex'];
const PURPOSE_TYPES = ['sale', 'rent', 'lease'];
const PAGE_SIZE = 15;

const EMPTY_PROP_FORM = {
  title: '', location: '', price: '', listingType: 'apartment', purpose: 'sale',
  area: '', beds: '', baths: '', description: '', imageUrl: '', ownerId: '',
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
    approved: 'bg-green-100 text-green-700',
    pending: 'bg-yellow-100 text-yellow-700',
    pending_verification: 'bg-yellow-100 text-yellow-700',
    surveyor_assigned: 'bg-blue-100 text-blue-700',
    admin_review: 'bg-fuchsia-100 text-fuchsia-700',
    suspended: 'bg-red-100 text-red-700',
    banned: 'bg-red-200 text-red-800',
    rejected: 'bg-red-100 text-red-700',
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
  const pathname = usePathname();
  const tabParam = searchParams.get('tab');
  const actionParam = searchParams.get('action');
  const [activeTab, setActiveTab] = useState('overview');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (tabParam) {
      const validTabs = ['overview', 'users', 'properties', 'leads', 'assignments', 'permissions', 'audit-logs', 'tours', 'surveys', 'govt-requests', 'documents', 'notifications', 'services', 'govt-services', 'blog', 'testimonials', 'how-it-works', 'contacts', 'settings', 'performance', 'tasks'];
      if (validTabs.includes(tabParam)) {
        setActiveTab(tabParam);
      }
    } else {
      setActiveTab('overview');
    }
  }, [tabParam]);

  useEffect(() => {
    if (actionParam === 'add-property') {
      setShowAddProp(true);
      const newParams = new URLSearchParams(searchParams.toString());
      newParams.delete('action');
      router.replace(`${pathname}?${newParams.toString()}`, { scroll: false });
    }
  }, [actionParam, pathname, router, searchParams]);

  /* ─── View mode ─── */
  const isOverview = !tabParam

  const sectionTitles: Record<string, { label: string }> = {
    'users': { label: 'User Management' },
    'properties': { label: 'Properties' },
    'leads': { label: 'Leads' },
    'assignments': { label: 'Lead Assignments' },
    'permissions': { label: 'Team Permissions' },
    'audit-logs': { label: 'System Audit Logs' },
    'tours': { label: 'Tours' },
    'surveys': { label: 'Surveys' },
    'govt-requests': { label: 'Govt Requests' },
    'documents': { label: 'Documents' },
    'notifications': { label: 'Send Notification' },
    'services': { label: 'Services' },
    'govt-services': { label: 'Govt Services' },
    'blog': { label: 'Blog' },
    'testimonials': { label: 'Testimonials' },
    'how-it-works': { label: 'How It Works' },
    'contacts': { label: 'Callback Requests' },
    'settings': { label: 'Settings' },
    'performance': { label: 'Performance' },
    'tasks': { label: 'Task Management' },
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




  /* Add User Dialog */
  const [showAddUser, setShowAddUser] = useState(false);
  const [addUserForm, setAddUserForm] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '', role: 'user', status: 'active' });
  const [addUserLoading, setAddUserLoading] = useState(false);

  /* Edit User Dialog */
  const [editUser, setEditUser] = useState<AdminUser | null>(null);
  const [viewUserDetails, setViewUserDetails] = useState<AdminUser | null>(null);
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



  useEffect(() => {
    if (activeTab === 'overview') loadStats();
  }, [activeTab, loadStats]);

  useEffect(() => {
    if (activeTab === 'users') loadUsers();
  }, [activeTab, loadUsers]);

  useEffect(() => {
    if (activeTab === 'properties' || activeTab === 'overview') loadProperties();
  }, [activeTab, loadProperties]);



  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddUserLoading(true);
    try {
      const res = await apiFetch('/api/v1/admin/users', {
        method: 'POST',
        body: JSON.stringify(addUserForm),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success('User created successfully!');
        setShowAddUser(false);
        setAddUserForm({ firstName: '', lastName: '', email: '', phone: '', password: '', role: 'user', status: 'active' });
        loadUsers();
        loadStats();
      } else {
        toast.error(json.message || 'Failed to create user');
      }
    } catch (err) {
      toast.error('Network error');
    } finally {
      setAddUserLoading(false);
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
      toast.error('Failed to initiate chat');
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
  const [rejectReasonDialog, setRejectReasonDialog] = useState<string | null>(null);
  const [rejectReasonText, setRejectReasonText] = useState('');

  const handlePropertyStatus = async (id: string, status: string, isVerified?: boolean, rejectionReason?: string) => {
    try {
      const body: any = {};
      if (status) body.status = status;
      if (isVerified !== undefined) body.isVerified = isVerified;
      if (rejectionReason !== undefined) body.rejectionReason = rejectionReason;

      const res = await apiFetch(`/api/v1/properties/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(body)
      });
      if (res.ok) {
        if (status === 'rejected') setRejectReasonDialog(null);
        loadProperties();
        loadStats();
      }
    } catch (e) {
      console.error(e);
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
      purpose: p.purpose,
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

  const [assignPropId, setAssignPropId] = useState<string | null>(null);
  const [assigningLoading, setAssigningLoading] = useState(false);
  const [surveyors, setSurveyors] = useState<any[]>([]);
  const [selectedSurveyor, setSelectedSurveyor] = useState('');

  const handleOpenAssign = async (propertyId: string) => {
    setAssignPropId(propertyId);
    setSelectedSurveyor('');
    try {
      const res = await apiFetch('/api/v1/admin/users?role=surveyor&pageSize=100');
      if (res.ok) {
        const json = await res.json();
        setSurveyors(json.data || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAssignSurveyor = async () => {
    if (!assignPropId || !selectedSurveyor) return;
    setAssigningLoading(true);
    try {
      const res = await apiFetch('/api/v1/admin/surveys', {
        method: 'POST',
        body: JSON.stringify({
          propertyId: assignPropId,
          surveyorId: selectedSurveyor,
          title: 'Initial Property Verification',
          taskType: 'Verification',
        })
      });
      if (res.ok) {
        toast.success('Surveyor assigned successfully');
        setAssignPropId(null);
        loadProperties();
      } else {
        toast.error('Failed to assign surveyor');
      }
    } catch (err) {
      toast.error('Network error - could not assign surveyor');
    } finally {
      setAssigningLoading(false);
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
    { label: 'Total Properties', value: stats?.activeListings ?? 0, icon: Building },
    { label: 'Total Users', value: stats?.totalUsers ?? 0, icon: Users },
    { label: 'Pending Verifications', value: stats?.pendingProperties ?? 0, icon: Search },
    { label: 'Active Service Requests', value: (stats?.pendingDocuments ?? 0) + (stats?.pendingCommissions ?? 0), icon: FileText },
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
        <div className="grid sm:grid-cols-2 gap-4">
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
        <div className="grid grid-cols-3 gap-3">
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
          <div className="flex flex-col gap-2">
            <Label>Purpose *</Label>
            <Select value={form.purpose} onValueChange={(v) => setForm({ ...form, purpose: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {PURPOSE_TYPES.map((t) => (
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
      title="Welcome, Admin!"
      description="Manage your entire platform from this unified dashboard."
    >


      <Tabs value={activeTab} onValueChange={(value) => {
        setActiveTab(value);
        router.replace(`/dashboard/admin?tab=${value}`, { scroll: false });
      }}>


        {/* ═══════════ Overview Tab ═══════════ */}
        <TabsContent value="overview" className="space-y-4 sm:space-y-6 animate-fade-in">
          <OverviewTab />
        </TabsContent>

        {/* ═══════════ Users Tab ═══════════ */}
        <TabsContent value="users" className="space-y-0 p-0 animate-fade-in">
          <UsersTab setShowAddUser={setShowAddUser} />
        </TabsContent>

        {/* ═══════════ Properties Tab ═══════════ */}
        <TabsContent value="properties" className="space-y-0 p-0">
          <PropertiesTab />
        </TabsContent>

        {/* ═══════════ Leads & Assignments ═══════════ */}
        <TabsContent value="leads">
          <LeadsTab />
        </TabsContent>

        <TabsContent value="govt-requests">
          <AdminGovtRequestsTab />
        </TabsContent>

        <TabsContent value="assignments">
          <AssignmentsTab />
        </TabsContent>

        {/* ═══════════ Audit Logs & Permissions ═══════════ */}
        <TabsContent value="audit-logs">
          <AuditLogsTab />
        </TabsContent>

        <TabsContent value="permissions">
          <PermissionsTab />
        </TabsContent>


        {/* ═══════════ Tours Tab ═══════════ */}
        <TabsContent value="tours" className="space-y-0 p-0 animate-fade-in">
          <ToursTab />
        </TabsContent>

        {/* ═══════════ Performance Tab ═══════════ */}
        <TabsContent value="performance" className="m-0 mt-4 outline-none focus:ring-0">
          <PerformanceTab />
        </TabsContent>

        {/* ═══════════ Tasks Tab ═══════════ */}
        <TabsContent value="tasks" className="m-0 mt-4 outline-none focus:ring-0">
          <TasksTab />
        </TabsContent>

        {/* ═══════════ Contacts Tab ═══════════ */}
        <TabsContent value="contacts">
          <ContactsTab />
        </TabsContent>

        {/* ═══════════ Surveys Tab ═══════════ */}
        <TabsContent value="surveys">
          <SurveysTab />
        </TabsContent>



        {/* ═══════════ Documents Tab ═══════════ */}
        <TabsContent value="documents">
          <DocumentsTab />
        </TabsContent>

        {/* ═══════════ Send Notification Tab ═══════════ */}
        <TabsContent value="notifications" className="space-y-0 p-0 animate-fade-in">
          <NotificationsTab />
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

        <TabsContent value="settings">
          <SettingsTab />
        </TabsContent>
      </Tabs>

      {/* ═══════════ Add User Dialog ═══════════ */}
      <Dialog open={showAddUser} onOpenChange={setShowAddUser}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New User</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddUser} className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="add-firstName">First Name</Label>
                <Input id="add-firstName" value={addUserForm.firstName} onChange={(e) => setAddUserForm(f => ({ ...f, firstName: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="add-lastName">Last Name</Label>
                <Input id="add-lastName" value={addUserForm.lastName} onChange={(e) => setAddUserForm(f => ({ ...f, lastName: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="add-email">Email *</Label>
              <Input id="add-email" type="email" required value={addUserForm.email} onChange={(e) => setAddUserForm(f => ({ ...f, email: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="add-phone">Phone Number</Label>
              <Input id="add-phone" value={addUserForm.phone} onChange={(e) => setAddUserForm(f => ({ ...f, phone: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="add-password">Password *</Label>
              <Input id="add-password" type="password" required minLength={6} value={addUserForm.password} onChange={(e) => setAddUserForm(f => ({ ...f, password: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="add-role">Role</Label>
                <Select value={addUserForm.role} onValueChange={(v) => setAddUserForm(f => ({ ...f, role: v }))}>
                  <SelectTrigger id="add-role"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ROLES.map((r) => <SelectItem key={r} value={r} className="capitalize">{r}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="add-status">Status</Label>
                <Select value={addUserForm.status} onValueChange={(v) => setAddUserForm(f => ({ ...f, status: v }))}>
                  <SelectTrigger id="add-status"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setShowAddUser(false)}>Cancel</Button>
              <Button type="submit" disabled={addUserLoading}>
                {addUserLoading ? 'Creating...' : 'Create User'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ═══════════ View User Details Dialog ═══════════ */}
      <Dialog open={!!viewUserDetails} onOpenChange={(open) => !open && setViewUserDetails(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>
          {viewUserDetails && (
            <div className="space-y-4 py-2">
              <div className="flex items-center gap-4 border-b border-border pb-4">
                <Avatar className="h-16 w-16 border bg-muted">
                  {viewUserDetails.profile?.avatarUrl && <AvatarImage src={viewUserDetails.profile.avatarUrl} alt={userName(viewUserDetails)} className="object-cover" />}
                  <AvatarFallback className="text-xl font-bold bg-primary/10 text-primary">
                    {userName(viewUserDetails).substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-lg font-bold text-foreground leading-tight">{userName(viewUserDetails)}</h3>
                  <p className="text-sm text-muted-foreground">{viewUserDetails.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Role</span>
                  <Badge variant="outline" className={`w-fit ${roleCls(viewUserDetails.role)}`}>{viewUserDetails.role}</Badge>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</span>
                  <Badge variant="outline" className={`w-fit ${statusCls(viewUserDetails.status)}`}>{viewUserDetails.status}</Badge>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Phone</span>
                  <span className="font-medium">{viewUserDetails.phone || 'N/A'}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Joined Date</span>
                  <span className="font-medium">{new Date(viewUserDetails.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span>
                </div>
                <div className="col-span-2 flex flex-col gap-1 mt-2">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">User ID</span>
                  <code className="bg-muted p-2 rounded text-xs font-mono select-all">{viewUserDetails.id}</code>
                </div>
              </div>
            </div>
          )}
          <DialogFooter className="sm:justify-end">
            <Button variant="outline" onClick={() => setViewUserDetails(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
              <PropertyFormFields form={editPropForm} setForm={setEditPropForm} showOwner />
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

      {/* ═══════════ Assign Surveyor Dialog ═══════════ */}
      <Dialog open={!!assignPropId} onOpenChange={(open) => !open && setAssignPropId(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Surveyor</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Select Surveyor</Label>
              <Select value={selectedSurveyor} onValueChange={setSelectedSurveyor}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a surveyor..." />
                </SelectTrigger>
                <SelectContent>
                  {surveyors.length === 0 ? (
                    <SelectItem value="none" disabled>No surveyors available</SelectItem>
                  ) : (
                    surveyors.map(s => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.firstName || s.lastName ? `${s.firstName} ${s.lastName}` : s.email}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignPropId(null)}>Cancel</Button>
            <Button onClick={handleAssignSurveyor} disabled={!selectedSurveyor || assigningLoading}>
              {assigningLoading ? 'Assigning...' : 'Assign'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ═══════════ Reject Reason Dialog ═══════════ */}
      <Dialog open={!!rejectReasonDialog} onOpenChange={(open) => !open && setRejectReasonDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reject Property</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Rejection Reason *</Label>
              <Textarea 
                placeholder="Explain why this property is being rejected..." 
                value={rejectReasonText} 
                onChange={(e) => setRejectReasonText(e.target.value)} 
                className="resize-none"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectReasonDialog(null)}>Cancel</Button>
            <Button 
              variant="destructive" 
              onClick={() => rejectReasonDialog && handlePropertyStatus(rejectReasonDialog, 'rejected', false, rejectReasonText)} 
              disabled={!rejectReasonText.trim()}
            >
              Confirm Rejection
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
          <ThemeSpinner className="my-8" />
        </div>
      </div>
    }>
      <AdminDashboardContent />
    </Suspense>
  );
}
