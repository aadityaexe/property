import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FileCheck, Plus, Clock, FileText, ArrowRight, CheckCircle2, AlertCircle, FileSearch, HelpCircle, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { ImageUpload } from '@/components/image-upload';

// A modern timeline stepper
function StatusTimeline({ status }: { status: string }) {
  const steps = [
    { key: 'pending', label: 'Submitted' },
    { key: 'in_progress', label: 'Processing' },
    { key: 'action_required', label: 'Action Needed' },
    { key: 'completed', label: 'Completed' }
  ];

  // Map rejected to a different visual or just show it instead of completed
  const isRejected = status === 'rejected';
  
  let currentIndex = steps.findIndex(s => s.key === status);
  if (currentIndex === -1) currentIndex = 0; // Default to first step if unknown
  if (isRejected) currentIndex = 3; // Show at the end for rejected

  return (
    <div className="relative mt-4">
      <div className="absolute left-0 top-1/2 w-full h-1 bg-secondary -translate-y-1/2 rounded-full" />
      <div 
        className={`absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full transition-all duration-500 ${isRejected ? 'bg-destructive' : 'bg-primary'}`} 
        style={{ width: `${(currentIndex / (steps.length - 1)) * 100}%` }} 
      />
      <div className="relative flex justify-between">
        {steps.map((step, idx) => {
          const isPast = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const isLast = idx === steps.length - 1;

          let displayLabel = step.label;
          if (isLast && isRejected) displayLabel = 'Rejected';

          return (
            <div key={step.key} className="flex flex-col items-center gap-2">
              <div 
                className={`
                  w-6 h-6 rounded-full flex items-center justify-center border-2 transition-colors duration-300 z-10 bg-background
                  ${isPast ? 'border-primary bg-primary text-primary-foreground' : 
                    isCurrent ? (isRejected ? 'border-destructive text-destructive bg-destructive/10' : 'border-primary text-primary bg-primary/10') : 
                    'border-muted text-muted-foreground'}
                `}
              >
                {isPast ? <CheckCircle2 className="w-3.5 h-3.5" /> : 
                 isCurrent && isRejected ? <AlertCircle className="w-3.5 h-3.5" /> :
                 <div className={`w-2 h-2 rounded-full ${isCurrent ? (isRejected ? 'bg-destructive' : 'bg-primary') : 'bg-transparent'}`} />}
              </div>
              <span className={`text-[10px] font-semibold uppercase tracking-wider absolute top-8 whitespace-nowrap
                ${isCurrent ? (isRejected ? 'text-destructive' : 'text-primary') : isPast ? 'text-foreground' : 'text-muted-foreground'}`}>
                {displayLabel}
              </span>
            </div>
          );
        })}
      </div>
      <div className="h-8" /> {/* Spacer for absolute labels */}
    </div>
  );
}

export function UserGovtRequestsTab() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [requests, setRequests] = useState<any[]>([]);
  const [availableServices, setAvailableServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [form, setForm] = useState({
    serviceType: '',
    notes: '',
    documentUrl: '', // New field for document attachment
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const [reqsRes, srvsRes] = await Promise.all([
        fetch('/api/v1/user/govt-requests', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/v1/govt-services?catalogue=true')
      ]);
      
      if (reqsRes.ok) {
        const json = await reqsRes.json();
        setRequests(json.data || []);
      }
      if (srvsRes.ok) {
        const json = await srvsRes.json();
        setAvailableServices(json.data || []);
      }
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const serviceFromQuery = searchParams?.get('service');
    if (serviceFromQuery) {
      setForm(prev => ({ ...prev, serviceType: serviceFromQuery }));
      setIsModalOpen(true);
      // Clean up the URL so it doesn't reopen on refresh
      router.replace('/dashboard/user?tab=govt-requests', { scroll: false });
    }
  }, [searchParams, router]);

  const openServiceModal = (serviceName: string) => {
    setForm({ serviceType: serviceName, notes: '', documentUrl: '' });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.serviceType) {
      toast.error('Please select a service type');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      
      // Construct metadata if a document was uploaded
      const metadata = form.documentUrl ? { documentUrl: form.documentUrl } : null;
      
      const res = await fetch('/api/v1/user/govt-requests', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          serviceType: form.serviceType,
          notes: form.notes,
          metadata
        })
      });
      
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success('Service request submitted successfully!');
        setIsModalOpen(false);
        setForm({ serviceType: '', notes: '', documentUrl: '' });
        loadData();
      } else {
        toast.error(json.message || 'Failed to submit request');
      }
    } catch (err) {
      toast.error('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  // Pre-defined rich content for standard services to display beautiful cards
  const getIconForService = (name: string) => {
    const lName = name.toLowerCase();
    if (lName.includes('property') || lName.includes('registry')) return <FileCheck className="h-6 w-6" />;
    if (lName.includes('tax')) return <FileText className="h-6 w-6" />;
    if (lName.includes('survey') || lName.includes('check')) return <FileSearch className="h-6 w-6" />;
    return <HelpCircle className="h-6 w-6" />;
  };

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      
      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-primary/5 p-6 rounded-2xl border border-primary/10">
        <div>
          <h2 className="text-xl font-bold text-foreground">Government Services</h2>
          <p className="text-sm text-muted-foreground mt-1 max-w-xl">
            Streamline your official property tasks. Request document verification, mutation certificates, tax payments, and official property registrations right from your dashboard.
          </p>
        </div>
        <Button className="gap-2 shrink-0 shadow-md" onClick={() => openServiceModal('General Inquiry')}>
          <Plus className="h-4 w-4" /> Custom Request
        </Button>
      </div>

      {/* ── Service Catalog ────────────────────────────────── */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Available Services</h3>
        {loading && availableServices.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => <div key={i} className="h-40 bg-secondary/50 animate-pulse rounded-xl" />)}
          </div>
        ) : availableServices.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableServices.map((service) => (
              <Card key={service.id} className="border border-secondary hover:border-primary/30 transition-colors shadow-sm group">
                <CardHeader className="pb-3">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    {getIconForService(service.name)}
                  </div>
                  <CardTitle className="text-base font-bold line-clamp-1">{service.name}</CardTitle>
                </CardHeader>
                <CardContent className="pb-2">
                  <p className="text-sm text-muted-foreground line-clamp-2 min-h-[40px]">
                    {service.description || "Official government processing service."}
                  </p>
                  <div className="flex items-center gap-4 mt-4 text-xs font-semibold text-foreground">
                    {service.fee > 0 && (
                      <span className="flex items-center gap-1.5 bg-secondary px-2 py-1 rounded-md">
                        ₹ {service.fee}
                      </span>
                    )}
                    {service.estimatedDays > 0 && (
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <Clock className="w-3.5 h-3.5" /> {service.estimatedDays} days
                      </span>
                    )}
                  </div>
                </CardContent>
                <CardFooter>
                  <Button variant="ghost" className="w-full justify-between hover:bg-primary hover:text-primary-foreground group/btn" onClick={() => openServiceModal(service.name)}>
                    Apply Now
                    <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="bg-secondary/30 rounded-xl p-8 text-center text-muted-foreground text-sm">
            No standard services available at the moment. You can still submit a custom request.
          </div>
        )}
      </div>

      {/* ── Active & Past Requests ──────────────────────────── */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">Your Requests</h3>
        
        {loading && requests.length === 0 ? (
           <div className="space-y-4">
             {[1, 2].map(i => <div key={i} className="h-40 bg-secondary/50 animate-pulse rounded-xl" />)}
           </div>
        ) : requests.length === 0 ? (
          <div className="bg-secondary/20 rounded-xl p-10 flex flex-col items-center justify-center text-center border border-dashed border-secondary">
            <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center shadow-sm mb-4">
              <FileCheck className="h-8 w-8 text-muted-foreground/50" />
            </div>
            <h4 className="font-semibold text-foreground mb-1">No requests found</h4>
            <p className="text-sm text-muted-foreground max-w-sm mb-6">
              You haven't applied for any government services yet. Browse the catalog above to get started.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {requests.map((req) => (
              <Card key={req.id} className="border-0 shadow-sm ring-1 ring-border/50 overflow-hidden">
                <CardHeader className="bg-secondary/10 border-b pb-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <CardTitle className="text-base font-bold">{req.serviceType}</CardTitle>
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5" />
                        Submitted on {new Date(req.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                        {req.id && <span className="text-muted-foreground/50">· ID: #{req.id.slice(-6).toUpperCase()}</span>}
                      </p>
                    </div>
                    {req.assignedTo && (
                      <div className="bg-background border rounded-lg px-3 py-1.5 flex flex-col sm:items-end">
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Assigned Official</span>
                        <span className="text-xs font-medium">{req.assignedTo.firstName} {req.assignedTo.lastName}</span>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-6 pb-8">
                  <div className="max-w-3xl mx-auto px-4">
                    <StatusTimeline status={req.status || 'pending'} />
                  </div>
                  
                  {req.notes && (
                    <div className="mt-8 bg-secondary/20 p-4 rounded-xl border border-secondary">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Your Notes</p>
                      <p className="text-sm text-foreground/90 whitespace-pre-wrap">{req.notes}</p>
                    </div>
                  )}

                  {req.metadata && (() => {
                    try {
                      const meta = JSON.parse(req.metadata);
                      if (meta.documentUrl) {
                        return (
                          <div className="mt-4 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                              <FileText className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-sm font-medium">Attached Document</p>
                              <a href={meta.documentUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline">
                                View File
                              </a>
                            </div>
                          </div>
                        );
                      }
                    } catch(e) {}
                    return null;
                  })()}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* ── New Request Modal ─────────────────────────────── */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Request Service</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5 pt-2">
            <div className="space-y-2">
              <Label>Service Type *</Label>
              <Input 
                value={form.serviceType} 
                disabled 
                className="bg-secondary/50 font-semibold"
              />
            </div>
            
            <div className="space-y-2">
              <Label>Required Documents / ID Proof (Optional)</Label>
              <div className="p-1 bg-secondary/20 rounded-xl border border-secondary border-dashed">
                <ImageUpload 
                  value={form.documentUrl} 
                  onChange={(url) => setForm({ ...form, documentUrl: url })} 
                  folder="documents"
                  label="" // label handled above
                />
              </div>
              <p className="text-[11px] text-muted-foreground">Upload a clear photo of your document (e.g. Aadhar, Property Deed, Receipt).</p>
            </div>

            <div className="space-y-2">
              <Label>Additional Notes</Label>
              <Textarea 
                placeholder="Provide any specific requirements, property details, or context..." 
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={4}
                className="resize-none"
              />
            </div>

            <div className="pt-2">
              <Button type="submit" className="w-full shadow-md" disabled={submitting}>
                {submitting ? 'Submitting Request...' : 'Submit Request'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
