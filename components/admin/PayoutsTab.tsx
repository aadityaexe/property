"use client"

import { useEffect, useState } from "react"
import { apiFetch } from "@/lib/admin-helpers"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { format } from "date-fns"

export function PayoutsTab() {
  const [payouts, setPayouts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [selectedPayout, setSelectedPayout] = useState<any>(null)
  const [remarks, setRemarks] = useState("")

  const loadPayouts = async () => {
    setLoading(true)
    try {
      const res = await apiFetch("/api/v1/admin/payouts")
      if (res.ok) {
        const json = await res.json()
        setPayouts(json.data)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPayouts()
  }, [])

  const handleUpdate = async (status: string) => {
    if (!selectedPayout) return
    try {
      const res = await apiFetch("/api/v1/admin/payouts", {
        method: "PUT",
        body: JSON.stringify({ id: selectedPayout.id, status, remarks })
      })
      if (res.ok) {
        toast.success(`Payout ${status} successfully`)
        setSelectedPayout(null)
        loadPayouts()
      } else {
        toast.error("Failed to update payout")
      }
    } catch (e) {
      toast.error("Network error")
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">Loading payouts...</div>
        ) : payouts.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">No payout requests found.</div>
        ) : (
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead>Surveyor</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Requested Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payouts.map(p => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="font-semibold">{p.surveyor.firstName} {p.surveyor.lastName}</div>
                    <div className="text-xs text-muted-foreground">{p.surveyor.email}</div>
                  </TableCell>
                  <TableCell className="font-medium text-emerald-600">
                    ₹{p.amount.toLocaleString('en-IN')}
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {format(new Date(p.createdAt), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`capitalize ${p.status === 'approved' ? 'bg-emerald-50 text-emerald-700' : p.status === 'rejected' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>
                      {p.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm" onClick={() => { setSelectedPayout(p); setRemarks(p.remarks || ""); }}>
                      Review
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={!!selectedPayout} onOpenChange={(o) => !o && setSelectedPayout(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Payout Request</DialogTitle>
          </DialogHeader>
          
          {selectedPayout && (
            <div className="space-y-4 py-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="text-sm text-gray-500 mb-1">Decrypted Bank Details</div>
                <div className="font-mono text-sm whitespace-pre-wrap">
                  {selectedPayout.bankDetails || "No bank details provided or failed to decrypt."}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">Admin Remarks (Optional)</label>
                <Textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Note for the surveyor..." />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedPayout(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => handleUpdate("rejected")}>Reject</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => handleUpdate("approved")}>Approve & Paid</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
