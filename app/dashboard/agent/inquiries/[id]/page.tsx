import { generatePropertySlug } from "@/lib/utils";
'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { DashboardShell } from '@/components/dashboard-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Save, Mail, Phone, Calendar, User, FileText, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';

function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token') || localStorage.getItem('authToken');
}

async function apiFetch(url: string, options?: RequestInit) {
  const token = getToken();
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
  });
  return res.json();
}

export default function InquiryFollowUpPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [inquiry, setInquiry] = useState<any>(null);
  const [status, setStatus] = useState('new');
  const [priority, setPriority] = useState('medium');
  const [notes, setNotes] = useState('');
  const [nextFollowUp, setNextFollowUp] = useState('');

  useEffect(() => {
    if (!id) return;

    const fetchInquiry = async () => {
      try {
        const res = await apiFetch(`/api/v1/agent/inquiries/${id}`);
        if (res.success && res.data) {
          const inq = res.data;
          setInquiry(inq);
          setStatus(inq.status || 'new');
          setPriority(inq.priority || 'medium');
          setNotes(inq.notes || '');
          
          if (inq.nextFollowUp) {
            try {
              const datePart = new Date(inq.nextFollowUp).toISOString().split('T')[0];
              setNextFollowUp(datePart);
            } catch (e) {
              setNextFollowUp('');
            }
          } else {
            setNextFollowUp('');
          }
        } else {
          toast.error(res.message || 'Failed to load inquiry details.');
        }
      } catch (err) {
        console.error(err);
        toast.error('An error occurred while fetching inquiry details.');
      } finally {
        setLoading(false);
      }
    };

    fetchInquiry();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setSubmitting(true);
    try {
      const res = await apiFetch(`/api/v1/agent/inquiries/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          status,
          notes,
          priority,
          nextFollowUp: nextFollowUp ? new Date(nextFollowUp).toISOString() : null,
        }),
      });

      if (res.success) {
        toast.success('Inquiry updated successfully!');
        router.push('/dashboard/agent/inquiries');
      } else {
        toast.error(res.message || 'Failed to update inquiry.');
      }
    } catch (err) {
      console.error(err);
      toast.error('An error occurred while updating inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  const statusColors: Record<string, string> = {
    new: 'bg-blue-100 text-blue-700 border-blue-300',
    contacted: 'bg-purple-100 text-purple-700 border-purple-300',
    qualified: 'bg-indigo-100 text-indigo-700 border-indigo-300',
    proposal_sent: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    closed: 'bg-green-100 text-green-700 border-green-300',
  };

  const priorityColors: Record<string, string> = {
    high: 'bg-red-100 text-red-700 border-red-300',
    medium: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    low: 'bg-green-100 text-green-700 border-green-300',
  };

  if (loading) {
    return (
      <DashboardShell title="Inquiry Follow-Up" description="Review details and follow up with the client">
        <div className="flex justify-center items-center h-64">
          <p className="text-muted-foreground text-sm">Loading inquiry details...</p>
        </div>
      </DashboardShell>
    );
  }

  if (!inquiry) {
    return (
      <DashboardShell title="Inquiry Follow-Up" description="Review details and follow up with the client">
        <div className="text-center py-12">
          <p className="text-muted-foreground">Inquiry not found.</p>
          <Link href="/dashboard/agent/inquiries" className="mt-4 inline-block">
            <Button variant="outline">Back to Inquiries</Button>
          </Link>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title="Inquiry Follow-Up" description="Review details and follow up with the client">
      <Link
        href="/dashboard/agent/inquiries"
        className="group mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to inquiries
      </Link>

      <div className="grid gap-6 md:grid-cols-3 max-w-5xl mx-auto">
        {/* Left Column: Client Details & Info */}
        <div className="md:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Client Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-base text-foreground">{inquiry.clientName}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Interested Buyer / Client</p>
              </div>

              <div className="space-y-2 border-t pt-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="h-4 w-4 text-primary/70 shrink-0" />
                  <a href={`mailto:${inquiry.clientEmail}`} className="hover:text-primary transition-colors truncate">
                    {inquiry.clientEmail}
                  </a>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="h-4 w-4 text-primary/70 shrink-0" />
                  {inquiry.clientPhone ? (
                    <a href={`tel:${inquiry.clientPhone}`} className="hover:text-primary transition-colors">
                      {inquiry.clientPhone}
                    </a>
                  ) : (
                    <span>No phone number</span>
                  )}
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4 text-primary/70 shrink-0" />
                  <span>Received: {new Date(inquiry.inquiryDate).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-3 border-t">
                <a href={`mailto:${inquiry.clientEmail}`} className="w-full">
                  <Button variant="outline" size="sm" className="w-full gap-2">
                    <Mail className="h-4 w-4" /> Send Email
                  </Button>
                </a>
                {inquiry.clientPhone && (
                  <a href={`tel:${inquiry.clientPhone}`} className="w-full">
                    <Button variant="outline" size="sm" className="w-full gap-2">
                      <Phone className="h-4 w-4" /> Call Client
                    </Button>
                  </a>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Property Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <h4 className="font-semibold text-sm text-foreground leading-snug">{inquiry.listingTitle}</h4>
              </div>
              <Link href={`/properties/${inquiry.listingId}`} target="_blank" className="inline-flex items-center gap-1 text-xs text-primary hover:underline font-medium">
                View Property Listing <ExternalLink className="h-3 w-3" />
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Follow-Up Action Form */}
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Follow-Up Action</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="status">Inquiry Status</Label>
                    <Select value={status} onValueChange={setStatus}>
                      <SelectTrigger id="status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="contacted">Contacted</SelectItem>
                        <SelectItem value="qualified">Qualified</SelectItem>
                        <SelectItem value="proposal_sent">Proposal Sent</SelectItem>
                        <SelectItem value="closed">Closed / Deal Won</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="priority">Priority Level</Label>
                    <Select value={priority} onValueChange={setPriority}>
                      <SelectTrigger id="priority">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="next-followup">Next Follow-Up Date</Label>
                  <Input
                    id="next-followup"
                    type="date"
                    value={nextFollowUp}
                    onChange={(e) => setNextFollowUp(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="notes">Interaction Notes / Progress Updates</Label>
                  <Textarea
                    id="notes"
                    placeholder="Provide details about call discussions, customer preferences, or proposal details..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={6}
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Link href="/dashboard/agent/inquiries">
                    <Button type="button" variant="outline">
                      Cancel
                    </Button>
                  </Link>
                  <Button type="submit" disabled={submitting}>
                    <Save className="h-4 w-4 mr-2" />
                    {submitting ? 'Saving...' : 'Save Follow-Up'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardShell>
  );
}
