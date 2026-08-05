import {
  Home,
  Building2,
  Users,
  MessageSquare,
  Heart,
  Send,
  Inbox,
  Calendar,
  UserCircle,
  Activity,
  Briefcase,
  Landmark,
  BookOpen,
  MessageCircle,
  HelpCircle,
  ClipboardList,
  Bell,
  Phone,
  FileCheck,
  Settings,
  ArrowRightLeft,
  AlertTriangle,
  Shield,
  FolderOpen,
  TrendingUp,
  ShieldCheck,
  Wallet,
  CreditCard,
  BadgeIndianRupee
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

export interface NavItem {
  label: string
  href: string
  icon: LucideIcon
  badge?: number
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export function getNavGroups(role: string): NavGroup[] {
  switch (role) {
    case 'admin':
      return [
        {
          label: "Overview",
          items: [
            { label: "Dashboard", href: "/dashboard/admin", icon: Home },
          ],
        },
        {
          label: "Management",
          items: [
            { label: "User Management", href: "/dashboard/admin?tab=users", icon: Users },
            { label: "Properties", href: "/dashboard/admin?tab=properties", icon: Building2 },
            { label: "Leads Pipeline", href: "/dashboard/admin?tab=leads", icon: Inbox },
            { label: "Lead Assignment", href: "/dashboard/admin?tab=assignments", icon: Users },
            { label: "Task Management", href: "/dashboard/admin?tab=tasks", icon: ClipboardList },
            { label: "Tours", href: "/dashboard/admin?tab=tours", icon: Calendar },
            { label: "Surveys", href: "/dashboard/admin?tab=surveys", icon: ClipboardList },
            { label: "Govt Requests", href: "/dashboard/admin?tab=govt-requests", icon: FileCheck },
            { label: "Verification Documents", href: "/dashboard/documents", icon: BookOpen },
            { label: "Agent Performance", href: "/dashboard/admin?tab=performance", icon: TrendingUp },
          ],
        },

        {
          label: "Content",
          items: [
            { label: "Services", href: "/dashboard/admin?tab=services", icon: Briefcase },
            { label: "Govt Services", href: "/dashboard/admin?tab=govt-services", icon: Landmark },
            { label: "Blog", href: "/dashboard/admin?tab=blog", icon: BookOpen },
            { label: "Testimonials", href: "/dashboard/admin?tab=testimonials", icon: MessageCircle },
            { label: "How It Works", href: "/dashboard/admin?tab=how-it-works", icon: HelpCircle },
          ],
        },
        {
          label: "Communication",
          items: [
            { label: "Callback & Contacts", href: "/dashboard/admin?tab=contacts", icon: Phone },
            { label: "Send Notification", href: "/dashboard/admin?tab=notifications", icon: Bell },
            { label: "Messages", href: "/dashboard/chat", icon: MessageSquare },
          ],
        },
        {
          label: "Financial",
          items: [
            { label: "Surveyor Payouts", href: "/dashboard/admin?tab=payouts", icon: Wallet },
            { label: "Transactions", href: "/dashboard/admin?tab=transactions", icon: CreditCard },
          ],
        },
        {
          label: "System Settings",
          items: [
            { label: "Site Settings", href: "/dashboard/admin?tab=settings", icon: Settings },
            { label: "Team Permissions", href: "/dashboard/admin?tab=permissions", icon: Users },
            { label: "Audit Logs", href: "/dashboard/admin?tab=audit-logs", icon: ClipboardList },
          ],
        },
      ]

    case 'agent':
      return [
        {
          label: "Overview",
          items: [
            { label: "Dashboard", href: "/dashboard/agent", icon: Home },
          ],
        },
        {
          label: "Work",
          items: [
            { label: "Assigned Leads", href: "/dashboard/agent?tab=leads", icon: Users },
            { label: "Leads Pipeline", href: "/dashboard/agent/leads", icon: Inbox },
            { label: "Follow-ups", href: "/dashboard/agent?tab=follow-ups", icon: Calendar },
            { label: "Listings", href: "/dashboard/agent/listings", icon: Building2 },
          ],
        },
        {
          label: "Support",
          items: [
            { label: "Messages", href: "/dashboard/chat", icon: MessageSquare },
          ],
        },
      ]

    case 'surveyor':
      return [
        {
          label: "Overview",
          items: [
            { label: "Dashboard", href: "/dashboard/surveyor", icon: Home },
          ],
        },
        {
          label: "Tasks",
          items: [
            { label: "My Tasks", href: "/dashboard/surveyor?tab=tasks", icon: ClipboardList },
            { label: "Payouts", href: "/dashboard/surveyor?tab=payouts", icon: BadgeIndianRupee },
            { label: "Documents", href: "/dashboard/documents", icon: BookOpen },
          ],
        },
        {
          label: "Support",
          items: [
            { label: "Messages", href: "/dashboard/chat", icon: MessageSquare },
          ],
        },
      ]

    case 'government':
    case 'govt-partner':
      return [
        {
          label: "Overview",
          items: [
            { label: "Dashboard", href: "/dashboard/government", icon: Home },
          ],
        },
        {
          label: "Work Requests",
          items: [
            { label: "Assigned Requests", href: "/dashboard/government?tab=assigned-requests", icon: ClipboardList },
          ],
        },
        {
          label: "Support",
          items: [
            { label: "Messages", href: "/dashboard/chat", icon: MessageSquare },
          ],
        },
      ]

    case 'team':
      return [
        {
          label: "Overview",
          items: [
            { label: "Dashboard", href: "/dashboard/team", icon: Home },
          ],
        },
        {
          label: "Operations",
          items: [
            { label: "Pending Properties", href: "/dashboard/team?tab=properties", icon: ShieldCheck },
            { label: "Active Listings", href: "/dashboard/team?tab=listings", icon: Building2 },
            { label: "Documents", href: "/dashboard/documents", icon: BookOpen },
          ],
        },
        {
          label: "Communication",
          items: [
            { label: "Messages", href: "/dashboard/chat", icon: MessageSquare },
          ],
        },
      ]

    // ═══════════════════════════════════════════════════════════════
    // Case Transfer Hierarchy Roles
    // ═══════════════════════════════════════════════════════════════
    case 'LEAD_EXECUTIVE':
      return [
        {
          label: "Overview",
          items: [
            { label: "Case Dashboard", href: "/dashboard/cases", icon: Home },
          ],
        },
        {
          label: "Case Management",
          items: [
            { label: "My Cases", href: "/dashboard/cases?tab=my-cases", icon: FolderOpen },
            { label: "Create Case", href: "/dashboard/cases?tab=create", icon: ClipboardList },
            { label: "Transfer", href: "/dashboard/cases?tab=transfer", icon: ArrowRightLeft },
          ],
        },
        {
          label: "Support",
          items: [
            { label: "Messages", href: "/dashboard/chat", icon: MessageSquare },
          ],
        },
      ]

    case 'TEAM_LEADER':
      return [
        {
          label: "Overview",
          items: [
            { label: "Case Dashboard", href: "/dashboard/cases", icon: Home },
          ],
        },
        {
          label: "Case Management",
          items: [
            { label: "My Cases", href: "/dashboard/cases?tab=my-cases", icon: FolderOpen },
            { label: "Team Cases", href: "/dashboard/cases?tab=team", icon: Users },
            { label: "Transfer / Assign", href: "/dashboard/cases?tab=transfer", icon: ArrowRightLeft },
          ],
        },
        {
          label: "Support",
          items: [
            { label: "Messages", href: "/dashboard/chat", icon: MessageSquare },
          ],
        },
      ]

    case 'VERIFICATION_EXECUTIVE':
      return [
        {
          label: "Overview",
          items: [
            { label: "Case Dashboard", href: "/dashboard/cases", icon: Home },
          ],
        },
        {
          label: "Verification",
          items: [
            { label: "My Cases", href: "/dashboard/cases?tab=my-cases", icon: FolderOpen },
            { label: "Documents", href: "/dashboard/documents", icon: BookOpen },
            { label: "Transfer", href: "/dashboard/cases?tab=transfer", icon: ArrowRightLeft },
          ],
        },
        {
          label: "Support",
          items: [
            { label: "Messages", href: "/dashboard/chat", icon: MessageSquare },
          ],
        },
      ]

    case 'QUALITY_CHECK':
      return [
        {
          label: "Overview",
          items: [
            { label: "Case Dashboard", href: "/dashboard/cases", icon: Home },
          ],
        },
        {
          label: "Quality Assurance",
          items: [
            { label: "My Cases", href: "/dashboard/cases?tab=my-cases", icon: FolderOpen },
            { label: "Review Reports", href: "/dashboard/cases?tab=review", icon: FileCheck },
            { label: "Transfer", href: "/dashboard/cases?tab=transfer", icon: ArrowRightLeft },
          ],
        },
        {
          label: "Support",
          items: [
            { label: "Messages", href: "/dashboard/chat", icon: MessageSquare },
          ],
        },
      ]

    case 'AREA_MANAGER':
      return [
        {
          label: "Overview",
          items: [
            { label: "Case Dashboard", href: "/dashboard/cases", icon: Home },
          ],
        },
        {
          label: "Area Management",
          items: [
            { label: "My Cases", href: "/dashboard/cases?tab=my-cases", icon: FolderOpen },
            { label: "Escalations", href: "/dashboard/cases?tab=escalated", icon: AlertTriangle },
            { label: "Transfer", href: "/dashboard/cases?tab=transfer", icon: ArrowRightLeft },
          ],
        },
        {
          label: "Support",
          items: [
            { label: "Messages", href: "/dashboard/chat", icon: MessageSquare },
          ],
        },
      ]

    case 'STATE_HEAD':
      return [
        {
          label: "Overview",
          items: [
            { label: "Case Dashboard", href: "/dashboard/cases", icon: Home },
          ],
        },
        {
          label: "State Operations",
          items: [
            { label: "My Cases", href: "/dashboard/cases?tab=my-cases", icon: FolderOpen },
            { label: "Approvals", href: "/dashboard/cases?tab=approvals", icon: Shield },
            { label: "Escalations", href: "/dashboard/cases?tab=escalated", icon: AlertTriangle },
            { label: "Transfer", href: "/dashboard/cases?tab=transfer", icon: ArrowRightLeft },
          ],
        },
        {
          label: "Support",
          items: [
            { label: "Messages", href: "/dashboard/chat", icon: MessageSquare },
          ],
        },
      ]

    default: // 'user' role — sees both buyer + seller sections
      return [
        {
          label: "Overview",
          items: [
            { label: "Dashboard", href: "/dashboard/user", icon: Home },
          ],
        },
        {
          label: "As Buyer",
          items: [
            { label: "Saved", href: "/dashboard/user?tab=saved", icon: Heart },
            { label: "My Inquiries", href: "/dashboard/user?tab=sent-inquiries", icon: Send },
          ],
        },
        {
          label: "As Seller",
          items: [
            { label: "My Listings", href: "/dashboard/user?tab=properties", icon: Building2 },
            { label: "Incoming", href: "/dashboard/user?tab=incoming-inquiries", icon: Inbox },
          ],
        },
        {
          label: "Bookings",
          items: [
            { label: "Tour Bookings", href: "/dashboard/user?tab=tours", icon: Calendar },
          ],
        },
        {
          label: "Services",
          items: [
            { label: "Govt Services", href: "/dashboard/user/govt-services", icon: FileCheck },
            { label: "My Requests", href: "/dashboard/user/govt-requests", icon: ClipboardList },
          ],
        },
        {
          label: "Account",
          items: [
            { label: "Notifications", href: "/dashboard/user?tab=notifications", icon: Bell },
            { label: "Profile", href: "/dashboard/user?tab=profile", icon: UserCircle },
            { label: "Activity", href: "/dashboard/user?tab=activity", icon: Activity },
          ],
        },
        {
          label: "Support",
          items: [
            { label: "Messages", href: "/dashboard/chat", icon: MessageSquare },
          ],
        },
      ]
  }
}
