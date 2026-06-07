'use client';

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
import { AdminGovtRequestsTab } from '@/components/admin/AdminGovtRequestsTab';
import { SettingsTab } from '@/components/admin/SettingsTab';
import { AnimatedSection, StaggerChildren } from '@/components/animated';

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
      const validTabs = ['overview', 'users', 'properties', 'leads', 'assignments', 'permissions', 'audit-logs', 'tours', 'surveys', 'govt-requests', 'documents', 'notifications', 'services', 'govt-services', 'blog', 'testimonials', 'how-it-works', 'contacts'];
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

  useEffect(() => {
    if (activeTab === 'overview') loadStats();
  }, [activeTab, loadStats]);

  useEffect(() => {
    if (activeTab === 'users') loadUsers();
  }, [activeTab, loadUsers]);

  useEffect(() => {
    if (activeTab === 'properties' || activeTab === 'overview') loadProperties();
  }, [activeTab, loadProperties]);

  useEffect(() => {
    if (activeTab === 'tours') loadTours();
  }, [activeTab, loadTours]);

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
        toast.success('Notification sent successfully!');
        setNotifTitle('');
        setNotifMessage('');
        loadStats();
      } else {
        toast.error('Failed to send notification');
      }
    } finally {
      setNotifSending(false);
    }
  };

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
      {/* Stats — overview only */}
      {isOverview && (
        <div className="mb-6 grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((s) => {
            const Icon = s.icon;
            return (
              <Card key={s.label} className="border border-border/60 bg-card shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-5 flex items-center justify-between">
                  <div className="flex flex-col gap-1.5">
                    <p className="text-sm font-semibold text-muted-foreground">{s.label}</p>
                    <p className="text-3xl font-bold text-foreground tracking-tight">
                      {statsLoading ? (
                        <span className="inline-block h-8 w-16 animate-pulse rounded bg-foreground/10" />
                      ) : (
                        s.value.toLocaleString()
                      )}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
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


        {/* ═══════════ Overview Tab ═══════════ */}
        <TabsContent value="overview" className="space-y-4 sm:space-y-6 animate-fade-in">
          <div className="grid gap-4 sm:gap-6 lg:grid-cols-2 lg:items-start">

            {/* Pending Approvals Quick List */}
            <Card className="border border-border/60 shadow-sm flex flex-col">
              <CardHeader className="pb-3 space-y-3">
                <div>
                  <CardTitle className="text-[15px] font-bold flex items-center gap-1.5 text-foreground">
                    <Clock className="h-4 w-4 text-primary" /> Pending Approvals
                  </CardTitle>
                  <p className="text-xs text-muted-foreground mt-1">Properties and listings waiting for admin review</p>
                </div>
                <Button variant="outline" className="w-full text-xs font-semibold justify-center h-9" onClick={() => { setActiveTab('properties'); router.push('/dashboard/admin?tab=properties'); }}>
                  Manage Properties <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Button>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto max-h-[400px]">
                {!stats?.pendingPropertiesList || stats.pendingPropertiesList.length === 0 ? (
                  <div className="h-full min-h-[160px] flex flex-col items-center justify-center text-muted-foreground py-6">
                    <CheckCircle className="h-8 w-8 text-emerald-500 mb-2" />
                    <p className="text-sm font-medium">All clear!</p>
                    <p className="text-xs">No listings awaiting approval.</p>
                  </div>
                ) : (
                  <div className="space-y-3.5 pr-1">
                    {stats.pendingPropertiesList.map((p: any) => (
                      <div key={p.id} className="flex flex-col sm:flex-row sm:items-center justify-between border border-border/60 rounded-xl p-4 transition-colors duration-200 gap-4 shadow-sm bg-white">
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-[13px] text-foreground truncate">{p.title}</p>
                          <p className="text-[11px] text-muted-foreground mt-0.5 truncate">{p.location} · {formatINR(p.price)}</p>
                          <p className="text-[11px] text-muted-foreground mt-0.5">Owner: {userName(p.owner)} ({p.owner.email})</p>
                          {p.surveyTasks && p.surveyTasks.length > 0 ? (
                            <p className="text-[11px] font-medium text-blue-600 mt-1">Survey: {p.surveyTasks[0].status}</p>
                          ) : (
                            <p className="text-[11px] text-orange-600 mt-1">No Surveyor Assigned</p>
                          )}
                          {p.documents && p.documents.length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-1">
                              {p.documents.map((doc: any) => (
                                <a key={doc.id} href={doc.url} target="_blank" rel="noopener noreferrer" className="text-[10px] text-primary hover:underline flex items-center gap-0.5">
                                  <FileText className="h-3 w-3" /> View {doc.type.replace('_', ' ')}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                          {(!p.surveyTasks || p.surveyTasks.length === 0) && (
                            <Button size="sm" variant="outline" className="h-8 text-xs font-semibold rounded-lg border-indigo-200 text-indigo-700 hover:bg-indigo-50" onClick={() => handleOpenAssign(p.id)}>
                              Assign Surveyor
                            </Button>
                          )}
                          <Button size="sm" className="h-8 text-xs font-semibold rounded-lg bg-[#007b55] hover:bg-[#006042] text-white px-4" onClick={() => handlePropertyStatus(p.id, 'approved', true)}>
                            Approve
                          </Button>
                          <Button size="sm" variant="outline" className="h-8 text-xs font-semibold rounded-lg border-fuchsia-200 text-fuchsia-600 hover:bg-fuchsia-50 px-4" onClick={() => handlePropertyStatus(p.id, 'admin_review')}>
                            Reviewing
                          </Button>
                          <Button size="sm" variant="outline" className="h-8 text-xs font-semibold rounded-lg border-red-200 text-red-600 hover:bg-red-50 px-4" onClick={() => { setRejectReasonText(''); setRejectReasonDialog(p.id); }}>
                            Reject
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          {/* Quick Actions */}
          <Card className="border border-border/60 shadow-sm flex flex-col">
            <CardHeader className="pb-4">
              <CardTitle className="text-[15px] font-bold flex items-center gap-1.5 text-foreground">
                <Zap className="h-4 w-4 text-primary" /> Quick Actions
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-1">Common admin tasks at a glance</p>
            </CardHeader>
            <CardContent>
              <StaggerChildren className="grid grid-cols-2 sm:grid-cols-3 gap-4" variant="fade-up" staggerMs={50}>
                {[
                  { label: 'Add Property', icon: Plus, tab: 'properties', action: () => { setShowAddProp(true); setActiveTab('properties'); router.push('/dashboard/admin?tab=properties'); } },
                  { label: 'Manage Users', icon: Users, tab: 'users', action: () => { setActiveTab('users'); router.push('/dashboard/admin?tab=users'); } },
                  { label: 'View Leads', icon: MessageSquare, tab: 'leads', action: () => { setActiveTab('leads'); router.push('/dashboard/admin?tab=leads'); } },
                  { label: 'Manage Tours', icon: Clock, tab: 'tours', action: () => { setActiveTab('tours'); router.push('/dashboard/admin?tab=tours'); } },
                  { label: 'Send Notification', icon: AlertCircle, tab: 'notifications', action: () => { setActiveTab('notifications'); router.push('/dashboard/admin?tab=notifications'); } },
                  { label: 'Refresh Stats', icon: RefreshCw, tab: '', action: () => { loadStats(); loadProperties(); loadUsers(); } },
                ].map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.label}
                      onClick={action.action}
                      className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border/60 bg-white p-4 shadow-sm hover:shadow-md transition-all duration-200 group"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform duration-200 group-hover:scale-110">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-xs font-semibold text-muted-foreground leading-tight text-center">{action.label}</span>
                    </button>
                  );
                })}
              </StaggerChildren>
            </CardContent>
          </Card>
          </div>
        </TabsContent>

        {/* ═══════════ Users Tab ═══════════ */}
        <TabsContent value="users" className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                className="pl-9 w-full"
                value={userSearch}
                onChange={(e) => { setUserSearch(e.target.value); setUserPage(1); }}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Select value={userRole} onValueChange={(v) => { setUserRole(v); setUserPage(1); }}>
                <SelectTrigger className="w-[110px] sm:w-[130px]"><SelectValue placeholder="All Roles" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  {ROLES.map((r) => <SelectItem key={r} value={r} className="capitalize">{r}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={userStatus} onValueChange={(v) => { setUserStatus(v); setUserPage(1); }}>
                <SelectTrigger className="w-[120px] sm:w-[130px]"><SelectValue placeholder="All Statuses" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {STATUSES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon" className="shrink-0" onClick={loadUsers} title="Refresh">
                <RefreshCw className="h-4 w-4" />
              </Button>
              <Button size="sm" className="gap-1 shrink-0" onClick={() => setShowAddUser(true)}>
                <Plus className="h-4 w-4" /> Add User
              </Button>
            </div>
          </div>

          <Card>
            {/* Mobile View - Cards */}
            <div className="md:hidden flex flex-col divide-y">
              {usersLoading ? (
                <div className="py-12 text-center text-muted-foreground">Loading...</div>
              ) : users.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">No users found</div>
              ) : users.map((u) => (
                <div key={u.id} className="p-4 space-y-4">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 border border-border bg-background shadow-sm">
                        <AvatarFallback className="bg-primary/5 text-primary text-sm font-semibold">
                          {userName(u).substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <p className="font-semibold text-sm text-foreground leading-tight">{userName(u)}</p>
                        <p className="text-xs text-muted-foreground truncate max-w-[180px]">{u.email}</p>
                      </div>
                    </div>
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
                        {u.status === 'banned' && (
                          <DropdownMenuItem className="text-green-600" onClick={() => quickUpdateUser(u.id, { status: 'active' })}>
                            <UserCheck className="mr-2 h-3.5 w-3.5" /> Unban
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Phone</p>
                      <p className="font-medium text-xs">{u.phone || '--'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Joined</p>
                      <p className="font-medium text-xs">
                        {new Date(u.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Badge variant="outline" className={`text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 ${roleCls(u.role)}`}>
                      {u.role}
                    </Badge>
                    <Badge variant="outline" className={`text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 ${statusCls(u.status)}`}>
                      {u.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop View - Table */}
            <div className="hidden md:block overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[200px]">User</TableHead>
                    <TableHead className="min-w-[120px]">Role</TableHead>
                    <TableHead className="min-w-[100px]">Status</TableHead>
                    <TableHead className="min-w-[130px]">Phone</TableHead>
                    <TableHead className="min-w-[120px]">Joined</TableHead>
                    <TableHead className="text-right min-w-[100px]">Actions</TableHead>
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
                    <TableRow key={u.id} className="group hover:bg-secondary/10 transition-colors">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9 border border-border bg-background shadow-sm">
                            {u.profile?.avatarUrl && <AvatarImage src={u.profile.avatarUrl} alt={userName(u)} className="object-cover" />}
                            <AvatarFallback className="bg-primary/5 text-primary text-xs font-semibold">
                              {userName(u).substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <p className="font-semibold text-sm text-foreground leading-tight">{userName(u)}</p>
                            <p className="text-[11px] text-muted-foreground truncate max-w-[200px]">{u.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 ${roleCls(u.role)}`}>
                          {u.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 ${statusCls(u.status)}`}>
                          {u.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground font-medium">{u.phone || '--'}</TableCell>
                      <TableCell className="text-xs text-muted-foreground font-medium">
                        {new Date(u.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setViewUserDetails(u)}>
                              <Eye className="mr-2 h-3.5 w-3.5" /> View Full Details
                            </DropdownMenuItem>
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
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by title or location..."
                className="pl-9 w-full"
                value={propSearch}
                onChange={(e) => { setPropSearch(e.target.value); setPropPage(1); }}
              />
            </div>
            <div className="flex items-center gap-2">
              <Select value={propStatus} onValueChange={(v) => { setPropStatus(v); setPropPage(1); }}>
                <SelectTrigger className="w-[130px] sm:w-[160px]"><SelectValue placeholder="All Statuses" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {PROP_STATUSES.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon" className="shrink-0" onClick={loadProperties} title="Refresh">
                <RefreshCw className="h-4 w-4" />
              </Button>
              <Button size="sm" className="gap-1 shrink-0" onClick={() => setShowAddProp(true)}>
                <Plus className="h-4 w-4" /> Add Property
              </Button>
            </div>
          </div>

          <Card>
            {/* Mobile View - Cards */}
            <div className="md:hidden flex flex-col divide-y">
              {propsLoading ? (
                <div className="py-12 text-center text-muted-foreground">Loading...</div>
              ) : properties.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">No properties found</div>
              ) : properties.map((p) => (
                <div key={p.id} className="p-4 space-y-4">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex gap-3">
                      <div className="h-12 w-16 rounded-md overflow-hidden bg-muted flex-shrink-0 border border-border/50 relative">
                        {p.imageUrl ? (
                          <img src={p.imageUrl} alt={p.title} className="h-full w-full object-cover" />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center bg-primary/5 text-primary">
                            <Building className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <p className="font-semibold text-sm text-foreground leading-tight line-clamp-2">{p.title}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{p.location}</p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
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
                        <DropdownMenuItem onClick={() => router.push(`/dashboard/admin/properties/${p.id}`)}>
                          <FileText className="mr-2 h-3.5 w-3.5" /> View Details
                        </DropdownMenuItem>
                        {p.status === 'approved' && (
                          <DropdownMenuItem className="text-orange-600" onClick={() => handlePropertyStatus(p.id, 'draft')}>
                            <XCircle className="mr-2 h-3.5 w-3.5" /> Deactivate
                          </DropdownMenuItem>
                        )}
                        {p.status === 'draft' && (
                          <DropdownMenuItem className="text-green-600" onClick={() => handlePropertyStatus(p.id, 'approved')}>
                            <CheckCircle className="mr-2 h-3.5 w-3.5" /> Activate
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem className="text-red-600" onClick={() => setDeletePropId(p.id)}>
                          <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  
                  <div className="flex items-center gap-2 bg-secondary/20 p-2 rounded-md">
                    <Avatar className="h-6 w-6 border border-border bg-background">
                      <AvatarFallback className="bg-blue-500/10 text-blue-700 text-[10px] font-bold">
                        {userName(p.owner).substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col min-w-0">
                      <p className="text-xs font-medium text-foreground truncate">{userName(p.owner)}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{p.owner.email}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Price</p>
                      <p className="font-bold text-sm text-foreground">{formatINR(p.price)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Listed</p>
                      <p className="font-medium text-xs">
                        {new Date(p.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Badge variant="outline" className="text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5">
                      {p.listingType}
                    </Badge>
                    <Badge variant="outline" className={`text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 ${statusCls(p.status)}`}>
                      {p.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop View - Table */}
            <div className="hidden md:block overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[250px]">Property</TableHead>
                    <TableHead className="min-w-[200px]">Owner</TableHead>
                    <TableHead className="min-w-[120px]">Type</TableHead>
                    <TableHead className="min-w-[120px]">Price</TableHead>
                    <TableHead className="min-w-[100px]">Status</TableHead>
                    <TableHead className="min-w-[120px]">Listed</TableHead>
                    <TableHead className="min-w-[120px] text-right">Actions</TableHead>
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
                    <TableRow key={p.id} className="group hover:bg-secondary/10 transition-colors">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-14 rounded-md overflow-hidden bg-muted flex-shrink-0 border border-border/50 relative">
                            {p.imageUrl ? (
                              <img src={p.imageUrl} alt={p.title} className="h-full w-full object-cover" />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center bg-primary/5 text-primary">
                                <Building className="h-4 w-4" />
                              </div>
                            )}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <p className="max-w-[200px] truncate font-semibold text-sm text-foreground leading-tight">{p.title}</p>
                            <p className="text-[11px] text-muted-foreground truncate">{p.location}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-7 w-7 border border-border bg-background">
                            <AvatarFallback className="bg-blue-500/10 text-blue-700 text-[10px] font-bold">
                              {userName(p.owner).substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <p className="text-xs font-medium text-foreground">{userName(p.owner)}</p>
                            <p className="text-[10px] text-muted-foreground">{p.owner.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="rounded-md bg-secondary px-2 py-0.5 text-xs capitalize">
                          {p.listingType} - {p.purpose || 'sale'}
                        </span>
                      </TableCell>
                      <TableCell className="font-bold text-sm text-foreground">{formatINR(p.price)}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 ${statusCls(p.status)}`}>
                          {p.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground font-medium">
                        {new Date(p.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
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
                            <DropdownMenuItem onClick={() => router.push(`/dashboard/admin/properties/${p.id}`)}>
                              <FileText className="mr-2 h-3.5 w-3.5" /> View Details
                            </DropdownMenuItem>
                            {p.status === 'approved' && (
                              <DropdownMenuItem className="text-orange-600" onClick={() => handlePropertyStatus(p.id, 'draft')}>
                                <XCircle className="mr-2 h-3.5 w-3.5" /> Deactivate
                              </DropdownMenuItem>
                            )}
                            {p.status === 'draft' && (
                              <DropdownMenuItem className="text-green-600" onClick={() => handlePropertyStatus(p.id, 'approved')}>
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
            {/* Mobile View - Cards */}
            <div className="md:hidden flex flex-col divide-y">
              {toursLoading ? (
                <div className="py-12 text-center text-muted-foreground">Loading tours...</div>
              ) : tours.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">No tour bookings found</div>
              ) : tours.map((t) => {
                const userNameStr = t.user ? `${t.user.firstName ?? ''} ${t.user.lastName ?? ''}`.trim() || t.user.email : '—';
                return (
                  <div key={t.id} className="p-4 space-y-4">
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex flex-col">
                        <span className="font-semibold text-sm">{t.property?.title || '—'}</span>
                        <span className="text-xs text-muted-foreground truncate max-w-[200px]">{t.property?.location || '—'}</span>
                      </div>
                      <Badge className={`text-[10px] capitalize ${statusCls(t.status)}`}>{t.status}</Badge>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <User className="h-3 w-3" /> {userNameStr} ({t.user?.email || 'No email'})
                    </div>
                    <div className="flex justify-between items-center bg-secondary/20 p-2 rounded-md">
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider mb-0.5">Date</span>
                        <span className="text-sm font-semibold">{t.date}</span>
                      </div>
                      <div className="flex flex-col text-right">
                        <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider mb-0.5">Time</span>
                        <span className="text-sm">{t.time}</span>
                      </div>
                    </div>
                    {t.notes && (
                      <div className="text-xs text-muted-foreground italic bg-muted/30 p-2 rounded">
                        "{t.notes}"
                      </div>
                    )}
                    <div className="flex justify-end gap-2 pt-2 border-t border-border/50">
                      {t.status === 'pending' && (
                        <>
                          <Button size="sm" variant="outline" className="h-7 text-xs bg-red-50 border-red-200 text-red-700 hover:bg-red-100"
                            disabled={updatingTourId === t.id}
                            onClick={() => handleUpdateTourStatus(t.id, 'cancelled')}>
                            Cancel
                          </Button>
                          <Button size="sm" variant="outline" className="h-7 text-xs bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
                            disabled={updatingTourId === t.id}
                            onClick={() => handleUpdateTourStatus(t.id, 'confirmed')}>
                            Confirm
                          </Button>
                        </>
                      )}
                      {t.status === 'confirmed' && (
                        <Button size="sm" variant="outline" className="h-7 text-xs"
                          disabled={updatingTourId === t.id}
                          onClick={() => handleUpdateTourStatus(t.id, 'completed')}>
                          Mark Completed
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop View - Table */}
            <div className="hidden md:block overflow-x-auto">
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

        {/* ═══════════ Contacts Tab ═══════════ */}
        <TabsContent value="contacts">
          <ContactsTab />
        </TabsContent>

        {/* ═══════════ Surveys Tab ═══════════ */}
        <TabsContent value="surveys">
          <SurveysTab />
        </TabsContent>

        {/* ═══════════ Govt Requests Tab ═══════════ */}
        <TabsContent value="govt-requests">
          <GovtServiceRequestsTab />
        </TabsContent>

        {/* ═══════════ Documents Tab ═══════════ */}
        <TabsContent value="documents">
          <DocumentsTab />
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
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-xs text-muted-foreground font-medium">Loading Admin Panel...</p>
        </div>
      </div>
    }>
      <AdminDashboardContent />
    </Suspense>
  );
}
