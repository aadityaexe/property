"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import { CASE_TYPE_LABELS, PRIORITY_COLORS } from "@/lib/constants/cases"

interface CreateCaseDialogProps {
  open: boolean
  onClose: () => void
  onCreated: () => void
}

export function CreateCaseDialog({ open, onClose, onCreated }: CreateCaseDialogProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [caseType, setCaseType] = useState("PROPERTY_VERIFICATION")
  const [priority, setPriority] = useState("LOW")
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!title.trim()) return toast.error("Title is required")
    setSubmitting(true)
    try {
      const token = localStorage.getItem("token")
      const res = await fetch("/api/v1/cases/create", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title, description, caseType, priority })
      })
      const json = await res.json()
      if (json.success) {
        toast.success("Case created successfully")
        setTitle(""); setDescription(""); setCaseType("PROPERTY_VERIFICATION"); setPriority("LOW")
        onCreated()
      } else {
        toast.error(json.error || "Failed to create case")
      }
    } catch (e) {
      toast.error("Failed to create case")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Case</DialogTitle>
          <DialogDescription>Fill in the details to create a new case in the system.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="case-title">Case Title</Label>
            <Input id="case-title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Property Verification — Plot #123" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="case-desc">Description</Label>
            <Textarea id="case-desc" value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the case details..." rows={3} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="case-type">Case Type</Label>
            <select id="case-type" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={caseType} onChange={e => setCaseType(e.target.value)}>
              {Object.entries(CASE_TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="case-priority">Priority</Label>
            <select id="case-priority" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={priority} onChange={e => setPriority(e.target.value)}>
              {Object.keys(PRIORITY_COLORS).map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={submitting || !title.trim()}>
            {submitting ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Creating...</> : "Create Case"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
