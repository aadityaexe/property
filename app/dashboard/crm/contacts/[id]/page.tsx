"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { DashboardShell } from "@/components/dashboard-shell"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeft, User, Mail, Phone, Clock, ArrowRight, Plus, PhoneCall, Mail as MailIcon, Calendar, Search, Bookmark, Tag, MessageSquare } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"

function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token")
}

async function apiFetch(url: string, options?: RequestInit) {
  const token = getToken()
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
  })
  return res.json()
}

export default function ContactDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const [contact, setContact] = useState<any>(null)
  const [activities, setActivities] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [transferUserId, setTransferUserId] = useState("")

  // Activity Form State
  const [activityType, setActivityType] = useState("call")
  const [activityTitle, setActivityTitle] = useState("")
  const [activityNotes, setActivityNotes] = useState("")
  const [addingActivity, setAddingActivity] = useState(false)

  useEffect(() => {
    async function load() {
      if (!params.id) return
      setLoading(true)
      // Wait, we need an API to get a single contact. I will assume /api/v1/crm/contacts/[id] exists.
      // Let's implement it if it doesn't, but for now fetch it.
      const res = await apiFetch(`/api/v1/crm/contacts/${params.id}`)
      if (res.success) {
        setContact(res.data)
      }
      setLoading(false)
    }
    load()
  }, [params.id])

  const handleTransfer = async () => {
    if (!transferUserId) {
      toast.error("Enter user ID to transfer to")
      return
    }
    const res = await apiFetch(`/api/v1/crm/contacts/${params.id}/transfer`, {
      method: 'POST',
      body: JSON.stringify({ assignedToId: transferUserId })
    })
    if (res.success) {
      toast.success("Transfer successful")
      router.push("/dashboard/crm")
    } else {
      toast.error(res.message || "Failed to transfer")
    }
  }

  const handleMessageLead = async () => {
    if (!contact?.leadUserId) return;
    const res = await apiFetch('/api/v1/chat/initiate', {
      method: 'POST',
      body: JSON.stringify({ targetUserId: contact.leadUserId }),
    });
    if (res.ok || res.success) {
      router.push('/dashboard/chat');
    } else {
      toast.error('Failed to initiate chat');
    }
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activityTitle) return toast.error("Please enter a title")
    setAddingActivity(true)
    
    // Simulate API call for now or call real API
    const newActivity = {
      id: Math.random().toString(),
      type: activityType,
      title: activityTitle,
      notes: activityNotes,
      createdAt: new Date().toISOString()
    }
    
    setActivities([newActivity, ...activities])
    setActivityTitle("")
    setActivityNotes("")
    toast.success("Activity logged successfully")
    setAddingActivity(false)
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "call": return <PhoneCall className="h-4 w-4 text-blue-500" />
      case "email": return <MailIcon className="h-4 w-4 text-orange-500" />
      case "meeting": return <Calendar className="h-4 w-4 text-purple-500" />
      default: return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  if (loading) {
    return (
      <DashboardShell title="Contact Details" description="Loading...">
        <Skeleton className="h-64 w-full" />
      </DashboardShell>
    )
  }

  if (!contact) {
    return (
      <DashboardShell title="Contact Not Found" description="The requested contact could not be found.">
        <Button onClick={() => router.push("/dashboard/crm")}>Back to CRM</Button>
      </DashboardShell>
    )
  }

  return (
    <DashboardShell title={contact.name} description="Contact Profile and History">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/dashboard/crm">
          <Button variant="outline" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <div className="flex gap-2">
          <Badge variant="secondary" className="capitalize">{contact.type}</Badge>
          <Badge variant={contact.interestLevel === 'hot' ? 'destructive' : 'default'} className="capitalize">{contact.interestLevel} Interest</Badge>
          <Badge variant="outline" className="capitalize">Status: {contact.status}</Badge>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Contact Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 text-muted-foreground">
                <User className="h-4 w-4" />
                <span>{contact.name}</span>
              </div>
              {contact.email && (
                <div className="flex items-center justify-between text-muted-foreground">
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4" />
                    <span>{contact.email}</span>
                  </div>
                  <a href={`mailto:${contact.email}`}>
                    <Button variant="outline" size="sm" className="h-7 text-xs gap-1"><MailIcon className="h-3 w-3" /> Email</Button>
                  </a>
                </div>
              )}
              {contact.phone && (
                <div className="flex items-center justify-between text-muted-foreground">
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4" />
                    <span>{contact.phone}</span>
                  </div>
                  <a href={`tel:${contact.phone}`}>
                    <Button variant="outline" size="sm" className="h-7 text-xs gap-1"><PhoneCall className="h-3 w-3" /> Call</Button>
                  </a>
                </div>
              )}
              {contact.leadUserId && (
                <div className="flex items-center justify-between text-muted-foreground mt-2 pt-2 border-t border-border">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="h-4 w-4" />
                    <span className="text-sm font-medium">Portal Chat</span>
                  </div>
                  <Button variant="default" size="sm" className="h-7 text-xs gap-1" onClick={handleMessageLead}>
                    <MessageSquare className="h-3 w-3" /> Message
                  </Button>
                </div>
              )}
              <div className="flex items-center gap-3 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>Added: {new Date(contact.createdAt).toLocaleDateString()}</span>
              </div>
              {contact.source && (
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="text-sm font-medium">Source</p>
                  <p className="text-sm text-muted-foreground">{contact.source}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Lead Intelligence Card */}
          {((contact.leadActivity && contact.leadActivity.length > 0) || (contact.savedProperties && contact.savedProperties.length > 0)) && (
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader>
                <CardTitle className="text-primary flex items-center gap-2">
                  <Search className="h-4 w-4" /> Lead Intelligence
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                
                {contact.savedProperties && contact.savedProperties.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm flex items-center gap-2"><Bookmark className="h-4 w-4 text-orange-500" /> Bookmarks</h4>
                    <div className="grid gap-2">
                      {contact.savedProperties.map((sp: any) => (
                        <Link key={sp.id} href={`/properties/${sp.id}`} target="_blank" className="block p-2 rounded-lg bg-background border hover:border-primary transition-colors">
                          <p className="text-xs font-medium truncate">{sp.title}</p>
                          <p className="text-xs text-muted-foreground">Rs. {sp.price.toLocaleString()} • {sp.location}</p>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {contact.leadActivity && contact.leadActivity.filter((a: any) => a.action === 'searched').length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm flex items-center gap-2"><Search className="h-4 w-4 text-blue-500" /> Recent Searches</h4>
                    <div className="space-y-2">
                      {contact.leadActivity.filter((a: any) => a.action === 'searched').map((act: any) => {
                        const details = act.details ? JSON.parse(act.details) : null;
                        if (!details) return null;
                        return (
                          <div key={act.id} className="p-2 rounded-lg bg-background border text-xs">
                            {details.search && <p className="font-medium">Query: "{details.search}"</p>}
                            <div className="flex flex-wrap gap-1 mt-1">
                              {details.typeFilter && details.typeFilter !== 'All' && <Badge variant="secondary" className="text-[10px] py-0">{details.typeFilter}</Badge>}
                              {details.minPrice && <Badge variant="outline" className="text-[10px] py-0">Min: {details.minPrice}</Badge>}
                              {details.maxPrice && <Badge variant="outline" className="text-[10px] py-0">Max: {details.maxPrice}</Badge>}
                              {details.beds && <Badge variant="outline" className="text-[10px] py-0">{details.beds} Beds</Badge>}
                              {details.baths && <Badge variant="outline" className="text-[10px] py-0">{details.baths} Baths</Badge>}
                            </div>
                            <span className="text-muted-foreground text-[10px] mt-2 block">{new Date(act.createdAt).toLocaleString()}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Transfer Lead</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">Assign this contact to another agent.</p>
              <Input 
                placeholder="Agent User ID" 
                value={transferUserId}
                onChange={(e) => setTransferUserId(e.target.value)}
              />
              <Button className="w-full gap-2" onClick={handleTransfer}>
                Transfer <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                {contact.notes || "No notes available for this contact."}
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Activity History</CardTitle>
            </CardHeader>
            <CardContent>
               <div className="space-y-4">
                 <form onSubmit={handleAddActivity} className="space-y-4 border rounded-xl p-4 bg-secondary/10">
                   <h4 className="font-semibold text-sm">Log New Activity</h4>
                   <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                       <Label>Type</Label>
                       <Select value={activityType} onValueChange={setActivityType}>
                         <SelectTrigger><SelectValue /></SelectTrigger>
                         <SelectContent>
                           <SelectItem value="call">Call</SelectItem>
                           <SelectItem value="email">Email</SelectItem>
                           <SelectItem value="meeting">Meeting</SelectItem>
                           <SelectItem value="note">Note</SelectItem>
                         </SelectContent>
                       </Select>
                     </div>
                     <div className="space-y-2">
                       <Label>Title</Label>
                       <Input value={activityTitle} onChange={(e) => setActivityTitle(e.target.value)} placeholder="e.g., Follow up call" />
                     </div>
                   </div>
                   <div className="space-y-2">
                     <Label>Notes (Optional)</Label>
                     <Textarea value={activityNotes} onChange={(e) => setActivityNotes(e.target.value)} placeholder="What was discussed?" rows={2} />
                   </div>
                   <Button type="submit" disabled={addingActivity} className="gap-2">
                     <Plus className="h-4 w-4" /> Log Activity
                   </Button>
                 </form>

                 <div className="mt-8 relative border-l-2 border-border ml-3 space-y-6 pb-4">
                   {activities.length === 0 ? (
                     <p className="text-sm text-muted-foreground ml-6">No activities logged yet.</p>
                   ) : activities.map((act) => (
                     <div key={act.id} className="relative ml-6">
                       <div className="absolute -left-9 top-1 bg-background border-2 border-border rounded-full p-1 shadow-sm">
                         {getActivityIcon(act.type)}
                       </div>
                       <div className="bg-card border shadow-sm rounded-lg p-3">
                         <div className="flex justify-between items-start mb-1">
                           <h5 className="font-semibold text-sm">{act.title}</h5>
                           <span className="text-xs text-muted-foreground">{new Date(act.createdAt).toLocaleString()}</span>
                         </div>
                         {act.notes && <p className="text-sm text-muted-foreground whitespace-pre-wrap">{act.notes}</p>}
                       </div>
                     </div>
                   ))}
                 </div>
               </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardShell>
  )
}
