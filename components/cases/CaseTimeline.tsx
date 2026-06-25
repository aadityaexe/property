import { CheckCircle, Clock } from "lucide-react";

export interface TimelineEvent {
  id: string;
  action: string;
  role: string;
  user: string;
  date: string;
  remarks?: string;
  status: 'completed' | 'pending';
}

export function CaseTimeline({ events }: { events: TimelineEvent[] }) {
  return (
    <div className="space-y-4">
      {events.map((event, index) => (
        <div key={event.id} className="relative pl-6">
          {/* Vertical Line */}
          {index < events.length - 1 && (
            <div className="absolute left-[11px] top-6 h-full w-px bg-border"></div>
          )}
          
          <div className="flex gap-4">
            <div className="absolute left-0 top-1 rounded-full bg-background p-1">
              {event.status === 'completed' ? (
                <CheckCircle className="h-4 w-4 text-primary" />
              ) : (
                <Clock className="h-4 w-4 text-muted-foreground" />
              )}
            </div>
            
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium leading-none">{event.action}</p>
                <span className="text-xs text-muted-foreground">{event.date}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{event.role}</span> • {event.user}
              </p>
              {event.remarks && (
                <p className="text-sm italic text-muted-foreground bg-muted/50 p-2 rounded-md mt-2">
                  "{event.remarks}"
                </p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
