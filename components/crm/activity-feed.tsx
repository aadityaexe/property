'use client';

import { Calendar, CheckCircle2, MessageSquare, PhoneCall, UserPlus, FileText } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

import { formatDistanceToNow } from 'date-fns';

interface ActivityFeedProps {
  activities?: any[];
}

const getActivityIconAndColor = (type: string) => {
  switch (type?.toLowerCase()) {
    case 'call': return { icon: PhoneCall, color: 'text-blue-500', bg: 'bg-blue-500/10' };
    case 'meeting': return { icon: Calendar, color: 'text-orange-500', bg: 'bg-orange-500/10' };
    case 'note': return { icon: FileText, color: 'text-slate-500', bg: 'bg-slate-500/10' };
    case 'deal': return { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10' };
    default: return { icon: MessageSquare, color: 'text-purple-500', bg: 'bg-purple-500/10' };
  }
};

export function ActivityFeed({ activities = [] }: ActivityFeedProps) {
  const [filter, setFilter] = useState('all');

  const filteredActivities = filter === 'all' ? activities : activities.filter(a => a.type?.toLowerCase() === filter);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 pb-4 overflow-x-auto hide-scrollbar shrink-0">
        <Badge 
          variant={filter === 'all' ? 'default' : 'outline'} 
          className="cursor-pointer whitespace-nowrap"
          onClick={() => setFilter('all')}
        >
          All
        </Badge>
        <Badge 
          variant={filter === 'call' ? 'default' : 'outline'} 
          className="cursor-pointer whitespace-nowrap"
          onClick={() => setFilter('call')}
        >
          Calls
        </Badge>
        <Badge 
          variant={filter === 'deal' ? 'default' : 'outline'} 
          className="cursor-pointer whitespace-nowrap"
          onClick={() => setFilter('deal')}
        >
          Deals
        </Badge>
        <Badge 
          variant={filter === 'meeting' ? 'default' : 'outline'} 
          className="cursor-pointer whitespace-nowrap"
          onClick={() => setFilter('meeting')}
        >
          Meetings
        </Badge>
      </div>

      <ScrollArea className="flex-1 pr-4 -mr-4">
        <div className="relative space-y-6 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
          {filteredActivities.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground text-sm">
              No activities found for this filter.
            </div>
          ) : (
            filteredActivities.map((activity) => {
              const { icon: Icon, color, bg } = getActivityIconAndColor(activity.type);
              const userName = activity.user ? `${activity.user.firstName || ''} ${activity.user.lastName || ''}`.trim() : 'System';
              const timeAgo = activity.createdAt ? formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true }) : 'Just now';
              
              return (
                <div key={activity.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  {/* Timeline dot */}
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-background ${bg} ${color} shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  
                  {/* Card */}
                  <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-border bg-card shadow-sm transition-all duration-200 hover:shadow-md hover:border-primary/20">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold tracking-wider uppercase text-muted-foreground">{timeAgo}</span>
                      <Avatar className="h-5 w-5">
                        <AvatarFallback className="text-[9px] bg-primary/10 text-primary">{userName.charAt(0)}</AvatarFallback>
                      </Avatar>
                    </div>
                    <h4 className="text-sm font-semibold text-foreground mb-1">{activity.title}</h4>
                    {activity.notes && (
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {activity.notes}
                      </p>
                    )}
                    {activity.contact && (
                      <p className="text-[10px] text-primary/80 mt-2 font-medium">
                        Contact: {activity.contact.name}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
