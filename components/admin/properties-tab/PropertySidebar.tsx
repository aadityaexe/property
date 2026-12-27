import React from 'react';
import { X, MapPin, User, CalendarClock, Edit, Trash2, CheckCircle, UploadCloud, FileText, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

export function PropertySidebar({
  selectedProperty,
  setSelectedProperty,
  statusLabel,
  statusCls,
  formatINR,
  setEditingProperty,
  setShowModal,
  handleStatusChange,
  handleDelete,
  setShowVisitModal,
  setShowDocModal,
  setShowAllDocsModal,
  setShowNoteModal
}: any) {
  const router = useRouter();
  
  if (!selectedProperty) {
    return (
      <div className="absolute right-0 top-0 bottom-0 w-full sm:w-[340px] bg-white border-l border-gray-100 transition-transform duration-300 transform translate-x-full flex flex-col z-10"></div>
    );
  }
  
  return (
    
        <div 
          className={`absolute right-0 top-0 bottom-0 w-full sm:w-[340px] bg-white border-l border-gray-100 transition-transform duration-300 transform flex flex-col z-10 ${
            selectedProperty ? 'translate-x-0 shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)]' : 'translate-x-full'
          }`}
        >
          {selectedProperty && (
            <>
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
                <h3 className="text-base font-bold text-gray-900">Property Overview</h3>
                <button onClick={() => setSelectedProperty(null)} className="p-1 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                
                {/* Image & Main Info */}
                <div>
                  <div className="relative h-40 w-full rounded-xl overflow-hidden bg-gray-100 mb-3">
                    {selectedProperty.imageUrl ? (
                      <img src={selectedProperty.imageUrl} alt={selectedProperty.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full bg-gray-200 flex items-center justify-center">
                        <svg className="h-8 w-8 text-gray-400" fill="currentColor" viewBox="0 0 24 24"><path d="M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-4.86 8.86l-3 3.87L9 13.14 6 17h12l-3.86-5.14z"/></svg>
                      </div>
                    )}
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase bg-[#004733]/80 text-white backdrop-blur-sm">
                      {statusLabel(selectedProperty.status)}
                    </div>
                    <div className="absolute top-2 right-2 h-7 w-7 rounded-full bg-white/90 flex items-center justify-center text-gray-600 shadow-sm backdrop-blur-sm cursor-pointer hover:bg-white hover:text-red-500 transition-colors">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
                    </div>
                    <div className="absolute bottom-2 left-2 bg-black/60 text-white text-[10px] px-2 py-1 rounded flex items-center gap-1 backdrop-blur-sm">
                      <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                      1 / 6
                    </div>
                  </div>

                  <h2 className="text-lg font-bold text-gray-900 leading-tight">{selectedProperty.title}</h2>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-xs text-gray-500 font-medium">{selectedProperty.displayId}</p>
                  </div>
                </div>

                {/* Details List */}
                <div className="space-y-3 border-t border-gray-100 pt-4">
                  {[
                    { icon: <MapPin className="h-3.5 w-3.5" />, label: 'Location', value: selectedProperty.location },
                    { icon: <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16v16H4zM4 9h16M9 4v16"/></svg>, label: 'Area', value: `${selectedProperty.area || 1000} Sq.ft` },
                    { icon: <User className="h-3.5 w-3.5" />, label: 'Owner', value: selectedProperty.owner ? `${selectedProperty.owner.firstName || ''} ${selectedProperty.owner.lastName || ''}`.trim() || selectedProperty.owner.email : 'Admin' },
                    { icon: <span className="font-bold text-xs">₹</span>, label: 'Price', value: formatINR(selectedProperty.price) },
                    { icon: <CalendarClock className="h-3.5 w-3.5" />, label: 'Added On', value: new Date(selectedProperty.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-gray-500">
                        {item.icon}
                        <span>{item.label}</span>
                      </div>
                      <span className="font-semibold text-gray-900">{item.value}</span>
                    </div>
                  ))}
                  
                  <div className="flex items-center justify-between text-sm pt-1">
                    <div className="flex items-center gap-2 text-gray-500">
                      <User className="h-3.5 w-3.5" />
                      <span>Assigned To</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-gray-50 pr-2 rounded-full overflow-hidden border border-gray-200">
                      <div className="h-6 w-6 bg-[#004733] text-white flex items-center justify-center text-[10px] font-bold">AR</div>
                      <span className="font-semibold text-xs text-gray-900">Aman Raj</span>
                    </div>
                  </div>
                </div>

                <Button className="w-full bg-[#004733] hover:bg-[#003324] text-white shadow-sm mt-2" onClick={() => router.push(`/dashboard/admin/properties/${selectedProperty.id}`)}>
                  View Full Details
                </Button>

                
                {/* Quick Actions */}
                <div className="border-t border-gray-100 pt-4">
                  <h4 className="text-sm font-bold text-gray-900 mb-3">Quick Actions</h4>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { icon: Edit, label: 'Edit Property', onClick: () => { setEditingProperty(selectedProperty); setShowModal(true); } },
                      { icon: UploadCloud, label: 'Upload Docs', onClick: () => setShowDocModal(true) },
                      { icon: FileText, label: 'Add Note', onClick: () => setShowNoteModal(true) },
                      { icon: Calendar, label: 'Schedule Visit', onClick: () => setShowVisitModal(true) },
                    ].map((action, i) => (
                      <button key={i} onClick={action.onClick} className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-lg border border-gray-100 bg-white hover:bg-gray-50 hover:border-gray-200 transition-all text-gray-600 group">
                        <action.icon className="h-4 w-4 group-hover:text-[#004733]" />
                        <span className="text-[9px] font-semibold text-center leading-tight">{action.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Documents */}
                <div className="border-t border-gray-100 pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-bold text-gray-900">Documents ({selectedProperty.documents?.length || 0})</h4>
                    <span className="text-xs text-[#004733] font-semibold cursor-pointer hover:underline" onClick={() => setShowAllDocsModal(true)}>View All</span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {selectedProperty.documents && selectedProperty.documents.length > 0 ? (
                      selectedProperty.documents.slice(0, 4).map((doc: any, i: number) => (
                        <a key={i} href={doc.id ? `/api/v1/documents/${doc.id}/download?redirect=1` : (doc.url || '#')} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-2 rounded-lg border border-gray-100 bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer group">
                          <div className="flex items-center gap-2.5 overflow-hidden">
                            <div className={`p-1.5 rounded-md shrink-0 ${doc.status === 'verified' ? 'bg-[#e6f4ea] text-[#1e8e3e]' : 'bg-orange-50 text-orange-500'}`}>
                              <FileText className="h-4 w-4" />
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="text-[11px] font-bold text-gray-900 truncate">{doc.title || doc.type || 'Document'}</span>
                              <span className={`text-[9px] font-semibold ${doc.status === 'verified' ? 'text-[#1e8e3e]' : 'text-[#f29900]'}`}>{doc.status === 'verified' ? 'Verified' : 'Pending'}</span>
                            </div>
                          </div>
                          <svg className="h-3.5 w-3.5 text-gray-400 group-hover:text-gray-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
                        </a>
                      ))
                    ) : (
                      <p className="text-xs text-gray-500">No documents uploaded yet.</p>
                    )}
                  </div>
                </div>

                {/* Notes & Activity */}
                <div className="border-t border-gray-100 pt-4 pb-2">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-bold text-gray-900">Notes & Activity</h4>
                    <span className="text-xs text-[#004733] font-semibold cursor-pointer hover:underline">View All</span>
                  </div>
                  <div className="flex flex-col gap-3">
                    {selectedProperty.notes && selectedProperty.notes.length > 0 ? (
                      selectedProperty.notes.map((note: any, i: number) => (
                        <div key={i} className="flex items-start gap-3">
                          <div className="mt-0.5 h-6 w-6 rounded-full bg-[#e6f4ea] flex items-center justify-center shrink-0">
                            <CheckCircle className="h-3 w-3 text-[#1e8e3e]" />
                          </div>
                          <div className="flex-1">
                            <p className="text-xs font-semibold text-gray-900 leading-tight">{note.content}</p>
                            <p className="text-[10px] text-gray-500 mt-0.5">by {note.author?.firstName || 'Admin'} {note.author?.lastName || ''}</p>
                          </div>
                          <span className="text-[10px] text-gray-400 shrink-0">{new Date(note.createdAt).toLocaleDateString()}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-gray-500">No notes added yet.</p>
                    )}
                  </div>
                </div>

              </div>
            </>
          )}
        </div>
  );
}
