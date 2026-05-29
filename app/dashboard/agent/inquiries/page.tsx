'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAgent } from '@/src/hooks/useAgent';
import { DashboardShell } from '@/components/dashboard-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, Mail, Phone, Calendar, AlertCircle } from 'lucide-react';

export default function InquiriesPage() {
  const { inquiries, inquiriesLoading, inquiriesPagination, getInquiries } = useAgent();
  const [statusFilter, setStatusFilter] = useState<string>();
  const [priorityFilter, setPriorityFilter] = useState<string>();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    getInquiries(1, 20, statusFilter, priorityFilter);
  }, [statusFilter, priorityFilter, getInquiries]);

  const inquiryStatusColor: Record<string, string> = {
    new: 'bg-blue-100 text-blue-700 border-blue-300',
    contacted: 'bg-purple-100 text-purple-700 border-purple-300',
    qualified: 'bg-indigo-100 text-indigo-700 border-indigo-300',
    proposal_sent: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    closed: 'bg-green-100 text-green-700 border-green-300',
  };

  const priorityColor: Record<string, string> = {
    high: 'bg-red-100 text-red-700 border-red-300',
    medium: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    low: 'bg-green-100 text-green-700 border-green-300',
  };

  const filtered = inquiries.filter((i) => 
    searchQuery === '' || 
    i.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    i.clientEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
    i.listingTitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const hotLeads = filtered.filter((i) => i.priority === 'high' && i.status !== 'closed');
  const newInquiries = filtered.filter((i) => i.status === 'new');
  const qualifiedLeads = filtered.filter((i) => i.status === 'qualified');
  const closedDeals = filtered.filter((i) => i.status === 'closed');

  return (
    <DashboardShell title="Client Inquiries" description="Manage and track client inquiries">
      {/* Search & Filters */}
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <Input
          placeholder="Search by name, email, or property..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <Select value={statusFilter || 'all'} onValueChange={(v) => setStatusFilter(v === 'all' ? undefined : v)}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="contacted">Contacted</SelectItem>
            <SelectItem value="qualified">Qualified</SelectItem>
            <SelectItem value="proposal_sent">Proposal Sent</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>

        <Select value={priorityFilter || 'all'} onValueChange={(v) => setPriorityFilter(v === 'all' ? undefined : v)}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priority</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Overview Stats */}
      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <AlertCircle className="h-8 w-8 text-red-500" />
            <div>
              <p className="text-2xl font-bold">{hotLeads.length}</p>
              <p className="text-xs text-muted-foreground">Hot Leads</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <Users className="h-8 w-8 text-blue-500" />
            <div>
              <p className="text-2xl font-bold">{newInquiries.length}</p>
              <p className="text-xs text-muted-foreground">New Inquiries</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <Mail className="h-8 w-8 text-purple-500" />
            <div>
              <p className="text-2xl font-bold">{qualifiedLeads.length}</p>
              <p className="text-xs text-muted-foreground">Qualified Leads</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <Phone className="h-8 w-8 text-green-500" />
            <div>
              <p className="text-2xl font-bold">{closedDeals.length}</p>
              <p className="text-xs text-muted-foreground">Closed Deals</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Inquiries Tabs */}
      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All Inquiries ({filtered.length})</TabsTrigger>
          <TabsTrigger value="hot">Hot Leads ({hotLeads.length})</TabsTrigger>
          <TabsTrigger value="new">New ({newInquiries.length})</TabsTrigger>
          <TabsTrigger value="closed">Closed ({closedDeals.length})</TabsTrigger>
        </TabsList>

        {['all', 'hot', 'new', 'closed'].map((tab) => {
          const data = 
            tab === 'all' ? filtered :
            tab === 'hot' ? hotLeads :
            tab === 'new' ? newInquiries :
            closedDeals;

          return (
            <TabsContent key={tab} value={tab} className="space-y-4">
              {inquiriesLoading ? (
                <Card>
                  <CardContent className="py-12 text-center text-muted-foreground">
                    Loading inquiries...
                  </CardContent>
                </Card>
              ) : data.length > 0 ? (
                <div className="grid gap-4">
                  {data.map((inquiry) => (
                    <Card key={inquiry.id} className="card-hover">
                      <CardContent className="p-4">
                        <div className="grid gap-4 md:grid-cols-3 md:gap-6">
                          {/* Client Info */}
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Client</p>
                            <h3 className="font-semibold text-foreground">{inquiry.clientName}</h3>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2">
                              <Mail className="h-3 w-3" />
                              {inquiry.clientEmail}
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                              <Phone className="h-3 w-3" />
                              {inquiry.clientPhone}
                            </div>
                          </div>

                          {/* Property & Status */}
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Property</p>
                            <h4 className="font-medium text-foreground mb-3">{inquiry.listingTitle}</h4>
                            <div className="flex flex-wrap gap-2">
                              <Badge variant="outline" className={inquiryStatusColor[inquiry.status] || ''}>
                                {inquiry.status}
                              </Badge>
                              <Badge variant="outline" className={priorityColor[inquiry.priority]}>
                                {inquiry.priority}
                              </Badge>
                            </div>
                          </div>

                          {/* Date & Action */}
                          <div className="flex flex-col justify-between">
                            <div>
                              <p className="text-xs text-muted-foreground mb-1">Date</p>
                              <div className="flex items-center gap-1 text-sm text-foreground">
                                <Calendar className="h-3 w-3" />
                                {new Date(inquiry.inquiryDate).toLocaleDateString()}
                              </div>
                            </div>
                            <Link href={`/dashboard/agent/inquiries/${inquiry.id}`}>
                              <Button variant="outline" size="sm" className="w-full">
                                Follow Up
                              </Button>
                            </Link>
                          </div>
                        </div>

                        {inquiry.notes && (
                          <div className="mt-4 pt-4 border-t">
                            <p className="text-xs text-muted-foreground mb-1">Notes</p>
                            <p className="text-sm text-foreground">{inquiry.notes}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center text-muted-foreground">
                    No inquiries found
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </DashboardShell>
  );
}
