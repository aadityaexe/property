import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, Clock, Calendar as CalendarIcon, FileText } from 'lucide-react';
import { toast } from 'sonner';

export function AgentFollowUpsTab() {
  const [followUps, setFollowUps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFollowUps = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/v1/follow-ups?pageSize=50', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setFollowUps(data.data);
      } else {
        toast.error('Failed to load follow-ups');
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFollowUps();
  }, [fetchFollowUps]);

  const handleComplete = async (id: string) => {
    const outcome = window.prompt("Outcome notes for this follow-up:");
    if (outcome === null) return; // User cancelled

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/v1/follow-ups', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ id, status: 'completed', outcome })
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Follow-up completed');
        fetchFollowUps();
      } else {
        toast.error(data.message || 'Failed to complete follow-up');
      }
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const getStatusBadge = (status: string, scheduledAt: string) => {
    if (status === 'completed') return <Badge variant="outline" className="bg-green-100 text-green-700">Completed</Badge>;
    
    const isOverdue = new Date(scheduledAt) < new Date() && status === 'pending';
    if (isOverdue) return <Badge variant="outline" className="bg-red-100 text-red-700">Overdue</Badge>;
    
    return <Badge variant="outline" className="bg-yellow-100 text-yellow-700">Pending</Badge>;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex justify-between items-center">
          <span>Your Scheduled Follow-ups</span>
          <Button variant="outline" size="sm" onClick={fetchFollowUps} disabled={loading}>
            Refresh
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Lead Contact</TableHead>
              <TableHead>Property</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Scheduled For</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Notes</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  Loading follow-ups...
                </TableCell>
              </TableRow>
            ) : followUps.length > 0 ? (
              followUps.map((f) => (
                <TableRow key={f.id}>
                  <TableCell>
                    <div className="font-medium">
                      {f.inquiry?.user?.firstName} {f.inquiry?.user?.lastName}
                    </div>
                    <div className="text-xs text-muted-foreground">{f.inquiry?.user?.phone || 'No phone'}</div>
                  </TableCell>
                  <TableCell className="max-w-[150px] truncate text-sm">
                    {f.inquiry?.property?.title || 'General Inquiry'}
                  </TableCell>
                  <TableCell className="capitalize text-sm">{f.type}</TableCell>
                  <TableCell className="text-sm">
                    <div className="flex items-center gap-1">
                      <CalendarIcon className="h-3 w-3" />
                      {new Date(f.scheduledAt).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                      <Clock className="h-3 w-3" />
                      {new Date(f.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(f.status, f.scheduledAt)}</TableCell>
                  <TableCell className="max-w-[200px] truncate text-sm">
                    {f.notes || '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    {f.status === 'pending' && (
                      <Button size="sm" onClick={() => handleComplete(f.id)} className="gap-1 bg-green-600 hover:bg-green-700">
                        <CheckCircle className="h-3 w-3" />
                        Complete
                      </Button>
                    )}
                    {f.status === 'completed' && (
                      <Button size="sm" variant="outline" className="gap-1" onClick={() => toast.info(f.outcome || 'No outcome provided')}>
                        <FileText className="h-3 w-3" />
                        Outcome
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No follow-ups scheduled.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
