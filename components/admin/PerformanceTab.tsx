'use client';

import React, { useEffect, useState } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { RefreshCw, Users, Briefcase, MapPin, Search, X, User, Phone, Mail, Activity, Target } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import { TableSkeleton, CardSkeleton } from '@/components/ui/skeleton-loaders';

export function PerformanceTab() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedItem, setSelectedItem] = useState<any | null>(null);

  const loadData = async (showLoading = true) => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/admin/performance');
      if (res.ok) {
        const json = await res.json();
        setData(json.data);
        if (selectedItem) {
          const updated = (json.data?.agents || []).find((i: any) => i.id === selectedItem.id);
          if (updated) setSelectedItem(updated);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const stats = data?.stats || { totalAgents: 0, totalCommission: 0, totalDeals: 0, totalLeads: 0 };
  const agents = data?.agents || [];
  
  const filteredAgents = agents.filter((a: any) => 
    a.name?.toLowerCase().includes(search.toLowerCase()) ||
    a.email?.toLowerCase().includes(search.toLowerCase())
  );

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredAgents.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(filteredAgents.map((i: any) => i.id)));
  };

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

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

  return (
    <div className="flex h-full w-full max-w-full flex-col min-w-0 gap-6 p-1 pb-10">
      
      {/* ─── Top Header ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Agent Performance</h1>
          <p className="text-sm text-gray-500 mt-1">Monitor overall team performance and individual agent metrics.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="border-gray-200 text-gray-700 bg-white shadow-sm" onClick={() => loadData()} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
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

      {/* ─── Main Content Area (Table + Sidebar) ─── */}
      <div className="flex flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative min-h-[500px]">
        
        {/* ─── Table Section ─── */}
        <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ${selectedItem ? 'lg:mr-[400px]' : ''}`}>
          
          {/* Search Bar */}
          <div className="p-3 flex flex-wrap items-center gap-3 bg-white border-b border-gray-100">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search agents by name or email..."
                className="pl-9 h-9 bg-white border-gray-200 text-sm shadow-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <Table>
              <TableHeader className="bg-white hover:bg-white border-y border-gray-100">
                <TableRow className="hover:bg-white">
                  
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Agent Name</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Contact</TableHead>
                  <TableHead className="py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Assigned Leads</TableHead>
                  <TableHead className="py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Site Visits</TableHead>
                  <TableHead className="py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Deals Closed</TableHead>
                  <TableHead className="py-3 text-right pr-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading && agents.length === 0 ? (
                  <TableSkeleton columns={7} />
                ) : filteredAgents.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="h-32 text-center text-gray-500">No agents found.</TableCell></TableRow>
                ) : filteredAgents.map((agent: any) => {
                  const isSelected = selectedIds.has(agent.id)
                  const isPanelOpenForThis = selectedItem?.id === agent.id

                  return (
                    <TableRow 
                      key={agent.id} 
                      className={`cursor-pointer transition-colors hover:bg-gray-50 ${isSelected || isPanelOpenForThis ? 'bg-gray-50' : ''}`}
                      onClick={() => setSelectedItem(agent)}
                    >
                      
                      <TableCell className="py-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8 border border-gray-100 bg-gray-50 text-gray-600 font-bold">
                            <AvatarFallback>{agent.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <span className="font-bold text-sm text-gray-900 leading-tight truncate">{agent.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex flex-col">
                          <span className="text-xs text-gray-500">{agent.email}</span>
                          <span className="text-xs text-gray-500">{agent.phone}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4 text-right font-medium text-gray-700">{agent.leads}</TableCell>
                      <TableCell className="py-4 text-right font-medium text-gray-700">{agent.visits}</TableCell>
                      <TableCell className="py-4 text-right font-bold text-[#1a73e8]">{agent.deals}</TableCell>
                      <TableCell className="py-4 pr-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-900">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setSelectedItem(agent)}>View Details</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden flex flex-col space-y-3 p-3 bg-gray-50/50">
            {loading && agents.length === 0 ? (
              <CardSkeleton />
            ) : filteredAgents.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No agents found.</div>
            ) : filteredAgents.map((agent: any) => {
              const isSelected = selectedIds.has(agent.id);
              const isPanelOpenForThis = selectedItem?.id === agent.id;
              
              return (
                <div 
                  key={agent.id} 
                  onClick={() => setSelectedItem(agent)} 
                  className={`bg-white p-4 rounded-xl shadow-sm border ${isPanelOpenForThis ? 'border-[#005c42] ring-1 ring-[#005c42]' : 'border-gray-200'} flex flex-col gap-3 cursor-pointer`}
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex gap-3">
                      
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border border-gray-100 bg-gray-50 text-gray-600 font-bold shrink-0">
                          <AvatarFallback>{agent.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="font-bold text-sm text-gray-900 leading-tight">{agent.name}</span>
                          <span className="text-[11px] text-gray-500 mt-0.5">{agent.email}</span>
                          <span className="text-[11px] text-gray-500">{agent.phone}</span>
                        </div>
                      </div>
                    </div>
                    <div onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 text-gray-400 hover:text-gray-900">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setSelectedItem(agent)}>View Details</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-2 pt-3 border-t border-gray-100">
                    <div className="flex flex-col items-center flex-1 border-r border-gray-100">
                      <span className="text-xs text-gray-500 mb-1">Leads</span>
                      <span className="font-semibold text-gray-800">{agent.leads}</span>
                    </div>
                    <div className="flex flex-col items-center flex-1 border-r border-gray-100">
                      <span className="text-xs text-gray-500 mb-1">Visits</span>
                      <span className="font-semibold text-gray-800">{agent.visits}</span>
                    </div>
                    <div className="flex flex-col items-center flex-1">
                      <span className="text-xs text-[#1a73e8] mb-1 font-medium">Deals</span>
                      <span className="font-bold text-[#1a73e8]">{agent.deals}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
            <span className="text-xs text-gray-500">
              Showing {filteredAgents.length} agent(s)
            </span>
          </div>

        </div>

        {/* ─── Right Sidebar: Agent Details ─── */}
        <div 
          className={`absolute right-0 top-0 bottom-0 w-full sm:w-[400px] bg-white border-l border-gray-100 transition-transform duration-300 transform flex flex-col z-10 ${
            selectedItem ? 'translate-x-0 shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)]' : 'translate-x-full'
          }`}
        >
          {selectedItem && (
            <>
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                <h3 className="text-base font-bold text-gray-900">Agent Details</h3>
                <div className="flex items-center gap-1">
                  <button onClick={() => setSelectedItem(null)} className="p-1 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                
                {/* Agent Profile Overview */}
                <div className="flex items-center gap-4 pb-4 border-b border-gray-100">
                  <Avatar className="h-16 w-16 border-2 border-white shadow-sm bg-[#005c42] text-white">
                    <AvatarFallback className="text-xl font-bold bg-[#005c42] text-white">{selectedItem.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{selectedItem.name}</h2>
                    <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                      <Target className="h-3.5 w-3.5" /> Agent
                    </p>
                  </div>
                </div>

                {/* Contact Info Blocks */}
                <div className="space-y-4">
                  
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                      <User className="h-3.5 w-3.5" />
                      Contact Information
                    </h4>
                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 space-y-2">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-gray-400" />
                        <span className="text-sm font-medium text-gray-900">{selectedItem.email || 'N/A'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-gray-400" />
                        <span className="text-sm font-medium text-gray-900">{selectedItem.phone || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                      <Activity className="h-3.5 w-3.5" />
                      Performance Metrics
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 flex flex-col justify-center items-center text-center gap-1">
                        <span className="text-xs text-gray-500 font-semibold uppercase">Assigned Leads</span>
                        <span className="text-xl font-bold text-gray-900">{selectedItem.leads}</span>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 flex flex-col justify-center items-center text-center gap-1">
                        <span className="text-xs text-gray-500 font-semibold uppercase">Site Visits</span>
                        <span className="text-xl font-bold text-[#f29900]">{selectedItem.visits}</span>
                      </div>
                      <div className="bg-[#e8f0fe] p-3 rounded-xl border border-[#c6dafe] col-span-2 flex flex-col justify-center items-center text-center gap-1">
                        <span className="text-xs text-[#1a73e8] font-bold uppercase tracking-widest">Deals Closed</span>
                        <span className="text-3xl font-black text-[#1a73e8]">{selectedItem.deals}</span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
