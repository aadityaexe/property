"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ThemeSpinner } from "@/components/ui/skeleton-loaders"
import {
  AlertTriangle, CheckCircle, ArrowRightLeft, ArrowLeft,
  Clock, User, Eye, XCircle
} from "lucide-react"
import { TransferModal } from "@/components/cases/TransferModal"
import { MetaItem } from "@/components/cases/MetaItem"
import { STATUS_COLORS, CASE_TYPE_LABELS, PRIORITY_COLORS, ROLE_LABELS, TRANSFER_RULES } from "@/lib/constants/cases"
import { formatName, formatDate } from "@/lib/cases-helpers"
import type { CaseItem, TimelineEntry } from "@/types/cases"

interface CaseDetailDialogProps {
  caseItem: CaseItem
  timeline: TimelineEntry[]
  timelineLoading: boolean
  userRole: string
  userId: string
  isAdmin: boolean
  users: { id: string; name: string; role: string }[]
  onClose: () => void
  onAction: (action: string, caseId: string, body?: any) => void
}

export function CaseDetailDialog({
  caseItem, timeline, timelineLoading, userRole, userId, isAdmin, users, onClose, onAction
}: CaseDetailDialogProps) {
  const [remarks, setRemarks] = useState("")
  const [transferModalOpen, setTransferModalOpen] = useState(false)
  const [returnModalOpen, setReturnModalOpen] = useState(false)
  
  const isAssignee = caseItem.assignee?.id === userId || caseItem.currentAssignee === userId
  const canAct = isAdmin || isAssignee

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 flex-wrap">
            {caseItem.title}
            {caseItem.isEscalated && (
              <Badge variant="destructive" className="gap-1 text-[10px]">
                <AlertTriangle className="h-3 w-3" /> Escalated
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription>{caseItem.description || "No description provided"}</DialogDescription>
        </DialogHeader>

        {/* Case Meta */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 py-3">
          <MetaItem label="Status" value={<Badge variant="outline" className={`${STATUS_COLORS[caseItem.status] || ""}`}>{caseItem.status.replace(/_/g, " ")}</Badge>} />
          <MetaItem label="Type" value={CASE_TYPE_LABELS[caseItem.caseType] || caseItem.caseType} />
          <MetaItem label="Priority" value={<Badge className={`${PRIORITY_COLORS[caseItem.priority] || ""}`}>{caseItem.priority}</Badge>} />
          <MetaItem label="Current Role" value={ROLE_LABELS[caseItem.currentRole] || caseItem.currentRole} />
          <MetaItem label="Assignee" value={formatName(caseItem.assignee)} />
          <MetaItem label="Stage" value={`${caseItem.workflowStage}`} />
          <MetaItem label="Created By" value={formatName(caseItem.creator)} />
          <MetaItem label="Created" value={formatDate(caseItem.createdAt)} />
          <MetaItem label="Updated" value={formatDate(caseItem.updatedAt)} />
        </div>

        {/* Remarks Input */}
        {canAct && !["CLOSED", "PUBLISHED"].includes(caseItem.status) && (
          <div className="space-y-2 py-2">
            <Label>Remarks</Label>
            <Textarea value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Add remarks for this action..." rows={2} />
          </div>
        )}

        {/* Action Buttons */}
        {canAct && !["CLOSED", "PUBLISHED"].includes(caseItem.status) && (
          <div className="flex flex-wrap gap-2 py-2">
            {(isAssignee || isAdmin) && (
              <>
                <Button size="sm" variant="outline" tooltip="Transfer case to another team or role" className="gap-1.5 border-blue-200 text-blue-600 hover:bg-blue-50" onClick={() => setTransferModalOpen(true)}>
                  <ArrowRightLeft className="h-3.5 w-3.5" /> Transfer Case
                </Button>
                <Button size="sm" variant="outline" tooltip="Return case to previous stage" className="gap-1.5 border-red-200 text-red-600 hover:bg-red-50" onClick={() => setReturnModalOpen(true)}>
                  <ArrowLeft className="h-3.5 w-3.5" /> Return Case
                </Button>
                <Button size="sm" variant="outline" tooltip="Escalate case to higher authority" className="gap-1.5 border-orange-200 text-orange-600 hover:bg-orange-50" onClick={() => onAction("escalate", caseItem.id, { remarks })}>
                  <AlertTriangle className="h-3.5 w-3.5" /> Escalate
                </Button>
              </>
            )}
            {isAdmin && (
              <>
                <Button size="sm" variant="outline" tooltip="Approve case workflow" className="gap-1.5 border-green-200 text-green-600 hover:bg-green-50" onClick={() => onAction("approve", caseItem.id, { remarks })}>
                  <CheckCircle className="h-3.5 w-3.5" /> Approve
                </Button>
                <Button size="sm" variant="outline" tooltip="Publish case results" className="gap-1.5 border-emerald-200 text-emerald-600 hover:bg-emerald-50" onClick={() => onAction("publish", caseItem.id, { remarks })}>
                  <Eye className="h-3.5 w-3.5" /> Publish
                </Button>
                <Button size="sm" variant="outline" tooltip="Mark case as closed" className="gap-1.5 border-gray-200 text-gray-600 hover:bg-gray-50" onClick={() => onAction("close", caseItem.id, { remarks })}>
                  <XCircle className="h-3.5 w-3.5" /> Close
                </Button>
              </>
            )}
          </div>
        )}

        {/* Timeline */}
        <div className="pt-4 border-t">
          <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Clock className="h-4 w-4" /> Transfer Timeline
          </h4>
          {timelineLoading ? (
            <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
              <ThemeSpinner /> Loading...
            </div>
          ) : timeline.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">No transfers yet</p>
          ) : (
            <div className="space-y-3">
              {timeline.map((t, i) => (
                <div key={t.id} className="relative pl-6">
                  {i < timeline.length - 1 && (
                    <div className="absolute left-[9px] top-5 h-full w-px bg-border" />
                  )}
                  <div className="absolute left-0 top-1 rounded-full bg-background border-2 border-primary p-0.5">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[10px]">{t.transferType}</Badge>
                      <span className="text-[10px] text-muted-foreground">{formatDate(t.createdAt)}</span>
                    </div>
                    <p className="text-xs">
                      <span className="font-medium">{ROLE_LABELS[t.fromRole || ""] || t.fromRole}</span>
                      {" → "}
                      <span className="font-medium">{ROLE_LABELS[t.toRole || ""] || t.toRole || "—"}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatName(t.fromUser)} → {formatName(t.toUser)}
                    </p>
                    {t.remarks && (
                      <p className="text-xs italic text-muted-foreground bg-muted/50 rounded p-1.5 mt-1">"{t.remarks}"</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Transfer Modal */}
        <TransferModal
          isOpen={transferModalOpen}
          onClose={() => setTransferModalOpen(false)}
          caseId={caseItem.id}
          allowedRoles={isAdmin ? TRANSFER_RULES.ADMIN : (TRANSFER_RULES[caseItem.currentRole] || [])}
          availableUsers={users}
          onTransfer={async (toUserId, transferRemarks) => {
            onAction("transfer", caseItem.id, { toUserId, remarks: transferRemarks })
          }}
        />

        {/* Return Modal */}
        <TransferModal
          isOpen={returnModalOpen}
          onClose={() => setReturnModalOpen(false)}
          caseId={caseItem.id}
          allowedRoles={isAdmin ? TRANSFER_RULES.ADMIN : (TRANSFER_RULES[caseItem.currentRole] || [])}
          availableUsers={users}
          onTransfer={async (toUserId, returnRemarks) => {
            onAction("return", caseItem.id, { toUserId, remarks: returnRemarks })
          }}
        />
      </DialogContent>
    </Dialog>
  )
}
