"use client"

import { useEffect, useState } from "react"
import { apiFetch } from "@/lib/admin-helpers"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"

export function TransactionsTab() {
  const [transactions, setTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await apiFetch("/api/v1/transactions")
        if (res.ok) {
          const json = await res.json()
          setTransactions(json.data)
        }
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">Loading transactions...</div>
        ) : transactions.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">No transactions found.</div>
        ) : (
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map(t => (
                <TableRow key={t.id}>
                  <TableCell>
                    <div className="font-semibold">{t.user?.firstName} {t.user?.lastName}</div>
                    <div className="text-xs text-muted-foreground">{t.user?.email}</div>
                  </TableCell>
                  <TableCell className="capitalize">{t.type}</TableCell>
                  <TableCell className={`font-medium ${t.type === 'refund' || t.type === 'payout' ? 'text-red-600' : 'text-emerald-600'}`}>
                    ₹{t.amount.toLocaleString('en-IN')}
                  </TableCell>
                  <TableCell className="font-mono text-xs">{t.referenceId || "—"}</TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {format(new Date(t.createdAt), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`capitalize ${t.status === 'completed' ? 'bg-emerald-50 text-emerald-700' : t.status === 'failed' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>
                      {t.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  )
}
