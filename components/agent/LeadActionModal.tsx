import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { toast } from 'sonner';
import { LEAD_STATUSES } from '@/lib/constants/lead-statuses';
import {
  TrendingUp, CalendarClock, X, Zap, Phone, Mail,
  Users, Video, CheckCircle2, ChevronRight, Clock, FileText, Loader2
} from 'lucide-react';

interface LeadActionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inquiryId?: string;
  currentStatus?: string;
  currentPriority?: string;
  onSuccess: () => void;
}

const PRIORITY_CONFIG = [
  { value: 'low',    label: 'Low',    tooltip: 'Low priority — not urgent',          color: 'text-slate-600',  bg: 'bg-slate-100 border-slate-200',  dot: 'bg-slate-400' },
  { value: 'normal', label: 'Normal', tooltip: 'Normal priority — standard follow-up', color: 'text-amber-700',  bg: 'bg-amber-50  border-amber-200',  dot: 'bg-amber-400' },
  { value: 'high',   label: 'High',   tooltip: 'High priority — needs urgent attention', color: 'text-rose-700', bg: 'bg-rose-50   border-rose-200',   dot: 'bg-rose-500'  },
];

const FOLLOWUP_TYPES = [
  { value: 'call',    label: 'Phone Call',        tooltip: 'Schedule a phone call with the lead', icon: Phone },
  { value: 'email',   label: 'Email',             tooltip: 'Send a follow-up email to the lead',  icon: Mail },
  { value: 'meeting', label: 'In-Person Meeting', tooltip: 'Schedule an in-person site visit',     icon: Users },
  { value: 'virtual', label: 'Virtual Meeting',   tooltip: 'Schedule a video call or virtual meeting', icon: Video },
];

// Cookie-only auth fetch
async function apiFetch(url: string, options: RequestInit = {}) {
  return fetch(url, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> | undefined),
    },
  });
}

type ActiveTab = 'status' | 'schedule';

// ── Thin wrapper: tooltip around any button ──────────────────────────────────
function Tip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent sideOffset={6}>{label}</TooltipContent>
    </Tooltip>
  );
}

export function LeadActionModal({
  open,
  onOpenChange,
  inquiryId,
  currentStatus = 'new',
  currentPriority = 'normal',
  onSuccess,
}: LeadActionModalProps) {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('status');

  // Normalise incoming props to safe defaults
  const safeStatus   = LEAD_STATUSES.some(s => s.value === currentStatus)   ? currentStatus   : 'new';
  const safePriority = PRIORITY_CONFIG.some(p => p.value === currentPriority) ? currentPriority : 'normal';

  // Status tab state
  const [status,   setStatus]   = useState(safeStatus);
  const [priority, setPriority] = useState(safePriority);
  const [notes,    setNotes]    = useState('');

  // Follow-up tab state
  const [followUpDate,  setFollowUpDate]  = useState('');
  const [followUpTime,  setFollowUpTime]  = useState('');
  const [followUpType,  setFollowUpType]  = useState('call');
  const [followUpNotes, setFollowUpNotes] = useState('');

  // Sync every time the modal opens so it reflects the current lead's values
  useEffect(() => {
    if (open) {
      setStatus(LEAD_STATUSES.some(s => s.value === currentStatus) ? currentStatus : 'new');
      setPriority(PRIORITY_CONFIG.some(p => p.value === currentPriority) ? currentPriority : 'normal');
      setNotes('');
      setActiveTab('status');
      setFollowUpDate('');
      setFollowUpTime('');
      setFollowUpType('call');
      setFollowUpNotes('');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleUpdateStatus = async () => {
    if (!inquiryId) return;
    setLoading(true);
    try {
      const res = await apiFetch(`/api/v1/agent/leads/${inquiryId}`, {
        method: 'PUT',
        body: JSON.stringify({ leadStatus: status, priority, notes }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Lead updated successfully');
        onSuccess();
        onOpenChange(false);
      } else {
        toast.error(data.message || 'Failed to update lead');
      }
    } catch (error: unknown) {
      toast.error((error as Error).message);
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
      const scheduledAt = new Date(`${followUpDate}T${followUpTime}`).toISOString();
      const res = await apiFetch('/api/v1/follow-ups', {
        method: 'POST',
        body: JSON.stringify({ inquiryId, type: followUpType, scheduledAt, notes: followUpNotes }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Follow-up scheduled successfully');
        onSuccess();
        onOpenChange(false);
        setFollowUpDate('');
        setFollowUpTime('');
        setFollowUpNotes('');
      } else {
        toast.error(data.message || 'Failed to schedule follow-up');
      }
    } catch (error: unknown) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="p-0 gap-0 w-[95vw] sm:max-w-[460px] max-h-[90vh] overflow-hidden rounded-2xl border-border shadow-2xl"
        showCloseButton={false}
      >
        {/* Screen-reader accessible title */}
        <DialogTitle className="sr-only">Lead Actions — Update Status or Schedule Follow-up</DialogTitle>

        {/* ── Branded Header ── */}
        <div className="relative bg-primary px-6 pt-6 pb-5 overflow-hidden">
          <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/5" />
          <div className="absolute -bottom-6 -left-6 w-24 h-24 rounded-full bg-white/5" />

          <div className="relative flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-white/15 backdrop-blur-sm">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white leading-tight tracking-tight">Lead Actions</h2>
                <p className="text-xs text-white/70 mt-0.5">Update status or schedule a follow-up</p>
              </div>
            </div>

            {/* Close button — with Tooltip + spin animation */}
            <Tip label="Close">
              <button
                onClick={() => onOpenChange(false)}
                className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/15 transition-all duration-150 shrink-0 group"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4 group-hover:rotate-90 transition-transform duration-200" />
              </button>
            </Tip>
          </div>

          {/* ── Tab Switcher ── */}
          <div className="relative mt-5 grid grid-cols-2 gap-1 bg-white/10 rounded-xl p-1">
            {([
              { key: 'status',   label: 'Update Status',     icon: TrendingUp,    tip: 'Change lead status and priority' },
              { key: 'schedule', label: 'Schedule Follow-up', icon: CalendarClock, tip: 'Book a call, email, or meeting' },
            ] as { key: ActiveTab; label: string; icon: typeof TrendingUp; tip: string }[]).map(({ key, label, icon: Icon, tip }) => (
              <Tip key={key} label={tip}>
                <button
                  onClick={() => setActiveTab(key)}
                  className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-semibold transition-all duration-200 ${
                    activeTab === key
                      ? 'bg-white text-primary shadow-sm'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  {label}
                </button>
              </Tip>
            ))}
          </div>
        </div>

        {/* ── Tab Content ── */}
        <div className="overflow-y-auto px-6 py-5 space-y-5 bg-background">

          {/* ══════════ STATUS TAB ══════════ */}
          {activeTab === 'status' && (
            <>
              {/* Lead Status select */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Lead Status
                </Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="h-10 border-input bg-background font-medium">
                    <SelectValue placeholder="Select a lead status…" />
                  </SelectTrigger>
                  <SelectContent>
                    {LEAD_STATUSES.map(s => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Priority — colour-coded pill buttons with tooltips */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Priority Level
                </Label>
                <div className="grid grid-cols-3 gap-2">
                  {PRIORITY_CONFIG.map(p => (
                    <Tip key={p.value} label={p.tooltip}>
                      <button
                        type="button"
                        onClick={() => setPriority(p.value)}
                        className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-semibold transition-all duration-150 hover:scale-[1.03] active:scale-[0.97] ${
                          priority === p.value
                            ? `${p.bg} ${p.color} border-current ring-2 ring-offset-1 ring-current/30 shadow-sm`
                            : 'bg-background border-border text-muted-foreground hover:border-border/80 hover:bg-muted/50'
                        }`}
                      >
                        <span className={`w-2 h-2 rounded-full shrink-0 ${priority === p.value ? p.dot : 'bg-muted-foreground/40'}`} />
                        {p.label}
                      </button>
                    </Tip>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <FileText className="w-3 h-3" /> Update Notes
                  <span className="normal-case font-normal text-muted-foreground/70">(optional)</span>
                </Label>
                <Textarea
                  placeholder="Any updates on this lead?"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="resize-none text-sm"
                />
              </div>

              {/* Submit */}
              <Tip label="Save status, priority and notes for this lead">
                <Button
                  className="w-full h-11 font-semibold gap-2 text-sm shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-150 active:scale-[0.99]"
                  onClick={handleUpdateStatus}
                  disabled={loading}
                >
                  {loading ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
                  ) : (
                    <><CheckCircle2 className="w-4 h-4" /> Update Lead <ChevronRight className="w-4 h-4 ml-auto" /></>
                  )}
                </Button>
              </Tip>
            </>
          )}

          {/* ══════════ SCHEDULE TAB ══════════ */}
          {activeTab === 'schedule' && (
            <>
              {/* Follow-up type — icon grid with tooltips */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Follow-up Type
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  {FOLLOWUP_TYPES.map(({ value, label, tooltip, icon: Icon }) => (
                    <Tip key={value} label={tooltip}>
                      <button
                        type="button"
                        onClick={() => setFollowUpType(value)}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border text-sm font-semibold transition-all duration-150 text-left hover:scale-[1.02] active:scale-[0.98] ${
                          followUpType === value
                            ? 'border-primary/50 bg-primary/5 text-primary ring-2 ring-offset-1 ring-primary/20 shadow-sm'
                            : 'border-border bg-background text-muted-foreground hover:border-border/80 hover:bg-muted/50 hover:text-foreground'
                        }`}
                      >
                        <div className={`p-1.5 rounded-lg shrink-0 ${followUpType === value ? 'bg-primary/15' : 'bg-muted'}`}>
                          <Icon className={`w-3.5 h-3.5 ${followUpType === value ? 'text-primary' : 'text-muted-foreground'}`} />
                        </div>
                        {label}
                      </button>
                    </Tip>
                  ))}
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <CalendarClock className="w-3 h-3" /> Date
                  </Label>
                  <Input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="h-10 text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Time
                  </Label>
                  <Input
                    type="time"
                    value={followUpTime}
                    onChange={(e) => setFollowUpTime(e.target.value)}
                    className="h-10 text-sm"
                  />
                </div>
              </div>

              {/* Agenda Notes */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <FileText className="w-3 h-3" /> Agenda / Notes
                  <span className="normal-case font-normal text-muted-foreground/70">(optional)</span>
                </Label>
                <Textarea
                  placeholder="What is the follow-up about?"
                  value={followUpNotes}
                  onChange={(e) => setFollowUpNotes(e.target.value)}
                  rows={3}
                  className="resize-none text-sm"
                />
              </div>

              {/* Preview card — shown only when date + time are filled */}
              {followUpDate && followUpTime && (
                <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/15 shrink-0">
                    <CalendarClock className="w-4 h-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-primary">Scheduled for</p>
                    <p className="text-sm font-bold text-foreground truncate">
                      {new Date(`${followUpDate}T${followUpTime}`).toLocaleString('en-IN', {
                        weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize mt-0.5">
                      {FOLLOWUP_TYPES.find(t => t.value === followUpType)?.label}
                    </p>
                  </div>
                </div>
              )}

              {/* Submit */}
              <Tip label="Confirm and book this follow-up for the lead">
                <Button
                  className="w-full h-11 font-semibold gap-2 text-sm shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-150 active:scale-[0.99]"
                  onClick={handleScheduleFollowUp}
                  disabled={loading}
                >
                  {loading ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Scheduling…</>
                  ) : (
                    <><CalendarClock className="w-4 h-4" /> Schedule Follow-up <ChevronRight className="w-4 h-4 ml-auto" /></>
                  )}
                </Button>
              </Tip>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
