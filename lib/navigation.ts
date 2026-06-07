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
  Settings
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
            { label: "Tours", href: "/dashboard/admin?tab=tours", icon: Calendar },
            { label: "Surveys", href: "/dashboard/admin?tab=surveys", icon: ClipboardList },
            { label: "Govt Requests", href: "/dashboard/admin?tab=govt-requests", icon: FileCheck },
            { label: "Verification Documents", href: "/dashboard/documents", icon: BookOpen },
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
            { label: "Dashboard", href: "/dashboard/admin", icon: Home },
          ],
        },
        {
          label: "Operations",
          items: [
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
            { label: "Govt Services", href: "/dashboard/user?tab=govt-requests", icon: FileCheck },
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
