import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

interface FollowUpActionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  followUp: any;
  onSuccess: () => void;
}

export function FollowUpActionModal({ open, onOpenChange, followUp, onSuccess }: FollowUpActionModalProps) {
  const [loading, setLoading] = useState(false);

  // Complete State
  const [outcome, setOutcome] = useState('');
  
  // Reschedule State
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [rescheduleType, setRescheduleType] = useState('call');
  const [rescheduleNotes, setRescheduleNotes] = useState('');

  useEffect(() => {
    if (open && followUp) {
      setOutcome('');
      setRescheduleType(followUp.type || 'call');
      setRescheduleNotes(followUp.notes || '');
      
      if (followUp.scheduledAt) {
        const d = new Date(followUp.scheduledAt);
        // Format to local date and time string suitable for inputs
        setRescheduleDate(d.toLocaleDateString('en-CA')); // YYYY-MM-DD
        setRescheduleTime(d.toTimeString().slice(0, 5)); // HH:MM
      }
    }
  }, [open, followUp]);

  const handleComplete = async () => {
    if (!followUp?.id) return;
    
    if (!outcome.trim()) {
      toast.error('Please provide an outcome note before completing.');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/v1/follow-ups', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ id: followUp.id, status: 'completed', outcome })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Follow-up marked as completed');
        onSuccess();
        onOpenChange(false);
      } else {
        toast.error(data.message || 'Failed to complete follow-up');
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReschedule = async () => {
    if (!followUp?.id || !rescheduleDate || !rescheduleTime) {
      toast.error('Please provide date and time for rescheduling');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const scheduledAt = new Date(`${rescheduleDate}T${rescheduleTime}`).toISOString();
      
      const res = await fetch('/api/v1/follow-ups', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ 
          id: followUp.id,
          type: rescheduleType, 
          scheduledAt, 
          notes: rescheduleNotes 
        })
      });

      const data = await res.json();
      if (data.success) {
        toast.success('Follow-up rescheduled successfully');
        onSuccess();
        onOpenChange(false);
      } else {
        toast.error(data.message || 'Failed to reschedule follow-up');
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!followUp) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] sm:w-full sm:max-w-[425px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Manage Follow-up</DialogTitle>
          <DialogDescription>
            Record the outcome or reschedule this follow-up.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="complete" className="mt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="complete">Complete</TabsTrigger>
            <TabsTrigger value="reschedule">Reschedule</TabsTrigger>
          </TabsList>

          <TabsContent value="complete" className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Outcome / Notes <span className="text-red-500">*</span></Label>
              <Textarea 
                placeholder="E.g., Client is interested but needs a week to discuss with family..." 
                value={outcome} 
                onChange={(e) => setOutcome(e.target.value)} 
                rows={4}
              />
            </div>
            <Button className="w-full bg-green-600 hover:bg-green-700" onClick={handleComplete} disabled={loading}>
              {loading ? 'Saving...' : 'Mark as Completed'}
            </Button>
          </TabsContent>

          <TabsContent value="reschedule" className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={rescheduleType} onValueChange={setRescheduleType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="call">Phone Call</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="meeting">In-Person Meeting</SelectItem>
                  <SelectItem value="virtual">Virtual Meeting</SelectItem>
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date <span className="text-red-500">*</span></Label>
                <Input 
                  type="date" 
                  value={rescheduleDate} 
                  onChange={(e) => setRescheduleDate(e.target.value)} 
                  min={new Date().toLocaleDateString('en-CA')}
                />
              </div>
              <div className="space-y-2">
                <Label>Time <span className="text-red-500">*</span></Label>
                <Input 
                  type="time" 
                  value={rescheduleTime} 
                  onChange={(e) => setRescheduleTime(e.target.value)} 
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Agenda / Notes</Label>
              <Textarea 
                placeholder="What is the follow-up about?" 
                value={rescheduleNotes} 
                onChange={(e) => setRescheduleNotes(e.target.value)} 
                rows={3}
              />
            </div>

            <Button className="w-full" onClick={handleReschedule} disabled={loading}>
              {loading ? 'Rescheduling...' : 'Update Schedule'}
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
