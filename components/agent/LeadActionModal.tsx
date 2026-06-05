import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

interface LeadActionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inquiryId?: string;
  currentStatus?: string;
  currentPriority?: string;
  onSuccess: () => void;
}

export function LeadActionModal({ 
  open, 
  onOpenChange, 
  inquiryId, 
  currentStatus = 'new', 
  currentPriority = 'normal',
  onSuccess 
}: LeadActionModalProps) {
  const [loading, setLoading] = useState(false);

  // Status State
  const [status, setStatus] = useState(currentStatus);
  const [priority, setPriority] = useState(currentPriority);
  const [notes, setNotes] = useState('');

  // Follow-up State
  const [followUpDate, setFollowUpDate] = useState('');
  const [followUpTime, setFollowUpTime] = useState('');
  const [followUpType, setFollowUpType] = useState('call');
  const [followUpNotes, setFollowUpNotes] = useState('');

  const handleUpdateStatus = async () => {
    if (!inquiryId) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/v1/agent/leads/${inquiryId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ leadStatus: status, priority, notes })
      });

      const data = await res.json();
      if (data.success) {
        toast.success('Lead updated successfully');
        onSuccess();
        onOpenChange(false);
      } else {
        toast.error(data.message || 'Failed to update lead');
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleFollowUp = async () => {
    if (!inquiryId || !followUpDate || !followUpTime) {
      toast.error('Please provide date and time for the follow-up');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const scheduledAt = new Date(`${followUpDate}T${followUpTime}`).toISOString();
      
      const res = await fetch('/api/v1/follow-ups', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ 
          inquiryId, 
          type: followUpType, 
          scheduledAt, 
          notes: followUpNotes 
        })
      });

      const data = await res.json();
      if (data.success) {
        toast.success('Follow-up scheduled successfully');
        onSuccess();
        onOpenChange(false);
        // Reset form
        setFollowUpDate('');
        setFollowUpTime('');
        setFollowUpNotes('');
      } else {
        toast.error(data.message || 'Failed to schedule follow-up');
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] sm:w-full sm:max-w-[425px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Lead Actions</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="status" className="mt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="status">Update Status</TabsTrigger>
            <TabsTrigger value="schedule">Schedule Follow-up</TabsTrigger>
          </TabsList>

          <TabsContent value="status" className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Lead Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="contacted">Contacted</SelectItem>
                  <SelectItem value="qualified">Qualified</SelectItem>
                  <SelectItem value="proposal_sent">Proposal Sent</SelectItem>
                  <SelectItem value="closed">Closed / Won</SelectItem>
                  <SelectItem value="rejected">Rejected / Lost</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger>
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Update Notes (Optional)</Label>
              <Textarea 
                placeholder="Any updates on this lead?" 
                value={notes} 
                onChange={(e) => setNotes(e.target.value)} 
              />
            </div>

            <Button className="w-full" onClick={handleUpdateStatus} disabled={loading}>
              {loading ? 'Saving...' : 'Update Lead'}
            </Button>
          </TabsContent>

          <TabsContent value="schedule" className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={followUpType} onValueChange={setFollowUpType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="call">Phone Call</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="meeting">In-Person Meeting</SelectItem>
                  <SelectItem value="virtual">Virtual Meeting</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input 
                  type="date" 
                  value={followUpDate} 
                  onChange={(e) => setFollowUpDate(e.target.value)} 
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="space-y-2">
                <Label>Time</Label>
                <Input 
                  type="time" 
                  value={followUpTime} 
                  onChange={(e) => setFollowUpTime(e.target.value)} 
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Agenda / Notes</Label>
              <Textarea 
                placeholder="What is the follow-up about?" 
                value={followUpNotes} 
                onChange={(e) => setFollowUpNotes(e.target.value)} 
              />
            </div>

            <Button className="w-full" onClick={handleScheduleFollowUp} disabled={loading}>
              {loading ? 'Scheduling...' : 'Schedule Follow-up'}
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
