'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { RefreshCw, Users, Briefcase, IndianRupee, MapPin } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

function formatINR(value: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
}

export function PerformanceTab() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/admin/performance');
      if (res.ok) {
        const json = await res.json();
        setData(json.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading && !data) {
    return (
      <div className="w-full h-96 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 border-4 border-[#005c42] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-gray-500">Loading performance data...</p>
        </div>
      </div>
    );
  }

  const stats = data?.stats || { totalAgents: 0, totalCommission: 0, totalDeals: 0, totalLeads: 0 };
  const agents = data?.agents || [];
  const chartData = data?.chartData || [];

  return (
    <div className="space-y-6 animate-fade-in p-1 lg:p-4 bg-[#f8fcf9] min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Agent Performance</h2>
          <p className="text-sm text-gray-500">Monitor overall team performance and individual agent metrics.</p>
        </div>
        <Button onClick={loadData} variant="outline" className="h-10 bg-white border-gray-200 text-gray-700 rounded-xl" disabled={loading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border border-gray-100 shadow-sm rounded-2xl">
          <CardContent className="p-5 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-gray-500 mb-1">
              <Users className="h-4 w-4" /> <span className="text-xs font-semibold uppercase">Total Agents</span>
            </div>
            <span className="text-2xl font-bold text-gray-900">{stats.totalAgents}</span>
          </CardContent>
        </Card>
        <Card className="border border-gray-100 shadow-sm rounded-2xl">
          <CardContent className="p-5 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-[#1a73e8] mb-1">
              <Briefcase className="h-4 w-4" /> <span className="text-xs font-semibold uppercase">Deals Closed</span>
            </div>
            <span className="text-2xl font-bold text-gray-900">{stats.totalDeals}</span>
          </CardContent>
        </Card>
        <Card className="border border-gray-100 shadow-sm rounded-2xl">
          <CardContent className="p-5 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-[#f29900] mb-1">
              <MapPin className="h-4 w-4" /> <span className="text-xs font-semibold uppercase">Total Leads</span>
            </div>
            <span className="text-2xl font-bold text-gray-900">{stats.totalLeads}</span>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border border-gray-100 shadow-sm rounded-2xl flex flex-col">
          <CardHeader className="p-4 border-b border-gray-50">
            <CardTitle className="text-base font-bold text-gray-800">Top Performers</CardTitle>
          </CardHeader>
          <CardContent className="p-0 flex-1 overflow-y-auto max-h-[350px]">
            {agents.slice(0, 5).map((agent: any, i: number) => (
              <div key={i} className="p-4 flex items-center justify-between border-b border-gray-50 last:border-none hover:bg-gray-50">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 border border-gray-100 bg-gray-50 text-gray-600 font-bold">
                    <AvatarFallback>{agent.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-gray-900">{agent.name}</span>
                    <span className="text-xs text-gray-500">{agent.deals} Deals Closed</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-[#1a73e8]">{agent.deals} Deals</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="border border-gray-100 shadow-sm rounded-2xl overflow-hidden">
        <CardHeader className="p-4 border-b border-gray-50">
          <CardTitle className="text-base font-bold text-gray-800">Detailed Agent Metrics</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <Table className="w-full text-sm">
            <TableHeader className="bg-gray-50/50">
              <TableRow className="border-none">
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Agent Name</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4">Contact</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4 text-right">Assigned Leads</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4 text-right">Site Visits</TableHead>
                <TableHead className="font-semibold text-gray-500 py-3 px-4 text-right">Deals Closed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {agents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-gray-400">No agents found</TableCell>
                </TableRow>
              ) : (
                agents.map((agent: any, i: number) => (
                  <TableRow key={agent.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <TableCell className="py-3 px-4 font-bold text-gray-900">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6"><AvatarFallback className="text-[10px]">{agent.name[0]}</AvatarFallback></Avatar>
                        {agent.name}
                      </div>
                    </TableCell>
                    <TableCell className="py-3 px-4 text-gray-500">
                      <div className="flex flex-col">
                        <span className="text-xs">{agent.email}</span>
                        <span className="text-xs">{agent.phone}</span>
                      </div>
                    </TableCell>
                    <TableCell className="py-3 px-4 text-right font-medium text-gray-700">{agent.leads}</TableCell>
                    <TableCell className="py-3 px-4 text-right font-medium text-gray-700">{agent.visits}</TableCell>
                    <TableCell className="py-3 px-4 text-right font-bold text-[#1a73e8]">{agent.deals}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
