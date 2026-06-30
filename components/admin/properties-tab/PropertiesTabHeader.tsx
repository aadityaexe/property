import React, { useState, useEffect } from 'react';
import { Plus, Download, Search, List, Grid, Home, CheckCircle, Pause, Verified } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function PropertiesTabHeader({
  statCards,
  status,
  setStatus,
  exportCSV,
  search,
  setSearch,
  typeFilter,
  setTypeFilter,
  locationFilter,
  setLocationFilter,
  viewMode,
  setViewMode
}: any) {
  const [locations, setLocations] = useState<string[]>([]);

  useEffect(() => {
    async function fetchLocations() {
      try {
        const res = await fetch('/api/v1/properties/locations');
        if (res.ok) {
          const data = await res.json();
          setLocations(data);
        }
      } catch (err) {
        console.error('Failed to fetch locations', err);
      }
    }
    fetchLocations();
  }, []);

  return (
    <>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Properties Management</h1>
          <p className="text-sm text-gray-500 mt-1">Manage listings, approve properties, and monitor statuses.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-gray-100 p-0.5 rounded-lg border border-gray-200">
            <Button variant="ghost" size="icon" className={`h-8 w-8 rounded-md ${viewMode === 'table' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`} onClick={() => setViewMode('table')}>
              <List className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className={`h-8 w-8 rounded-md ${viewMode === 'grid' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`} onClick={() => setViewMode('grid')}>
              <Grid className="h-4 w-4" />
            </Button>
          </div>
          <Button variant="outline" className="h-9 gap-2 text-gray-600 bg-white" onClick={exportCSV}>
            <Download className="h-4 w-4" /> Export CSV
          </Button>
          <Button className="h-9 gap-2 bg-[#004733] hover:bg-[#003324] text-white">
            <Plus className="h-4 w-4" /> Add Property
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {statCards.map((stat: any, i: number) => (
          <div key={i} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-between">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-semibold text-gray-500">{stat.label}</span>
              <div className={`h-6 w-6 rounded flex items-center justify-center ${stat.iconBg}`}>
                {stat.icon === 'home' ? <Home className={`h-3.5 w-3.5 ${stat.iconColor}`} /> :
                 stat.icon === 'list' ? <List className={`h-3.5 w-3.5 ${stat.iconColor}`} /> :
                 stat.icon === 'check' ? <CheckCircle className={`h-3.5 w-3.5 ${stat.iconColor}`} /> :
                 stat.icon === 'pause' ? <Pause className={`h-3.5 w-3.5 ${stat.iconColor}`} /> :
                 <Verified className={`h-3.5 w-3.5 ${stat.iconColor}`} />}
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 leading-tight">{stat.value}</h3>
              <p className={`text-[10px] mt-1 font-medium ${stat.trendUp ? 'text-green-600' : 'text-red-600'}`}>
                {stat.trend}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input 
            placeholder="Search by ID, title, or owner..." 
            className="pl-9 h-10 bg-gray-50/50 border-gray-200"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex gap-2">
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-[140px] h-10 bg-gray-50/50 border-gray-200 text-sm">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="under_verification">Pending</SelectItem>
              <SelectItem value="sold">Sold</SelectItem>
              <SelectItem value="on_hold">On Hold</SelectItem>
            </SelectContent>
          </Select>

          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[130px] h-10 bg-gray-50/50 border-gray-200 text-sm">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="apartment">Apartment</SelectItem>
              <SelectItem value="plot">Plot</SelectItem>
              <SelectItem value="villa">Villa</SelectItem>
              <SelectItem value="commercial">Commercial</SelectItem>
            </SelectContent>
          </Select>

          <Select value={locationFilter} onValueChange={setLocationFilter}>
            <SelectTrigger className="w-[130px] h-10 bg-gray-50/50 border-gray-200 text-sm">
              <SelectValue placeholder="Location" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Locations</SelectItem>
              {locations.map((loc) => (
                <SelectItem key={loc} value={loc}>
                  {loc.charAt(0).toUpperCase() + loc.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </>
  );
}
