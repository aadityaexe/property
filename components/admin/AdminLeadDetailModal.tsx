import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Building2, User, Phone, Mail, Calendar, MapPin, Tag, Activity } from 'lucide-react';

interface AdminLeadDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  leadId?: string;
}

export function AdminLeadDetailModal({ open, onOpenChange, leadId }: AdminLeadDetailModalProps) {
  const [loading, setLoading] = useState(true);
  const [lead, setLead] = useState<any>(null);

  useEffect(() => {
    if (open && leadId) {
      loadLeadDetails();
    } else {
      setLead(null);
    }
  }, [open, leadId]);

  const loadLeadDetails = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/v1/admin/leads/${leadId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setLead(data.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  const currentAssignment = lead?.leadAssignments?.[0];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] sm:w-full sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex flex-wrap items-center gap-2">
            Lead Details
            {lead?.leadStatus && (
              <Badge variant="outline" className="capitalize">
                {lead.leadStatus}
              </Badge>
            )}
            {lead?.priority && (
              <Badge className={
                lead.priority === 'high' ? 'bg-red-100 text-red-700' :
                lead.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
              }>
                {lead.priority} Priority
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="py-12 flex justify-center text-muted-foreground">Loading details...</div>
        ) : !lead ? (
          <div className="py-12 flex justify-center text-muted-foreground">Lead not found.</div>
        ) : (
          <div className="mt-4 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Customer Info */}
              <div className="p-4 rounded-lg border bg-card">
                <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-muted-foreground">
                  <User className="w-4 h-4" /> Customer Information
                </div>
                <div className="space-y-2 text-sm">
                  <p className="font-medium text-base">
                    {lead.user?.firstName} {lead.user?.lastName}
                  </p>
                  {lead.user?.email && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="w-3 h-3" /> {lead.user.email}
                    </div>
                  )}
                  {lead.user?.phone && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="w-3 h-3" /> {lead.user.phone}
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-3 h-3" /> Since {new Date(lead.user?.createdAt || lead.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>

              {/* Property Info */}
              <div className="p-4 rounded-lg border bg-card">
                <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-muted-foreground">
                  <Building2 className="w-4 h-4" /> Property Interest
                </div>
                {lead.property ? (
                  <div className="space-y-2 text-sm">
                    <p className="font-medium text-base truncate" title={lead.property.title}>
                      {lead.property.title}
                    </p>
                    <div className="flex items-center gap-2 text-muted-foreground truncate">
                      <MapPin className="w-3 h-3 flex-shrink-0" /> {lead.property.location}
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Tag className="w-3 h-3" /> ₹{lead.property.price.toLocaleString('en-IN')}
                    </div>
                    <Badge variant="secondary" className="capitalize text-xs">
                      {lead.property.listingType}
                    </Badge>
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground h-full flex items-center justify-center">
                    General Inquiry (No specific property)
                  </div>
                )}
              </div>
            </div>

            {/* Agent Assignment Status */}
            <div className="p-4 rounded-lg border bg-primary/5 border-primary/20">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-primary mb-1">Current Assignment</h4>
                  {currentAssignment?.agent ? (
                    <p className="text-sm font-medium">
                      {currentAssignment.agent.firstName} {currentAssignment.agent.lastName}
                      <span className="text-muted-foreground font-normal ml-2 text-xs">
                        (Assigned: {new Date(currentAssignment.assignedAt).toLocaleDateString()})
                      </span>
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">Unassigned</p>
                  )}
                </div>
                {lead.isConnected && (
                  <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
                    Contact Established
                  </Badge>
                )}
              </div>
            </div>

            <Tabs defaultValue="followups">
              <TabsList className="w-full">
                <TabsTrigger value="followups" className="flex-1">Agent Follow-Ups</TabsTrigger>
                <TabsTrigger value="history" className="flex-1">Activity History</TabsTrigger>
              </TabsList>

              <TabsContent value="followups" className="mt-4">
                {lead.followUps?.length > 0 ? (
                  <div className="space-y-3">
                    {lead.followUps.map((fu: any) => (
                      <div key={fu.id} className="p-3 border rounded-md bg-card flex flex-col gap-2">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="capitalize">{fu.type}</Badge>
                            <span className="text-sm font-medium">
                              {new Date(fu.scheduledAt).toLocaleString()}
                            </span>
                          </div>
                          {fu.status === 'completed' ? (
                            <Badge className="bg-green-100 text-green-700">Completed</Badge>
                          ) : (
                            <Badge variant="outline" className="bg-yellow-100 text-yellow-700">Pending</Badge>
                          )}
                        </div>
                        {fu.notes && (
                          <div className="text-sm text-muted-foreground mt-1">
                            <span className="font-semibold text-foreground">Agenda: </span>{fu.notes}
                          </div>
                        )}
                        {fu.outcome && (
                          <div className="text-sm text-muted-foreground mt-1 bg-muted/50 p-2 rounded">
                            <span className="font-semibold text-foreground">Outcome: </span>{fu.outcome}
                          </div>
                        )}
                        {fu.completedAt && (
                          <div className="text-xs text-muted-foreground mt-1">
                            Completed on: {new Date(fu.completedAt).toLocaleString()}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground border rounded-lg bg-muted/20">
                    No follow-ups have been scheduled for this lead yet.
                  </div>
                )}
              </TabsContent>

              <TabsContent value="history" className="mt-4">
                {lead.auditLogs?.length > 0 ? (
                  <div className="relative border-l-2 border-muted ml-3 space-y-6 pb-4">
                    {lead.auditLogs.map((log: any, index: number) => (
                      <div key={log.id} className="relative pl-6">
                        <div className="absolute w-3 h-3 bg-primary rounded-full -left-[7px] top-1.5" />
                        <div className="text-sm font-medium">
                          {log.action.replace('lead.', '').replace('_', ' ').toUpperCase()}
                        </div>
                        <div className="text-xs text-muted-foreground mb-1">
                          {new Date(log.createdAt).toLocaleString()} by {log.user?.firstName || 'System'}
                        </div>
                        {log.details && (
                          <div className="text-xs bg-muted/50 p-2 rounded mt-2 font-mono overflow-x-auto">
                            {(() => {
                              try {
                                const data = typeof log.details === 'string' ? JSON.parse(log.details) : log.details;
                                if (typeof data === 'object' && data !== null) {
                                  return (
                                    <div className="flex flex-col gap-1">
                                      {Object.entries(data).map(([key, value]) => (
                                        <div key={key}>
                                          <span className="text-muted-foreground mr-1">{key}:</span> 
                                          {String(value)}
                                        </div>
                                      ))}
                                    </div>
                                  );
                                }
                                return String(data);
                              } catch {
                                return typeof log.details === 'string' ? log.details : JSON.stringify(log.details, null, 2);
                              }
                            })()}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground border rounded-lg bg-muted/20">
                    No activity history found.
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
