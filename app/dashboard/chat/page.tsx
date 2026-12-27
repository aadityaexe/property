"use client"

import { useEffect, useState, useRef } from "react"
import { useAuth } from "@/lib/auth-context"
import { DashboardShell } from "@/components/dashboard-shell"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { MessageCircle, Users, Bell, Search, Send, ArrowLeft } from "lucide-react"

function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token")
}

function getUser() {
  if (typeof window === "undefined") return null
  const userStr = localStorage.getItem("user")
  return userStr ? JSON.parse(userStr) : null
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

export default function ChatDashboard() {
  const [conversations, setConversations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  const [activeConvId, setActiveConvId] = useState<string | null>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [msgsLoading, setMsgsLoading] = useState(false)
  const [newMessage, setNewMessage] = useState("")
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { user: currentUser } = useAuth()

  useEffect(() => {
    loadConversations()
  }, [])

  async function loadConversations() {
    const res = await apiFetch("/api/v1/chat/conversations")
    if (res.success) setConversations(res.data)
    setLoading(false)
  }

  useEffect(() => {
    if (activeConvId) {
      loadMessages(activeConvId)
      // Optional: Set up polling here if needed
      const interval = setInterval(() => loadMessages(activeConvId, false), 5000)
      return () => clearInterval(interval)
    }
  }, [activeConvId])

  async function loadMessages(convId: string, showLoader = true) {
    if (showLoader) setMsgsLoading(true)
    const res = await apiFetch(`/api/v1/chat/conversations/${convId}/messages`)
    if (res.success) {
      setMessages(res.data)
      if (showLoader) scrollToBottom()
    }
    if (showLoader) setMsgsLoading(false)
  }

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, 100)
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault()
    if (!newMessage.trim() || !activeConvId) return
    
    setSending(true)
    const res = await apiFetch(`/api/v1/chat/conversations/${activeConvId}/messages`, {
      method: "POST",
      body: JSON.stringify({ content: newMessage }),
    })
    
    if (res.success) {
      setNewMessage("")
      setMessages([...messages, res.data])
      scrollToBottom()
      loadConversations() // update the latest message preview
    }
    setSending(false)
  }

  const filtered = conversations.filter((c) =>
    c.title?.toLowerCase().includes(search.toLowerCase()) ?? true
  )

  const unread = conversations.reduce((sum, c) => {
    try {
      const msgs = c.messages ?? []
      return sum + msgs.filter((m: any) => !m.readBy?.includes(currentUser?.id)).length
    } catch { return sum }
  }, 0)

  const stats = [
    { label: "Conversations", value: conversations.length, icon: MessageCircle, color: "text-blue-600" },
    { label: "Unread", value: unread, icon: Bell, color: "text-orange-600" },
    { label: "Participants", value: conversations.reduce((s, c) => {
      try { return s + JSON.parse(c.participants ?? "[]").length } catch { return s }
    }, 0), icon: Users, color: "text-green-600" },
  ]

  const activeConv = conversations.find(c => c.id === activeConvId)

  return (
    <DashboardShell title="Conversations" description="Manage your messages and conversations">
      {!activeConvId && (
        <div className="mb-6 grid gap-4 md:grid-cols-3">
          {stats.map((s) => {
            const Icon = s.icon
            return (
              <Card key={s.label}>
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="rounded-lg bg-muted p-3"><Icon className={`h-5 w-5 ${s.color}`} /></div>
                  <div>
                    {loading ? <Skeleton className="h-6 w-10" /> : <p className="text-2xl font-bold">{s.value}</p>}
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <div className="flex h-[600px] gap-4 rounded-xl border border-border bg-card overflow-hidden">
        {/* Left Pane - Conversations List */}
        <div className={`flex-col w-full md:w-1/3 border-r border-border bg-muted/10 ${activeConvId ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 border-b border-border">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search conversations..." className="pl-9 h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {loading ? (
              <div className="space-y-2 p-2">{[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}</div>
            ) : filtered.length === 0 ? (
              <div className="py-12 text-center text-sm text-muted-foreground">No conversations found.</div>
            ) : (
              filtered.map((conv) => {
                const lastMsg = conv.messages?.[0]
                const isSelected = conv.id === activeConvId
                return (
                  <button
                    key={conv.id}
                    onClick={() => setActiveConvId(conv.id)}
                    className={`w-full text-left flex items-center gap-3 p-3 rounded-lg transition-colors ${isSelected ? 'bg-primary/10' : 'hover:bg-muted'}`}
                  >
                    <Avatar className="h-10 w-10 shrink-0">
                      <AvatarFallback className={isSelected ? 'bg-primary text-primary-foreground' : ''}>
                        {(conv.title ?? "D").slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className={`text-sm font-semibold truncate ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                          {conv.title ?? "Direct Message"}
                        </p>
                        {lastMsg && <p className="text-[10px] text-muted-foreground shrink-0">{new Date(lastMsg.createdAt).toLocaleDateString()}</p>}
                      </div>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {lastMsg ? lastMsg.content : "No messages yet"}
                      </p>
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </div>

        {/* Right Pane - Chat Window */}
        <div className={`flex-1 flex-col ${activeConvId ? 'flex' : 'hidden md:flex'}`}>
          {activeConvId ? (
            <>
              {/* Chat Header */}
              <div className="flex items-center gap-3 p-4 border-b border-border bg-muted/5">
                <Button variant="ghost" size="icon" className="md:hidden shrink-0" onClick={() => setActiveConvId(null)}>
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <Avatar className="h-10 w-10 shrink-0">
                  <AvatarFallback>{(activeConv?.title ?? "D").slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{activeConv?.title ?? "Direct Message"}</p>
                  <p className="text-xs text-muted-foreground capitalize">{activeConv?.type ?? "direct"} Chat</p>
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {msgsLoading ? (
                  <div className="flex justify-center p-4"><Skeleton className="h-6 w-6 rounded-full animate-spin" /></div>
                ) : messages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                    No messages yet. Send a message to start the conversation!
                  </div>
                ) : (
                  messages.map((msg, i) => {
                    const isMe = msg.senderId === currentUser?.id
                    return (
                      <div key={msg.id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[75%] rounded-2xl px-4 py-2 ${
                          isMe ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-muted text-foreground rounded-tl-sm'
                        }`}>
                          <p className="text-sm">{msg.content}</p>
                          <p className={`text-[10px] mt-1 ${isMe ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    )
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-4 border-t border-border bg-muted/5">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <Input 
                    placeholder="Type your message..." 
                    value={newMessage} 
                    onChange={(e) => setNewMessage(e.target.value)}
                    className="flex-1"
                  />
                  <Button type="submit" disabled={sending || !newMessage.trim()}>
                    <Send className="h-4 w-4 mr-2" />
                    Send
                  </Button>
                </form>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-4">
              <MessageCircle className="h-16 w-16 opacity-20" />
              <p>Select a conversation to start chatting</p>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  )
}
