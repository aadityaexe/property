'use client';

import { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

interface LeadAssignmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultInquiryId?: string;
  onSuccess: () => void;
}

export function LeadAssignmentModal({ open, onOpenChange, defaultInquiryId, onSuccess }: LeadAssignmentModalProps) {
  const [inquiryId, setInquiryId] = useState(defaultInquiryId || '');
  const [agentId, setAgentId] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const [agents, setAgents] = useState<any[]>([]);
  const [agentSearch, setAgentSearch] = useState('');
  const [showAgentDropdown, setShowAgentDropdown] = useState(false);

  const [leads, setLeads] = useState<any[]>([]);
  const [leadSearch, setLeadSearch] = useState('');
  const [showLeadDropdown, setShowLeadDropdown] = useState(false);

  const loadAgents = useCallback(async () => {
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('authToken');
      const res = await fetch('/api/v1/admin/users?role=agent&pageSize=100', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const json = await res.json();
        setAgents(json.data);
      }
    } catch (err) {
      console.error('Failed to load agents', err);
    }
  }, []);

  const loadLeads = useCallback(async () => {
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('authToken');
      // Fetch leads that are new/contacted and maybe not assigned, but for now we fetch all open leads
      const res = await fetch('/api/v1/admin/leads?pageSize=100', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const json = await res.json();
        setLeads(json.data);
      }
    } catch (err) {
      console.error('Failed to load leads', err);
    }
  }, []);

  useEffect(() => {
    if (open) {
      loadAgents();
      loadLeads();
      if (defaultInquiryId) {
        setInquiryId(defaultInquiryId);
      }
    }
  }, [open, defaultInquiryId, loadAgents, loadLeads]);

  const filteredAgents = agents.filter((a) => {
    if (!agentSearch) return true;
    const q = agentSearch.toLowerCase();
    const fullName = `${a.firstName || ''} ${a.lastName || ''}`.toLowerCase();
    return (
      a.id.toLowerCase().includes(q) ||
      (a.email && a.email.toLowerCase().includes(q)) ||
      fullName.includes(q)
    );
  });

  const filteredLeads = leads.filter((l) => {
    if (!leadSearch) return true;
    const q = leadSearch.toLowerCase();
    const userName = `${l.user?.firstName || ''} ${l.user?.lastName || ''}`.toLowerCase();
    const propertyTitle = l.property?.title?.toLowerCase() || '';
    return (
      l.id.toLowerCase().includes(q) ||
      userName.includes(q) ||
      (l.user?.email && l.user.email.toLowerCase().includes(q)) ||
      propertyTitle.includes(q)
    );
  });

  const handleSubmit = async () => {
    if (!inquiryId || !agentId) {
      toast.error('Please select a lead and an agent');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('authToken');
      const res = await fetch('/api/v1/admin/leads/assign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ inquiryId, agentId, notes })
      });

      const json = await res.json();
      if (res.ok && json.success) {
        toast.success('Lead assigned successfully');
        onSuccess();
        onOpenChange(false);
        setInquiryId('');
        setAgentId('');
        setNotes('');
      } else {
        toast.error(json.message || 'Failed to assign lead');
      }
    } catch (err) {
      toast.error('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] sm:w-full sm:max-w-[425px] max-h-[90vh] overflow-y-auto" aria-describedby="dialog-description">
        <DialogHeader>
          <DialogTitle>Assign Lead to Agent</DialogTitle>
          <DialogDescription className="sr-only">Assign a lead to a specific agent</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          
          <div className="space-y-2">
            <Label>Select Lead</Label>
            {defaultInquiryId ? (
              (() => {
                const selectedLead = leads.find((l) => l.id === inquiryId);
                return (
                  <div className="p-3 border rounded-lg bg-muted/50 text-sm space-y-1 text-left">
                    {selectedLead ? (
                      <>
                        <p className="font-semibold text-foreground">
                          {selectedLead.user ? `${selectedLead.user.firstName || ''} ${selectedLead.user.lastName || ''}`.trim() || selectedLead.user.email : 'Guest'}
                        </p>
                        {selectedLead.user?.phone && (
                          <p className="text-xs text-muted-foreground">Phone: {selectedLead.user.phone}</p>
                        )}
                        {selectedLead.user?.email && (
                          <p className="text-xs text-muted-foreground">Email: {selectedLead.user.email}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">Property: {selectedLead.property?.title || '—'}</p>
                        <p className="text-xs text-muted-foreground">Location: {selectedLead.property?.location || '—'}</p>
                      </>
                    ) : (
                      <p className="text-muted-foreground animate-pulse">Loading lead details...</p>
                    )}
                  </div>
                );
              })()
            ) : (
              <div className="relative">
                <Input 
                  value={leadSearch} 
                  onChange={(e) => {
                    const val = e.target.value;
                    setLeadSearch(val);
                    setInquiryId(val);
                    setShowLeadDropdown(true);
                  }}
                  onFocus={() => setShowLeadDropdown(true)}
                  onBlur={() => setTimeout(() => setShowLeadDropdown(false), 200)}
                  placeholder="Search lead by name, email, property, or ID..." 
                />
                {showLeadDropdown && (
                  <div className="absolute z-50 w-full mt-1 bg-popover text-popover-foreground rounded-md border border-border shadow-lg max-h-60 overflow-y-auto">
                    {filteredLeads.length === 0 ? (
                      <div className="p-2 text-xs text-muted-foreground text-center">No leads found</div>
                    ) : (
                      filteredLeads.map((lead) => {
                        const leadName = lead.user ? `${lead.user.firstName || ''} ${lead.user.lastName || ''}`.trim() || lead.user.email : 'Guest';
                        return (
                          <div
                            key={lead.id}
                            className="p-2 text-sm hover:bg-secondary/50 cursor-pointer transition-colors text-left"
                            onClick={() => {
                              setInquiryId(lead.id);
                              setLeadSearch(`${leadName} - ${lead.property?.title || 'Unknown Property'}`);
                              setShowLeadDropdown(false);
                            }}
                          >
                            <p className="font-medium">{leadName}</p>
                            <p className="text-xs text-muted-foreground">Property: {lead.property?.title || 'Unknown Property'}</p>
                            <p className="text-[10px] text-muted-foreground/70 font-mono">ID: {lead.id}</p>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-2 relative">
            <Label>Assign to Agent</Label>
            <div className="relative">
              <Input 
                value={agentSearch} 
                onChange={(e) => {
                  const val = e.target.value;
                  setAgentSearch(val);
                  setAgentId(val);
                  setShowAgentDropdown(true);
                }}
                onFocus={() => setShowAgentDropdown(true)}
                onBlur={() => setTimeout(() => setShowAgentDropdown(false), 200)}
                placeholder="Search agent by name, email, or ID..." 
              />
              {showAgentDropdown && (
                <div className="absolute z-50 w-full mt-1 bg-popover text-popover-foreground rounded-md border border-border shadow-lg max-h-60 overflow-y-auto">
                  {filteredAgents.length === 0 ? (
                    <div className="p-2 text-xs text-muted-foreground text-center">No agents found</div>
                  ) : (
                    filteredAgents.map((agent) => (
                      <div
                        key={agent.id}
                        className="p-2 text-sm hover:bg-secondary/50 cursor-pointer transition-colors text-left"
                        onClick={() => {
                          setAgentId(agent.id);
                          setAgentSearch(`${agent.firstName || ''} ${agent.lastName || ''} (${agent.email})`.trim());
                          setShowAgentDropdown(false);
                        }}
                      >
                        <p className="font-medium">{agent.firstName} {agent.lastName}</p>
                        <p className="text-xs text-muted-foreground">{agent.email}</p>
                        <p className="text-[10px] text-muted-foreground/70 font-mono">ID: {agent.id}</p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Assignment Notes (Optional)</Label>
            <Textarea 
              placeholder="E.g., High priority buyer, call ASAP." 
              value={notes} 
              onChange={(e) => setNotes(e.target.value)} 
            />
          </div>
          
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={loading || !inquiryId.match(/^[0-9a-fA-F]{24}$/) || !agentId.match(/^[0-9a-fA-F]{24}$/)}>
            {loading ? 'Assigning...' : 'Assign Lead'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
