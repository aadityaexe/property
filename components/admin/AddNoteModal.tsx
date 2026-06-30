'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

interface AddNoteModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inquiryId: string;
  onSuccess: () => void;
}

export function AddNoteModal({ open, onOpenChange, inquiryId, onSuccess }: AddNoteModalProps) {
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!notes.trim()) {
      toast.error('Note cannot be empty');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('authToken');
      const res = await fetch(`/api/v1/admin/leads/${inquiryId}/notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ notes })
      });

      const json = await res.json();
      if (res.ok && json.success) {
        toast.success('Note added successfully');
        onSuccess();
        onOpenChange(false);
        setNotes('');
      } else {
        toast.error(json.message || 'Failed to add note');
      }
    } catch (err) {
      toast.error('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]" aria-describedby="dialog-description">
        <DialogHeader>
          <DialogTitle>Add Note</DialogTitle>
          <DialogDescription className="sr-only">Add a note to this lead</DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Textarea 
            placeholder="Type your note here..." 
            value={notes} 
            onChange={(e) => setNotes(e.target.value)} 
            rows={4}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={loading || !notes.trim()}>
            {loading ? 'Saving...' : 'Add Note'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
