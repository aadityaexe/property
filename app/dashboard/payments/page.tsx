'use client';

import { useState } from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/components/dashboard-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
  CreditCard,
  DollarSign,
  TrendingUp,
  FileText,
  Plus,
  Search,
  Eye,
  Download,
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  Wallet,
} from 'lucide-react';

const mockPaymentData = {
  stats: {
    totalRevenue: 12500000,
    thisMonthRevenue: 1850000,
    pendingPayments: 425000,
    totalCommissions: 2100000,
    paidCommissions: 1950000,
    pendingCommissions: 150000,
    activeSubscriptions: 142,
    refundRequests: 3,
  },
  recentPayments: [
    {
      id: '1',
      type: 'listing',
      description: 'Luxury Apartment Listing',
      amount: 50000,
      date: '2024-01-18',
      status: 'completed',
      method: 'credit_card',
      user: 'Rajesh Kumar',
    },
    {
      id: '2',
      type: 'commission',
      description: 'Agent Commission',
      amount: 125000,
      date: '2024-01-17',
      status: 'pending',
      method: 'bank_transfer',
      user: 'Priya Singh',
    },
    {
      id: '3',
      type: 'subscription',
      description: 'Premium Plan - 3 Months',
      amount: 4500,
      date: '2024-01-16',
      status: 'completed',
      method: 'upi',
      user: 'John Doe',
    },
    {
      id: '4',
      type: 'service',
      description: 'Property Verification Service',
      amount: 2500,
      date: '2024-01-15',
      status: 'completed',
      method: 'wallet',
      user: 'Arjun Verma',
    },
  ],
  invoices: [
    {
      id: '1',
      number: 'INV-2024-001',
      client: 'Rajesh Kumar',
      amount: 350000,
      dueDate: '2024-02-15',
      status: 'paid',
      issueDate: '2024-01-15',
    },
    {
      id: '2',
      number: 'INV-2024-002',
      client: 'Priya Singh',
      amount: 285000,
      dueDate: '2024-02-10',
      status: 'pending',
      issueDate: '2024-01-10',
    },
    {
      id: '3',
      number: 'INV-2024-003',
      client: 'John Doe',
      amount: 420000,
      dueDate: '2024-02-20',
      status: 'overdue',
      issueDate: '2024-01-05',
    },
  ],
  commissions: [
    {
      id: '1',
      agent: 'Rajesh Kumar',
      transactionAmount: 5000000,
      rate: 2.5,
      commission: 125000,
      status: 'paid',
      date: '2024-01-18',
    },
    {
      id: '2',
      agent: 'Priya Singh',
      transactionAmount: 2400000,
      rate: 2.5,
      commission: 60000,
      status: 'approved',
      date: '2024-01-17',
    },
    {
      id: '3',
      agent: 'Arjun Verma',
      transactionAmount: 3200000,
      rate: 2.5,
      commission: 80000,
      status: 'pending',
      date: '2024-01-16',
    },
  ],
};

const statusColors: Record<string, string> = {
  completed: 'bg-green-100 text-green-700 border-green-300',
  pending: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  failed: 'bg-red-100 text-red-700 border-red-300',
  cancelled: 'bg-gray-100 text-gray-700 border-gray-300',
  refunded: 'bg-blue-100 text-blue-700 border-blue-300',
  paid: 'bg-green-100 text-green-700 border-green-300',
  overdue: 'bg-red-100 text-red-700 border-red-300',
  approved: 'bg-blue-100 text-blue-700 border-blue-300',
};

const paymentTypeIcons: Record<string, any> = {
  listing: FileText,
  commission: TrendingUp,
  subscription: CreditCard,
  service: Wallet,
  refund: ArrowDownLeft,
  payout: ArrowUpRight,
};

export default function PaymentsDashboard() {
  const [paymentData] = useState(mockPaymentData);

  const stats = [
    {
      label: 'Total Revenue',
      value: `₹${(paymentData.stats.totalRevenue / 1000000).toFixed(1)}M`,
      subtext: `This Month: ₹${(paymentData.stats.thisMonthRevenue / 100000).toFixed(1)}L`,
      icon: DollarSign,
      color: 'text-green-600',
    },
    {
      label: 'Pending Payments',
      value: `₹${(paymentData.stats.pendingPayments / 100000).toFixed(1)}L`,
      subtext: 'Awaiting Processing',
      icon: Clock,
      color: 'text-orange-600',
    },
    {
      label: 'Commissions (This Month)',
      value: `₹${(paymentData.stats.totalCommissions / 100000).toFixed(1)}L`,
      subtext: `Paid: ₹${(paymentData.stats.paidCommissions / 100000).toFixed(1)}L`,
      icon: TrendingUp,
      color: 'text-purple-600',
    },
    {
      label: 'Active Subscriptions',
      value: paymentData.stats.activeSubscriptions,
      subtext: 'Monthly Recurring',
      icon: CreditCard,
      color: 'text-blue-600',
    },
  ];

  return (
    <DashboardShell title="Payments Dashboard" description="Manage payments, invoices, and commissions">
      {/* Stats Cards */}
      <div className="mb-6 grid gap-4 md:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">{stat.label}</p>
                    <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{stat.subtext}</p>
                  </div>
                  <div className="rounded-lg bg-muted p-3">
                    <Icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="transactions" className="space-y-4">
        <TabsList>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="commissions">Commissions</TabsTrigger>
          <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
          <TabsTrigger value="settings">Payment Settings</TabsTrigger>
        </TabsList>

        {/* Transactions Tab */}
        <TabsContent value="transactions" className="space-y-4">
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search transactions..." className="pl-10" />
            </div>
            <Link href="/dashboard/payments/new-transaction">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                New Transaction
              </Button>
            </Link>
          </div>

          <div className="space-y-3">
            {paymentData.recentPayments.map((payment) => {
              const Icon = paymentTypeIcons[payment.type];
              return (
                <Card key={payment.id}>
                  <CardContent className="p-4">
                    <div className="grid gap-4 md:grid-cols-5 md:items-center">
                      <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-muted p-2">
                          {Icon && <Icon className="h-4 w-4" />}
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">{payment.description}</p>
                          <p className="text-xs text-muted-foreground">{payment.user}</p>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Amount</p>
                        <p className="font-semibold text-foreground">
                          ₹{payment.amount.toLocaleString()}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Date</p>
                        <p className="text-sm text-foreground">{payment.date}</p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Status</p>
                        <Badge variant="outline" className={statusColors[payment.status]}>
                          {payment.status}
                        </Badge>
                      </div>

                      <div>
                        <Link href={`/dashboard/payments/transaction/${payment.id}`}>
                          <Button variant="outline" size="sm" className="w-full gap-1">
                            <Eye className="h-3 w-3" />
                            View
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Invoices Tab */}
        <TabsContent value="invoices" className="space-y-4">
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search invoices..." className="pl-10" />
            </div>
            <Link href="/dashboard/payments/invoice/new">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Create Invoice
              </Button>
            </Link>
          </div>

          <div className="space-y-3">
            {paymentData.invoices.map((invoice) => (
              <Card key={invoice.id}>
                <CardContent className="p-4">
                  <div className="grid gap-4 md:grid-cols-5 md:items-center">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Invoice</p>
                      <p className="font-semibold text-foreground">{invoice.number}</p>
                      <p className="text-xs text-muted-foreground">{invoice.client}</p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Amount</p>
                      <p className="font-semibold text-foreground">
                        ₹{invoice.amount.toLocaleString()}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Issue Date</p>
                      <p className="text-sm text-foreground">{invoice.issueDate}</p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Due Date / Status</p>
                      <p className="text-sm text-foreground mb-1">{invoice.dueDate}</p>
                      <Badge variant="outline" className={statusColors[invoice.status]}>
                        {invoice.status}
                      </Badge>
                    </div>

                    <div className="flex gap-2">
                      <Link href={`/dashboard/payments/invoice/${invoice.id}`}>
                        <Button variant="outline" size="sm" className="flex-1 gap-1">
                          <Eye className="h-3 w-3" />
                          View
                        </Button>
                      </Link>
                      <Button variant="outline" size="sm" className="flex-1 gap-1">
                        <Download className="h-3 w-3" />
                        PDF
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Commissions Tab */}
        <TabsContent value="commissions" className="space-y-4">
          <Card className="border-blue-200 bg-blue-50 mb-4">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-blue-900">Commission Overview</p>
                  <p className="text-xs text-blue-700 mt-1">
                    Pending Commissions: ₹{(paymentData.stats.pendingCommissions / 100000).toFixed(1)}L
                    across {paymentData.commissions.filter((c) => c.status === 'pending').length} agents
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {paymentData.commissions.map((commission) => (
              <Card key={commission.id}>
                <CardContent className="p-4">
                  <div className="grid gap-4 md:grid-cols-6 md:items-center">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Agent</p>
                      <p className="font-semibold text-foreground">{commission.agent}</p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Transaction</p>
                      <p className="font-semibold text-foreground">
                        ₹{(commission.transactionAmount / 1000000).toFixed(1)}M
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Rate</p>
                      <p className="font-semibold text-foreground">{commission.rate}%</p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Commission</p>
                      <p className="font-semibold text-foreground">
                        ₹{commission.commission.toLocaleString()}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Status</p>
                      <Badge variant="outline" className={statusColors[commission.status]}>
                        {commission.status}
                      </Badge>
                    </div>

                    <div>
                      <Link href={`/dashboard/payments/commission/${commission.id}`}>
                        <Button variant="outline" size="sm" className="w-full gap-1">
                          <Eye className="h-3 w-3" />
                          View
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Subscriptions Tab */}
        <TabsContent value="subscriptions">
          <Card>
            <CardHeader>
              <CardTitle>Active Subscriptions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { plan: 'Premium', users: 92, amount: 4999, count: 92 },
                  { plan: 'Professional', users: 32, amount: 2499, count: 32 },
                  { plan: 'Basic', users: 18, amount: 999, count: 18 },
                ].map((sub) => (
                  <div key={sub.plan} className="flex items-center justify-between rounded-lg border border-border p-3">
                    <div>
                      <p className="font-semibold text-foreground">{sub.plan} Plan</p>
                      <p className="text-xs text-muted-foreground">₹{sub.amount}/month</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-foreground">{sub.count}</p>
                      <p className="text-xs text-muted-foreground">Active Users</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payment Settings Tab */}
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Payment Gateway Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                {
                  name: 'Stripe',
                  status: 'Active',
                  methods: 'Credit Card, Bank Transfer',
                  transactionFee: '2.9% + ₹10',
                },
                {
                  name: 'Razorpay',
                  status: 'Active',
                  methods: 'UPI, Card, Wallet, NetBanking',
                  transactionFee: '2% + ₹5',
                },
                {
                  name: 'PayPal',
                  status: 'Inactive',
                  methods: 'PayPal Balance',
                  transactionFee: '3.49% + Fixed Fee',
                },
              ].map((gateway) => (
                <div key={gateway.name} className="flex items-start justify-between rounded-lg border border-border p-4">
                  <div>
                    <p className="font-semibold text-foreground">{gateway.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">Payment Methods: {gateway.methods}</p>
                    <p className="text-xs text-muted-foreground">Transaction Fee: {gateway.transactionFee}</p>
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      gateway.status === 'Active'
                        ? 'bg-green-100 text-green-700 border-green-300'
                        : 'bg-gray-100 text-gray-700 border-gray-300'
                    }
                  >
                    {gateway.status}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </DashboardShell>
  );
}
