'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calendar as CalendarIcon, ChevronDown, CheckCircle, Search, Plus, Bell, MoreVertical, TrendingUp, Users, MapPin, Briefcase, IndianRupee, Home, FileText, CheckCircle2, FileCheck, Landmark, Shield, ArrowRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export function OverviewTab() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch('/api/v1/admin/dashboard/overview');
        const json = await res.json();
        if (json.success) {
          setData(json.data);
        }
      } catch (err) {
        console.error("Failed to load overview data", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  if (isLoading) {
    return (
      <div className="w-full h-[600px] flex items-center justify-center bg-[#f8fcf9]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 border-4 border-[#005c42] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-gray-500 animate-pulse">Loading dashboard insights...</p>
        </div>
      </div>
    );
  }

  // Fallbacks if data is missing
  const stats = data?.stats || { totalLeads: 0, siteVisits: 0, dealsInProgress: 0, dealsClosed: 0, revenueThisMonth: 0 };
  const pipeline = data?.pipeline || { new: 0, contacted: 0, qualified: 0, proposal: 0, negotiation: 0, closedWon: 0, closedLost: 0 };
  const recentLeads = data?.recentLeads || [];
  const info = data?.infoCards || { properties: {}, verification: {}, govt: {}, docs: {} };
  const agents = data?.agentPerformance || [];
  const notifications = data?.notifications || [];
  const todaysTasks = data?.todaysTasks || [];
  const upcomingVisits = data?.upcomingVisits || [];
  const recentActivities = data?.recentActivities || [];

  // Recharts Revenue mock (until we have real historical data points)
  const revenueData = [
    { date: '1', revenue: 10, deals: 5 },
    { date: '5', revenue: 15, deals: 8 },
    { date: '10', revenue: 12, deals: 7 },
    { date: '15', revenue: 20, deals: 12 },
    { date: '20', revenue: (stats.revenueThisMonth / 100000) || 24, deals: stats.dealsClosed },
  ];

  return (
    <div className="w-full flex flex-col gap-6 animate-fade-in p-1 lg:p-4 bg-[#f8fcf9] min-h-screen">
      
      {/* ─── Top Header ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            Good Morning, Admin <span className="text-xl">👋</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">Here's what's happening with your business today.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="h-10 border-gray-200 text-gray-600 bg-white shadow-sm font-medium rounded-xl">
            <CalendarIcon className="mr-2 h-4 w-4 text-gray-500" />
            {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
            <ChevronDown className="ml-2 h-4 w-4 text-gray-400" />
          </Button>
          <Select defaultValue="this-month">
            <SelectTrigger className="w-[130px] h-10 border-gray-200 bg-white shadow-sm font-medium rounded-xl">
              <SelectValue placeholder="Period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="this-week">This Week</SelectItem>
              <SelectItem value="this-month">This Month</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={() => router.push('?tab=properties')} className="h-10 bg-[#005c42] hover:bg-[#004733] text-white shadow-md font-medium rounded-xl px-5">
            <Plus className="mr-2 h-4 w-4" /> Add New
          </Button>
        </div>
      </div>

      {/* ─── Stats Cards (Top Row) ─── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Leads', value: stats.totalLeads, trend: '+18%', isUp: true, icon: Users, iconColor: 'text-[#00a85a]', iconBg: 'bg-[#e6f6ee]' },
          { label: 'Site Visits', value: stats.siteVisits, trend: '+22%', isUp: true, icon: MapPin, iconColor: 'text-[#f29900]', iconBg: 'bg-[#fef4e6]' },
          { label: 'Deals in Progress', value: stats.dealsInProgress, trend: '+15%', isUp: true, icon: Briefcase, iconColor: 'text-[#1a73e8]', iconBg: 'bg-[#e8f0fe]' },
          { label: 'Deals Closed', value: stats.dealsClosed, trend: '+20%', isUp: true, icon: CheckCircle2, iconColor: 'text-[#1e8e3e]', iconBg: 'bg-[#e6f4ea]' },
        ].map((s, i) => (
          <Card key={i} className="border border-gray-100 shadow-sm bg-white rounded-2xl overflow-hidden hover:shadow-md transition-all">
            <CardContent className="p-4 sm:p-5 flex flex-col gap-3">
              <div className="flex justify-between items-start">
                <div className="flex flex-col gap-1.5 min-w-0">
                  <span className="text-xs font-semibold text-gray-500 truncate">{s.label}</span>
                  <span className="text-xl sm:text-2xl font-bold text-gray-900 truncate">{s.value}</span>
                </div>
                <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${s.iconBg}`}>
                  <s.icon className={`h-5 w-5 ${s.iconColor}`} />
                </div>
              </div>
              <div className="flex items-center gap-1 mt-1">
                <TrendingUp className={`h-3.5 w-3.5 ${s.isUp ? 'text-[#00a85a]' : 'text-red-500'}`} />
                <span className={`text-xs font-bold ${s.isUp ? 'text-[#00a85a]' : 'text-red-500'}`}>{s.trend}</span>
                <span className="text-xs text-gray-400 font-medium">vs last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ─── Main Content Grid ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* === Left & Center Column (col-span-8) === */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          
          {/* Row 1: Pipeline & Leads Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Lead Pipeline Funnel */}
            <Card className="border border-gray-100 shadow-sm rounded-2xl">
              <CardHeader className="p-4 pb-0 flex flex-row items-center justify-between border-b border-gray-50 mb-4">
                <CardTitle className="text-base font-bold text-gray-800">Lead Pipeline</CardTitle>
                <MoreVertical className="h-4 w-4 text-gray-400 cursor-pointer" />
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="flex flex-col gap-3">
                  {[
                    { label: 'New Leads', val: pipeline.new, width: '100%', color: 'bg-[#a3e4c4]', text: 'text-[#00a85a]' },
                    { label: 'Contacted', val: pipeline.contacted, width: '85%', color: 'bg-[#fce8b2]', text: 'text-[#f29900]' },
                    { label: 'Qualified', val: pipeline.qualified, width: '70%', color: 'bg-[#aecbfa]', text: 'text-[#1a73e8]' },
                    { label: 'Proposal', val: pipeline.proposal, width: '55%', color: 'bg-[#d2e3fc]', text: 'text-[#1a73e8]' },
                    { label: 'Negotiation', val: pipeline.negotiation, width: '40%', color: 'bg-[#fce8b2]', text: 'text-[#f29900]' },
                    { label: 'Closed Won', val: pipeline.closedWon, width: '20%', color: 'bg-[#00a85a]', text: 'text-[#00a85a]' },
                    { label: 'Closed Lost', val: pipeline.closedLost, width: '15%', color: 'bg-[#f28b82]', text: 'text-[#d93025]' },
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs">
                      <span className={`w-24 font-medium ${item.text}`}>{item.label}</span>
                      <span className="w-6 text-right font-bold text-gray-700">{item.val}</span>
                      <div className="flex-1 flex justify-center ml-4">
                        <div className={`h-5 rounded-sm ${item.color} mx-auto`} style={{ width: item.width }} />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Leads Overview Table */}
            <Card className="border border-gray-100 shadow-sm rounded-2xl flex flex-col">
              <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between border-b border-gray-50">
                <CardTitle className="text-base font-bold text-gray-800">Leads Overview</CardTitle>
                <button onClick={() => router.push('?tab=leads')} className="text-xs font-semibold text-[#005c42] hover:underline">View All</button>
              </CardHeader>
              <CardContent className="p-0 flex-1 overflow-x-auto">
                <Table className="w-full text-xs min-w-[300px]">
                  <TableHeader className="bg-gray-50/50">
                    <TableRow className="border-b-gray-100 border-none">
                      <TableHead className="font-semibold text-gray-500 py-2.5 px-4 h-auto">Name</TableHead>
                      <TableHead className="font-semibold text-gray-500 py-2.5 px-4 h-auto">Location</TableHead>
                      <TableHead className="font-semibold text-gray-500 py-2.5 px-4 h-auto">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentLeads.length === 0 ? (
                       <TableRow>
                          <TableCell colSpan={3} className="text-center py-6 text-gray-400">No leads found.</TableCell>
                       </TableRow>
                    ) : recentLeads.map((row: any, i: number) => {
                      let stColor = 'text-gray-500 bg-gray-100';
                      if(row.status === 'new') stColor = 'text-[#00a85a] bg-[#e6f6ee]';
                      else if(row.status === 'contacted') stColor = 'text-[#f29900] bg-[#fef4e6]';
                      else if(row.status === 'qualified') stColor = 'text-[#1a73e8] bg-[#e8f0fe]';
                      return (
                      <TableRow key={i} className="border-b border-gray-50 last:border-none hover:bg-gray-50/50 transition-colors">
                        <TableCell className="py-2.5 px-4 font-medium text-gray-800">{row.name}</TableCell>
                        <TableCell className="py-2.5 px-4 text-gray-500">{row.loc}</TableCell>
                        <TableCell className="py-2.5 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${stColor}`}>{row.status}</span>
                        </TableCell>
                      </TableRow>
                    )})}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

          </div>

          {/* Row 2: Module Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { title: 'Property Mgt.', v1L: 'Total', v1: info.properties.total || 0, v2L: 'Active', v2: info.properties.active || 0, icon: Home, color: 'text-[#00a85a]', bg: 'bg-[#e6f6ee]' },
              { title: 'Verifications', v1L: 'Pending', v1: info.verification.pending || 0, v2L: 'Done', v2: info.verification.completed || 0, icon: FileCheck, color: 'text-[#1a73e8]', bg: 'bg-[#e8f0fe]' },
              { title: 'Govt Services', v1L: 'Active', v1: info.govt.active || 0, v2L: 'Done', v2: info.govt.completed || 0, icon: Landmark, color: 'text-[#f29900]', bg: 'bg-[#fef4e6]' },
              { title: 'Document Ver.', v1L: 'In Queue', v1: info.docs.active || 0, v2L: 'Verified', v2: info.docs.completed || 0, icon: FileText, color: 'text-[#00a85a]', bg: 'bg-[#e6f6ee]' },
            ].map((m, i) => (
              <Card key={i} className="border border-gray-100 shadow-sm rounded-2xl hover:border-gray-200 transition-colors group cursor-pointer">
                <CardContent className="p-4 flex flex-col gap-3 h-full justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className={`p-1.5 rounded-lg ${m.bg}`}>
                        <m.icon className={`h-4 w-4 ${m.color}`} />
                      </div>
                      <span className="text-[11px] font-bold text-gray-800 leading-tight truncate">{m.title}</span>
                    </div>
                    <div className="flex justify-between items-end mb-2">
                      <div className="flex flex-col min-w-0">
                        <span className="text-[10px] text-gray-500 truncate">{m.v1L}</span>
                        <span className="text-base font-bold text-gray-900 truncate">{m.v1}</span>
                      </div>
                      <div className="flex flex-col text-right min-w-0">
                        <span className="text-[10px] text-gray-500 truncate">{m.v2L}</span>
                        <span className="text-base font-bold text-gray-900 truncate">{m.v2}</span>
                      </div>
                    </div>
                  </div>
                  <div 
                    className="text-[10px] font-semibold text-[#005c42] flex items-center group-hover:underline mt-2 border-t border-gray-50 pt-2"
                    onClick={() => {
                      if (m.title.includes('Property')) router.push('?tab=properties');
                      else if (m.title.includes('Verifications')) router.push('?tab=properties');
                      else if (m.title.includes('Govt')) router.push('?tab=govt-requests');
                      else if (m.title.includes('Document')) router.push('?tab=documents');
                    }}
                  >
                    Details <ArrowRight className="ml-1 h-3 w-3" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Row 3: Revenue & Agent Performance */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Revenue Overview Chart */}
            <Card className="border border-gray-100 shadow-sm rounded-2xl flex flex-col min-w-0 overflow-hidden">
              <CardHeader className="p-4 pb-2 flex flex-row items-start justify-between border-b border-gray-50 gap-2">
                <div className="min-w-0">
                  <CardTitle className="text-base font-bold text-gray-800 mb-2 truncate">Revenue</CardTitle>
                  <div className="flex items-baseline flex-wrap gap-2">
                    <span className="text-xl sm:text-2xl font-bold text-gray-900">₹ {(stats.revenueThisMonth).toLocaleString()}</span>
                    <div className="flex items-center text-[10px] font-bold text-[#00a85a] bg-[#e6f6ee] px-1.5 py-0.5 rounded whitespace-nowrap">
                      <TrendingUp className="h-3 w-3 mr-0.5" /> +28% vs last month
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-2 pt-6 flex-1 min-h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={revenueData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#888' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#888' }} tickFormatter={(val) => `${val}L`} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      labelStyle={{ fontWeight: 'bold', color: '#333', marginBottom: '4px' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Line type="monotone" name="Revenue" dataKey="revenue" stroke="#005c42" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6, fill: '#005c42' }} />
                    <Line type="monotone" name="Deals" dataKey="deals" stroke="#f29900" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Agent Performance Table */}
            <Card className="border border-gray-100 shadow-sm rounded-2xl flex flex-col min-w-0">
              <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between border-b border-gray-50">
                <CardTitle className="text-base font-bold text-gray-800">Agent Performance</CardTitle>
                <button onClick={() => router.push('?tab=performance')} className="text-xs font-semibold text-[#005c42] hover:underline">View All</button>
              </CardHeader>
              <CardContent className="p-0 flex-1 overflow-x-auto">
                <Table className="w-full text-[11px] min-w-[360px]">
                  <TableHeader className="bg-gray-50/50">
                    <TableRow className="border-b-gray-100 border-none">
                      <TableHead className="font-semibold text-gray-500 py-2 px-3">Agent</TableHead>
                      <TableHead className="font-semibold text-gray-500 py-2 px-2 text-right">Lds</TableHead>
                      <TableHead className="font-semibold text-gray-500 py-2 px-2 text-right">Vst</TableHead>
                      <TableHead className="font-semibold text-gray-500 py-2 px-2 text-right">Dls</TableHead>
                      <TableHead className="font-semibold text-gray-500 py-2 px-3 text-right">Rev</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {agents.length === 0 ? (
                       <TableRow>
                          <TableCell colSpan={5} className="text-center py-6 text-gray-400">No agent data yet.</TableCell>
                       </TableRow>
                    ) : agents.map((row: any, i: number) => (
                      <TableRow key={i} className="border-b border-gray-50 last:border-none hover:bg-gray-50/50">
                        <TableCell className="py-2 px-3">
                          <div className="flex items-center gap-2">
                            <Avatar className="h-6 w-6"><AvatarFallback>{row.name[0]}</AvatarFallback></Avatar>
                            <span className="font-bold text-gray-800 truncate max-w-[80px]">{row.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-2 px-2 text-right font-medium">{row.leads}</TableCell>
                        <TableCell className="py-2 px-2 text-right font-medium">{row.visits}</TableCell>
                        <TableCell className="py-2 px-2 text-right font-medium">{row.deals}</TableCell>
                        <TableCell className="py-2 px-3 text-right font-bold text-gray-900">{`₹${row.rev.toLocaleString()}`}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

          </div>

        </div>

        {/* === Right Column (col-span-4) === */}
        <div className="lg:col-span-4 flex flex-col gap-6 min-w-0">
          
          {/* Notifications */}
          <Card className="border border-gray-100 shadow-sm rounded-2xl">
            <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between border-b border-gray-50">
              <CardTitle className="text-base font-bold text-gray-800">Notifications</CardTitle>
              <button onClick={() => router.push('?tab=notifications')} className="text-xs font-semibold text-[#005c42] hover:underline">View All</button>
            </CardHeader>
            <CardContent className="p-4 flex flex-col gap-4">
              {notifications.length === 0 ? (
                 <p className="text-xs text-gray-400 text-center py-4">No recent notifications</p>
              ) : notifications.map((n: any, i: number) => (
                <div key={i} className="flex items-start gap-3">
                  <div className={`p-1.5 rounded-full bg-blue-50 shrink-0`}>
                    <Bell className={`h-3.5 w-3.5 text-blue-500`} />
                  </div>
                  <div className="flex-1 flex justify-between items-center gap-2">
                    <p className="text-xs font-medium text-gray-800 leading-snug">{n.title}</p>
                    <span className="text-[10px] text-gray-400 shrink-0">New</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Today's Tasks */}
          <Card className="border border-gray-100 shadow-sm rounded-2xl">
            <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between border-b border-gray-50">
              <CardTitle className="text-base font-bold text-gray-800">Today's Tasks</CardTitle>
              <button onClick={() => router.push('?tab=surveys')} className="text-xs font-semibold text-[#005c42] hover:underline">View All</button>
            </CardHeader>
            <CardContent className="p-4 flex flex-col gap-3">
              {todaysTasks.length === 0 ? (
                 <p className="text-xs text-gray-400 text-center py-4">No tasks for today</p>
              ) : todaysTasks.map((t: any, i: number) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="h-4 w-4 rounded border border-gray-300 shrink-0 cursor-pointer hover:border-[#005c42] transition-colors" />
                  <p className="text-xs font-medium text-gray-700 flex-1 truncate">{t.title}</p>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded text-red-600 bg-red-50`}>{t.priority}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Site Visit Scheduler */}
          <Card className="border border-gray-100 shadow-sm rounded-2xl">
            <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between border-b border-gray-50">
              <CardTitle className="text-base font-bold text-gray-800">Scheduler</CardTitle>
              <button onClick={() => router.push('?tab=tours')} className="text-xs font-semibold text-[#005c42] hover:underline">View All</button>
            </CardHeader>
            <CardContent className="p-4 pt-4 flex flex-col">
              <div className="flex flex-col gap-3">
                {upcomingVisits.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-4">No upcoming visits</p>
                ) : upcomingVisits.map((v: any, i: number) => (
                  <div key={i} className="flex items-center text-[11px]">
                    <span className="w-14 text-gray-500 font-medium shrink-0">{v.time}</span>
                    <div className="flex-1 flex items-center justify-between ml-2 min-w-0">
                      <span className="font-bold text-gray-800 truncate mr-2">{v.name}</span>
                      <span className="text-gray-500 truncate mr-2">{v.loc}</span>
                      <div className={`h-1.5 w-1.5 shrink-0 rounded-full bg-green-500`} />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>



        </div>
      </div>

      {/* ─── Bottom Row: Property Trust Score System ─── */}
      <Card className="border border-gray-100 shadow-sm rounded-2xl bg-white mt-2 overflow-hidden">
        <div className="flex flex-col xl:flex-row items-center gap-4 xl:gap-8 p-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="p-2 bg-[#f4fbf7] rounded-lg">
              <Shield className="h-6 w-6 text-[#00a85a]" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-gray-900">Property Trust Score</h3>
              <a href="#" className="text-[10px] font-semibold text-[#005c42] hover:underline flex items-center mt-0.5">
                Manage Weights <ArrowRight className="ml-1 h-3 w-3" />
              </a>
            </div>
          </div>
          
          <div className="flex-1 w-full overflow-x-auto pb-2 xl:pb-0 hide-scrollbar">
            <div className="flex items-center justify-between min-w-[700px] gap-2 px-2">
              {[
                { num: '1', title: 'Ownership', score: '92/100', icon: Shield },
                { num: '2', title: 'Document', score: '88/100', icon: FileText },
                { num: '3', title: 'Legal', score: '85/100', icon: Landmark },
                { num: '4', title: 'Ground', score: '90/100', icon: MapPin },
                { num: '5', title: 'Market', score: '80/100', icon: TrendingUp },
              ].map((step, i) => (
                <React.Fragment key={i}>
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-full bg-[#f4fbf7] border border-[#a3e4c4] text-[#005c42] flex items-center justify-center text-[10px] font-bold shrink-0">
                      <step.icon className="h-3 w-3" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-medium text-gray-500 whitespace-nowrap">{step.num}. {step.title}</span>
                      <span className="text-xs font-bold text-[#00a85a]">{step.score}</span>
                    </div>
                  </div>
                  {i < 4 && <ArrowRight className="h-3 w-3 text-gray-300 shrink-0 mx-2" />}
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 border-t xl:border-t-0 xl:border-l border-gray-100 pt-3 xl:pt-0 xl:pl-6 w-full xl:w-auto justify-between xl:justify-start">
            <div className="h-10 w-10 flex items-center justify-center bg-orange-50 rounded-xl relative overflow-hidden shrink-0 border border-orange-100">
               <Shield className="h-6 w-6 text-[#f29900] absolute" />
               <CheckCircle2 className="h-3 w-3 text-white absolute" style={{ bottom: '10px', right: '14px' }} />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-medium text-gray-500 text-right xl:text-left">Avg Score</span>
              <span className="text-sm font-bold text-gray-900 text-right xl:text-left">87<span className="text-[10px] font-normal text-gray-500">/100</span></span>
            </div>
          </div>
        </div>
      </Card>

    </div>
  );
}
