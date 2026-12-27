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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

// A modern timeline stepper
function StatusTimeline({ status }: { status: string }) {
  const steps = [
    { key: 'pending', label: 'Submitted' },
    { key: 'processing', label: 'Processing' },
    { key: 'completed', label: 'Completed' }
  ];

  const normalizedStatus = status === 'in_progress' ? 'processing' : status;
  const isRejected = normalizedStatus === 'rejected';
  let currentIndex = steps.findIndex(s => s.key === normalizedStatus);
  if (currentIndex === -1) currentIndex = 0;
  if (isRejected) currentIndex = 2;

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
      <div className="h-8" />
    </div>
  );
}

const getIconForService = (name: string) => {
  const lName = name.toLowerCase();
  if (lName.includes('property') || lName.includes('registry')) return <FileCheck className="h-6 w-6" />;
  if (lName.includes('tax')) return <FileText className="h-6 w-6" />;
  if (lName.includes('survey') || lName.includes('check')) return <FileSearch className="h-6 w-6" />;
  return <HelpCircle className="h-6 w-6" />;
};


// ─── COMPONENT: SERVICES CATALOGUE ──────────────────────────────────────────────
export function UserGovtServicesCatalogue() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [availableServices, setAvailableServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [form, setForm] = useState({
    serviceType: '',
    notes: '',
    documentUrl: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/govt-services?catalogue=true');
      if (res.ok) {
        const json = await res.json();
        setAvailableServices(json.data || []);
      }
    } catch (err) {
      toast.error('Failed to load services');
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
      router.replace('/dashboard/user/govt-services', { scroll: false });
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
        // Redirect to their requests page
        router.push('/dashboard/user/govt-requests');
      } else {
        toast.error(json.message || 'Failed to submit request');
      }
    } catch (err) {
      toast.error('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-primary/5 p-6 rounded-2xl border border-primary/10">
        <div>
          <h2 className="text-xl font-bold text-foreground">Government Services Catalogue</h2>
          <p className="text-sm text-muted-foreground mt-1 max-w-xl">
            Streamline your official property tasks. Request document verification, mutation certificates, tax payments, and official property registrations.
          </p>
        </div>
        <Button className="gap-2 shrink-0 shadow-md" onClick={() => openServiceModal('General Inquiry')}>
          <Plus className="h-4 w-4" /> Custom Request
        </Button>
      </div>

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
                  label="" 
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

// ─── COMPONENT: USER REQUESTS LIST ──────────────────────────────────────────────
export function UserGovtRequestsList() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReq, setSelectedReq] = useState<any>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/v1/user/govt-requests', { headers: { 'Authorization': `Bearer ${token}` } });
      if (res.ok) {
        const json = await res.json();
        setRequests(json.data || []);
      }
    } catch (err) {
      toast.error('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-primary/5 p-6 rounded-2xl border border-primary/10">
        <div>
          <h2 className="text-xl font-bold text-foreground">Your Government Requests</h2>
          <p className="text-sm text-muted-foreground mt-1 max-w-xl">
            Track the progress of your submitted government service requests and verifications.
          </p>
        </div>
      </div>

      <div>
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
              You haven't applied for any government services yet.
            </p>
          </div>
        ) : (
          <div className="relative flex h-[calc(100vh-250px)] w-full overflow-hidden bg-[#f8fcf9] animate-fade-in rounded-2xl border border-gray-100 shadow-sm">
            
            {/* ─── MAIN TABLE SECTION ─── */}
            <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ease-in-out ${selectedReq ? 'md:mr-[400px]' : ''}`}>
              <div className="flex-1 overflow-auto bg-white/50">
                {/* Mobile Cards View */}
                <div className="md:hidden flex flex-col divide-y divide-gray-100">
                  {requests.map((req) => (
                    <div 
                      key={req.id} 
                      className={`p-4 flex flex-col gap-3 cursor-pointer transition-colors hover:bg-gray-50 ${selectedReq?.id === req.id ? 'bg-primary/5' : ''}`}
                      onClick={() => setSelectedReq(req)}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-gray-900">{req.serviceType}</p>
                          <p className="text-xs text-muted-foreground font-mono mt-0.5">#{req.id.slice(-6).toUpperCase()}</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-gray-300 shrink-0 self-center" />
                      </div>
                      
                      <div className="flex items-center justify-between mt-1">
                        <div className="text-xs font-semibold text-gray-700 flex items-center gap-1.5 bg-gray-50 px-2 py-1 rounded-md border border-gray-100">
                          <Calendar className="h-3.5 w-3.5 text-gray-400" />
                          {new Date(req.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </div>
                        <Badge variant="outline" className={`capitalize ${req.status === 'completed' ? 'text-emerald-600 border-emerald-200 bg-emerald-50' : req.status === 'rejected' ? 'text-red-600 border-red-200 bg-red-50' : 'text-blue-600 border-blue-200 bg-blue-50'}`}>
                          {req.status?.replace(/_/g, ' ') || 'Pending'}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table View */}
                <div className="hidden md:block w-full">
                  <Table>
                  <TableHeader className="bg-gray-50/80 sticky top-0 z-10 backdrop-blur-sm border-b border-gray-100">
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3 px-6">Service Request</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Submitted On</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-gray-500 py-3">Status</TableHead>
                      <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-gray-500 py-3 px-6"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {requests.map((req) => (
                      <TableRow 
                        key={req.id} 
                        className={`cursor-pointer transition-colors border-b border-gray-50 hover:bg-gray-50/80 ${selectedReq?.id === req.id ? 'bg-primary/5 hover:bg-primary/5' : ''}`}
                        onClick={() => setSelectedReq(req)}
                      >
                        <TableCell className="px-6 py-4">
                          <div className="font-bold text-sm text-gray-900">{req.serviceType}</div>
                          <div className="text-xs text-muted-foreground font-mono mt-0.5">#{req.id.slice(-6).toUpperCase()}</div>
                        </TableCell>
                        <TableCell className="py-4">
                          <div className="text-sm font-semibold text-gray-900 flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-gray-400" />
                            {new Date(req.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                          <Badge variant="outline" className={`capitalize ${req.status === 'completed' ? 'text-emerald-600 border-emerald-200 bg-emerald-50' : req.status === 'rejected' ? 'text-red-600 border-red-200 bg-red-50' : 'text-blue-600 border-blue-200 bg-blue-50'}`}>
                            {req.status?.replace(/_/g, ' ') || 'Pending'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right py-4 px-6">
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-gray-400 hover:text-gray-900 hover:bg-gray-100">
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                </div>
              </div>
            </div>

            {/* ─── SLIDE-OVER DETAIL PANEL ─── */}
            <div 
              className={`absolute inset-y-0 right-0 w-full sm:w-[400px] bg-white border-l border-gray-100 shadow-2xl transform transition-transform duration-300 ease-in-out z-20 flex flex-col ${selectedReq ? 'translate-x-0' : 'translate-x-full'}`}
            >
              {selectedReq && (
                <>
                  <div className="flex-none flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50/50">
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:bg-gray-200" onClick={() => setSelectedReq(null)}>
                        X
                      </Button>
                      <h3 className="font-bold text-gray-900 text-sm">Request Details</h3>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-0">
                    <div className="p-6 space-y-6">
                      
                      <div>
                        <h4 className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">Service</h4>
                        <div className="bg-white p-3 border border-gray-100 rounded-xl shadow-sm">
                          <p className="font-bold text-sm text-gray-900">{selectedReq.serviceType}</p>
                          <p className="text-xs text-gray-500 mt-1 font-mono">ID: #{selectedReq.id.slice(-6).toUpperCase()}</p>
                        </div>
                      </div>

                      {selectedReq.assignedTo && (
                        <div>
                          <h4 className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">Assigned Official</h4>
                          <div className="bg-secondary/20 p-3 border border-gray-100 rounded-xl">
                            <p className="font-bold text-sm text-gray-900 flex items-center gap-1.5">{selectedReq.assignedTo.firstName} {selectedReq.assignedTo.lastName}</p>
                          </div>
                        </div>
                      )}

                      <div className="pt-2">
                        <StatusTimeline status={selectedReq.status || 'pending'} />
                      </div>

                      {selectedReq.notes && (
                        <div>
                          <h4 className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">Notes</h4>
                          <div className="bg-white p-3 border border-gray-100 rounded-xl shadow-sm">
                            <p className="text-sm text-gray-700 whitespace-pre-wrap">{selectedReq.notes}</p>
                          </div>
                        </div>
                      )}

                      {selectedReq.metadata && (() => {
                        try {
                          const meta = JSON.parse(selectedReq.metadata);
                          if (meta.documentUrl) {
                            return (
                              <div>
                                <h4 className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">Attached Document</h4>
                                <a href={meta.documentUrl} target="_blank" rel="noopener noreferrer" className="block">
                                  <div className="flex items-center gap-3 p-3 bg-primary/5 rounded-xl border border-primary/20 hover:border-primary/50 transition-colors">
                                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                      <FileText className="w-5 h-5" />
                                    </div>
                                    <div>
                                      <p className="text-sm font-bold text-primary">View File</p>
                                      <p className="text-[10px] text-primary/70">Click to open</p>
                                    </div>
                                  </div>
                                </a>
                              </div>
                            );
                          }
                        } catch(e) {}
                        return null;
                      })()}

                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
