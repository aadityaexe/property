'use client';

import { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
  const [leads, setLeads] = useState<any[]>([]);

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
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Assign Lead to Agent</DialogTitle>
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
              <Select value={inquiryId} onValueChange={setInquiryId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a lead..." />
                </SelectTrigger>
                <SelectContent>
                  {leads.map((lead) => {
                    const leadName = lead.user ? `${lead.user.firstName || ''} ${lead.user.lastName || ''}`.trim() || lead.user.email : 'Guest';
                    return (
                      <SelectItem key={lead.id} value={lead.id}>
                        {leadName} - {lead.property?.title || 'Unknown Property'}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="space-y-2">
            <Label>Assign to Agent</Label>
            <Select value={agentId} onValueChange={setAgentId}>
              <SelectTrigger>
                <SelectValue placeholder="Select an agent..." />
              </SelectTrigger>
              <SelectContent>
                {agents.map((agent) => (
                  <SelectItem key={agent.id} value={agent.id}>
                    {agent.firstName} {agent.lastName} ({agent.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
          <Button onClick={handleSubmit} disabled={loading || !inquiryId || !agentId}>
            {loading ? 'Assigning...' : 'Assign Lead'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
