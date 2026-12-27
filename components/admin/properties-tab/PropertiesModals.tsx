import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { PropertyFormModal } from '../PropertyFormModal';

export function PropertiesModals({
  showModal,
  setShowModal,
  editingProperty,
  selectedProperty,
  setSelectedProperty,
  loadProperties,
  showNoteModal,
  setShowNoteModal,
  noteContent,
  setNoteContent,
  handleAddNote,
  showDocModal,
  setShowDocModal,
  setDocFile,
  handleUploadDoc,
  showVisitModal,
  setShowVisitModal,
  handleScheduleVisit,
  docTitle,
  setDocTitle,
  visitDate,
  setVisitDate,
  visitTime,
  setVisitTime,
  showAllDocsModal,
  setShowAllDocsModal
}: any) {
  return (
    <>
      <PropertyFormModal 
        open={showModal} 
        onOpenChange={setShowModal} 
        property={editingProperty} 
        onSuccess={() => {
          loadProperties();
          if (editingProperty && selectedProperty?.id === editingProperty.id) {
            // Need to reload selected property data, setting to null closes panel
            setSelectedProperty(null); 
          }
        }} 
      />

      <Dialog open={showNoteModal} onOpenChange={setShowNoteModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Note for Property</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <textarea
              className="w-full p-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#004733]"
              rows={4}
              placeholder="Enter your administrative note here..."
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNoteModal(false)}>Cancel</Button>
            <Button className="bg-[#004733] hover:bg-[#003324] text-white" onClick={handleAddNote}>Save Note</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <Dialog open={showDocModal} onOpenChange={setShowDocModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Document</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Input type="text" placeholder="Document Title (e.g. Sale Deed)" value={docTitle} onChange={(e) => setDocTitle(e.target.value)} />
            <Input type="file" onChange={(e) => setDocFile(e.target.files?.[0] || null)} />
            <p className="text-xs text-gray-500">Allowed formats: PDF, JPG, PNG.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDocModal(false)}>Cancel</Button>
            <Button className="bg-[#004733] hover:bg-[#003324] text-white" onClick={handleUploadDoc}>Upload</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showVisitModal} onOpenChange={setShowVisitModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule Visit</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold">Date</label>
              <Input type="date" value={visitDate} onChange={(e) => setVisitDate(e.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold">Time</label>
              <Input type="time" value={visitTime} onChange={(e) => setVisitTime(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowVisitModal(false)}>Cancel</Button>
            <Button className="bg-[#004733] hover:bg-[#003324] text-white" onClick={handleScheduleVisit}>Schedule</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* All Documents Modal */}
      <Dialog open={showAllDocsModal} onOpenChange={setShowAllDocsModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>All Documents</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2 flex-1 overflow-y-auto">
            {selectedProperty?.documents && selectedProperty.documents.length > 0 ? (
              <div className="grid gap-3">
                {selectedProperty.documents.map((doc: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${doc.status === 'verified' ? 'bg-[#e6f4ea] text-[#1e8e3e]' : 'bg-orange-50 text-orange-500'}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/></svg>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{doc.title || doc.type || 'Document'}</p>
                        <p className="text-xs text-gray-500">{new Date(doc.createdAt).toLocaleDateString()} • {doc.status === 'verified' ? 'Verified' : 'Pending'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <a href={`/api/v1/documents/${doc.id}/download?redirect=1`} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 text-xs font-semibold text-[#004733] border border-[#004733] rounded-md hover:bg-[#e6f4ea] transition-colors">View</a>
                      <a href={`/api/v1/documents/${doc.id}/download?redirect=1`} download className="px-3 py-1.5 text-xs font-semibold text-white bg-[#004733] rounded-md hover:bg-[#003324] transition-colors">Download</a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500 text-sm">No documents uploaded for this property yet.</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
