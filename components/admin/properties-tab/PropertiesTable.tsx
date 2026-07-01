import React from 'react';
import { MapPin, User, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { TableSkeleton, CardSkeleton } from '@/components/ui/skeleton-loaders';
import { useRouter } from 'next/navigation';

export function PropertiesTable({
  properties,
  loading,
  page,
  setPage,
  pageSize,
  setPageSize,
  total,
  selectedIds,
  selectedProperty,
  setSelectedProperty,
  setEditingProperty,
  setShowModal,
  handleStatusChange,
  handleDelete,
  formatINR,
  statusCls,
  statusLabel,
  typeCls,
  viewMode = 'grid'
}: any) {
  const router = useRouter();

  return (
    <>
      {viewMode === 'table' ? (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto w-full">
            <Table>
              <TableHeader className="bg-white hover:bg-white border-y border-gray-100">
                <TableRow className="hover:bg-white">
                  
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Property Details</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Property ID</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Type</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Location</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Owner</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Price</TableHead>
                  <TableHead className="py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</TableHead>
                  <TableHead className="py-3 text-right pr-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableSkeleton columns={8} />
                ) : properties.length === 0 ? (
                  <TableRow><TableCell colSpan={8} className="h-32 text-center text-gray-500">No properties found.</TableCell></TableRow>
                ) : properties.map((p: any, index: number) => {
                  const isSelected = selectedIds.has(p.id);
                  const isPanelOpenForThis = selectedProperty?.id === p.id;
                  const displayId = `PBC-${p.listingType === 'apartment' ? 'APT' : p.listingType === 'plot' || p.listingType === 'land' ? 'LND' : 'VIL'}-2025-${String(index + 12).padStart(5, '0')}`;

                  return (
                    <TableRow 
                      key={p.id} 
                      className={`cursor-pointer transition-colors hover:bg-gray-50 ${isSelected || isPanelOpenForThis ? 'bg-gray-50' : ''}`}
                      onClick={() => setSelectedProperty({...p, displayId})}
                    >
                      
                      <TableCell className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-14 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                            {p.imageUrl ? (
                              <img src={p.imageUrl} alt={p.title} className="h-full w-full object-cover" />
                            ) : (
                              <div className="h-full w-full bg-gray-200 flex items-center justify-center">
                                <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 24 24"><path d="M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-4.86 8.86l-3 3.87L9 13.14 6 17h12l-3.86-5.14z"/></svg>
                              </div>
                            )}
                          </div>
                          <div className="flex flex-col max-w-[150px]">
                            <span className="text-sm font-semibold text-gray-900 truncate">{p.title}</span>
                            <span className="text-[11px] text-gray-500">{p.area || 1000} Sq.ft</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4 text-xs font-medium text-gray-600">{displayId}</TableCell>
                      <TableCell className="py-4">
                        <Badge variant="outline" className={`border-none px-2 py-1 text-[11px] capitalize font-medium ${typeCls(p.listingType)}`}>
                          {p.listingType}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-4 text-xs text-gray-600 truncate max-w-[120px]">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-gray-400" /> {p.location}
                        </div>
                      </TableCell>
                      <TableCell className="py-4 text-xs text-gray-900 font-medium">{p.owner ? `${p.owner.firstName || ''} ${p.owner.lastName || ''}`.trim() || p.owner.email : 'Admin'}</TableCell>
                      <TableCell className="py-4 text-sm font-semibold text-gray-900">{formatINR(p.price)}</TableCell>
                      <TableCell className="py-4">
                        <span className={`px-2.5 py-1 rounded-md text-[11px] font-semibold capitalize ${statusCls(p.status)}`}>
                          {statusLabel(p.status)}
                        </span>
                      </TableCell>
                      <TableCell className="py-4 pr-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-900">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => router.push(`/dashboard/admin/properties/${p.id}`)}>View Details</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => { setEditingProperty(p); setShowModal(true); }}>Edit Property</DropdownMenuItem>
                            {p.status !== 'approved' && p.status !== 'active' && <DropdownMenuItem onClick={() => handleStatusChange(p.id, 'approved')}>Approve / Activate</DropdownMenuItem>}
                            {p.status !== 'draft' && <DropdownMenuItem onClick={() => handleStatusChange(p.id, 'draft')}>Mark as Draft</DropdownMenuItem>}
                            {p.status !== 'sold' && <DropdownMenuItem onClick={() => handleStatusChange(p.id, 'sold')}>Mark as Sold</DropdownMenuItem>}
                            {p.status !== 'suspended' && <DropdownMenuItem onClick={() => handleStatusChange(p.id, 'suspended')}>Put On Hold</DropdownMenuItem>}
                            {p.status !== 'rejected' && <DropdownMenuItem onClick={() => handleStatusChange(p.id, 'rejected')}>Reject</DropdownMenuItem>}
                            <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(p.id)}>Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View (shown only on small screens when in 'table' mode) */}
          <div className="md:hidden flex flex-col space-y-3 p-3 bg-gray-50/50">
            {loading ? (
              <CardSkeleton />
            ) : properties.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No properties found.</div>
            ) : properties.map((p: any, index: number) => {
              const isSelected = selectedIds.has(p.id);
              const isPanelOpenForThis = selectedProperty?.id === p.id;
              const displayId = `PBC-${p.listingType === 'apartment' ? 'APT' : p.listingType === 'plot' || p.listingType === 'land' ? 'LND' : 'VIL'}-2025-${String(index + 12).padStart(5, '0')}`;
              
              return (
                <div 
                  key={p.id} 
                  onClick={() => setSelectedProperty({...p, displayId})} 
                  className={`bg-white p-4 rounded-xl shadow-sm border ${isPanelOpenForThis ? 'border-[#005c42] ring-1 ring-[#005c42]' : 'border-gray-200'} flex flex-col gap-3 cursor-pointer`}
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex gap-3">
                      
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-16 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                          {p.imageUrl ? (
                            <img src={p.imageUrl} alt={p.title} className="h-full w-full object-cover" />
                          ) : (
                            <div className="h-full w-full bg-gray-200 flex items-center justify-center">
                              <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 24 24"><path d="M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-4.86 8.86l-3 3.87L9 13.14 6 17h12l-3.86-5.14z"/></svg>
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-sm text-gray-900 leading-tight truncate max-w-[150px]">{p.title}</span>
                          <span className="text-[11px] text-gray-500 font-medium mt-0.5">{displayId}</span>
                        </div>
                      </div>
                    </div>
                    <div onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 text-gray-400 hover:text-gray-900">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => router.push(`/dashboard/admin/properties/${p.id}`)}>View Details</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => { setEditingProperty(p); setShowModal(true); }}>Edit Property</DropdownMenuItem>
                          {p.status !== 'approved' && p.status !== 'active' && <DropdownMenuItem onClick={() => handleStatusChange(p.id, 'approved')}>Approve / Activate</DropdownMenuItem>}
                          {p.status !== 'draft' && <DropdownMenuItem onClick={() => handleStatusChange(p.id, 'draft')}>Mark as Draft</DropdownMenuItem>}
                          {p.status !== 'sold' && <DropdownMenuItem onClick={() => handleStatusChange(p.id, 'sold')}>Mark as Sold</DropdownMenuItem>}
                          {p.status !== 'suspended' && <DropdownMenuItem onClick={() => handleStatusChange(p.id, 'suspended')}>Put On Hold</DropdownMenuItem>}
                          {p.status !== 'rejected' && <DropdownMenuItem onClick={() => handleStatusChange(p.id, 'rejected')}>Reject</DropdownMenuItem>}
                          <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(p.id)}>Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 pl-9 mt-1">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin className="h-4 w-4 shrink-0 text-gray-400" />
                      <span className="font-medium truncate">{p.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <User className="h-4 w-4 shrink-0 text-gray-400" />
                      <span className="font-medium truncate">{p.owner ? `${p.owner.firstName || ''} ${p.owner.lastName || ''}`.trim() || p.owner.email : 'Admin'}</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center justify-between mt-2 pt-3 border-t border-gray-100 gap-2 pl-9">
                    <div className="flex gap-2 items-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${statusCls(p.status)}`}>{statusLabel(p.status)}</span>
                      <Badge variant="outline" className={`border-none px-2 py-0.5 text-[10px] uppercase font-bold ${typeCls(p.listingType)}`}>{p.listingType}</Badge>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm font-bold text-gray-900">
                      {formatINR(p.price)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        /* Grid View (shown on all screens when in 'grid' mode) */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 p-4 bg-gray-50/50 overflow-y-auto">
          {loading ? (
            <CardSkeleton />
          ) : properties.length === 0 ? (
            <div className="col-span-full p-4 text-center text-gray-500">No properties found.</div>
          ) : properties.map((p: any, index: number) => {
            const isSelected = selectedIds.has(p.id);
            const isPanelOpenForThis = selectedProperty?.id === p.id;
            const displayId = `PBC-${p.listingType === 'apartment' ? 'APT' : p.listingType === 'plot' || p.listingType === 'land' ? 'LND' : 'VIL'}-2025-${String(index + 12).padStart(5, '0')}`;
            
            return (
              <div 
                key={p.id} 
                onClick={() => setSelectedProperty({...p, displayId})} 
                className={`bg-white p-4 rounded-xl shadow-sm border ${isPanelOpenForThis ? 'border-[#005c42] ring-1 ring-[#005c42]' : 'border-gray-200'} flex flex-col gap-3 cursor-pointer hover:shadow-md transition-shadow`}
              >
                <div className="relative h-40 w-full rounded-lg overflow-hidden bg-gray-100 mb-2">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full bg-gray-200 flex items-center justify-center">
                      <svg className="h-10 w-10 text-gray-400" fill="currentColor" viewBox="0 0 24 24"><path d="M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-4.86 8.86l-3 3.87L9 13.14 6 17h12l-3.86-5.14z"/></svg>
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    <Badge variant="outline" className={`border-none px-2 py-0.5 text-[10px] uppercase font-bold shadow-sm ${typeCls(p.listingType)}`}>{p.listingType}</Badge>
                  </div>
                  <div className="absolute top-2 left-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide shadow-sm ${statusCls(p.status)}`}>{statusLabel(p.status)}</span>
                  </div>
                </div>

                <div className="flex justify-between items-start gap-2">
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-sm text-gray-900 leading-tight truncate">{p.title}</span>
                    <span className="text-[11px] text-gray-500 font-medium mt-0.5">{displayId}</span>
                  </div>
                  <div onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 text-gray-400 hover:text-gray-900">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => router.push(`/dashboard/admin/properties/${p.id}`)}>View Details</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => { setEditingProperty(p); setShowModal(true); }}>Edit Property</DropdownMenuItem>
                        {p.status !== 'approved' && p.status !== 'active' && <DropdownMenuItem onClick={() => handleStatusChange(p.id, 'approved')}>Approve / Activate</DropdownMenuItem>}
                        {p.status !== 'draft' && <DropdownMenuItem onClick={() => handleStatusChange(p.id, 'draft')}>Mark as Draft</DropdownMenuItem>}
                        {p.status !== 'sold' && <DropdownMenuItem onClick={() => handleStatusChange(p.id, 'sold')}>Mark as Sold</DropdownMenuItem>}
                        {p.status !== 'suspended' && <DropdownMenuItem onClick={() => handleStatusChange(p.id, 'suspended')}>Put On Hold</DropdownMenuItem>}
                        {p.status !== 'rejected' && <DropdownMenuItem onClick={() => handleStatusChange(p.id, 'rejected')}>Reject</DropdownMenuItem>}
                        <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(p.id)}>Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                
                <div className="flex flex-col gap-1.5 mt-1">
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                    <span className="font-medium truncate">{p.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <User className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                    <span className="font-medium truncate">{p.owner ? `${p.owner.firstName || ''} ${p.owner.lastName || ''}`.trim() || p.owner.email : 'Admin'}</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between mt-1 pt-3 border-t border-gray-100">
                  <div className="text-[11px] font-medium text-gray-500">{p.area || 1000} Sq.ft</div>
                  <div className="text-sm font-bold text-[#004733]">
                    {formatINR(p.price)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Footer */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
            <span className="text-xs text-gray-500">
              Showing {total === 0 ? 0 : (page - 1) * pageSize + 1} to {Math.min(page * pageSize, total)} of {total} properties
            </span>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" className="h-8 w-8 p-0" disabled={page === 1} onClick={() => setPage((p: number) => p - 1)}>&lt;</Button>
              {Array.from({ length: Math.min(5, Math.ceil(total / pageSize)) }).map((_, i) => {
                const pageNum = i + 1;
                return (
                  <Button 
                    key={pageNum}
                    variant={page === pageNum ? "default" : "outline"}
                    size="sm" 
                    className={`h-8 w-8 p-0 ${page === pageNum ? 'bg-[#004733] text-white hover:bg-[#003324] border-none' : 'text-gray-600'}`}
                    onClick={() => setPage(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}
              {Math.ceil(total / pageSize) > 5 && <span className="px-2 text-gray-400">...</span>}
              {Math.ceil(total / pageSize) > 5 && (
                 <Button variant="outline" size="sm" className="h-8 w-8 p-0 text-gray-600" onClick={() => setPage(Math.ceil(total / pageSize))}>{Math.ceil(total / pageSize)}</Button>
              )}
              <Button variant="outline" size="sm" className="h-8 w-8 p-0" disabled={page * pageSize >= total} onClick={() => setPage((p: number) => p + 1)}>&gt;</Button>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Rows per page</span>
              <Select value={pageSize.toString()} onValueChange={(v) => { setPageSize(Number(v)); setPage(1); }}>
                <SelectTrigger className="h-8 w-16 text-xs bg-white"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="10">10</SelectItem><SelectItem value="20">20</SelectItem><SelectItem value="50">50</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
    </>
  );
}
