'use client';

import { useEffect, useState } from 'react';
import { DashboardShell } from '@/components/dashboard-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Mail, Phone, Calendar, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

interface Lead {
  assignmentId: string;
  assignedAt: string;
  assignedBy: any;
  inquiry: {
    id: string;
    status: string;
    priority: string;
    notes: string;
    createdAt: string;
  };
  customer: {
    name: string;
    email: string;
    phone: string;
  } | null;
  property: {
    title: string;
  } | null;
}

const COLUMNS = ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Closed'];

export default function LeadsPipelinePage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLeads = async () => {
    try {
      const res = await fetch('/api/v1/agent/leads?pageSize=50');
      const json = await res.json();
      if (json.success) setLeads(json.data || []);
      else toast.error('Failed to load leads');
    } catch (e) {
      toast.error('Error loading leads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const getLeadsByStatus = (status: string) => {
    return leads.filter((l) => {
      // Normalizing status text for match
      const lStatus = l.inquiry.status.toLowerCase().replace('_', ' ');
      return lStatus === status.toLowerCase();
    });
  };

  return (
    <DashboardShell title="Lead Pipeline" description="Manage your assigned leads across stages">
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-6">
          {COLUMNS.map((column) => (
            <div key={column} className="flex-1 min-w-[300px] max-w-[350px] bg-muted/30 rounded-lg p-3 h-full flex flex-col">
              <div className="flex items-center justify-between mb-4 px-2">
                <h3 className="font-semibold text-sm">{column}</h3>
                <Badge variant="secondary">{getLeadsByStatus(column).length}</Badge>
              </div>
              
              <div className="flex flex-col gap-3">
                {getLeadsByStatus(column).map((lead) => (
                  <Card key={lead.assignmentId} className="cursor-pointer hover:border-primary/50 transition-colors">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium text-sm line-clamp-1">
                          {lead.customer?.name || 'Unknown Client'}
                        </h4>
                        <Badge variant="outline" className="text-[10px]">
                          {lead.inquiry.priority}
                        </Badge>
                      </div>
                      
                      <p className="text-xs text-muted-foreground line-clamp-1 mb-3">
                        {lead.property?.title || 'General Inquiry'}
                      </p>
                      
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Phone className="h-3 w-3" />
                          <span>{lead.customer?.phone || 'No phone'}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(lead.assignedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                {getLeadsByStatus(column).length === 0 && (
                  <div className="text-center py-6 border-2 border-dashed border-muted-foreground/20 rounded-md text-muted-foreground text-xs">
                    No leads
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
