const fs = require('fs');
let content = fs.readFileSync('components/admin/properties-tab/PropertySidebar.tsx', 'utf8');

// I will re-inject the sections cleanly.
const regexToReplace = /\{\/\* Quick Actions \*\/\}([\s\S]*?)<\/div>\n              <\/>\n          \)}/g;

const newContent = `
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
                    <span className="text-xs text-[#004733] font-semibold cursor-pointer hover:underline">View All</span>
                  </div>
                  <div className="flex flex-wrap gap-4 px-2">
                    {selectedProperty.documents && selectedProperty.documents.length > 0 ? (
                      selectedProperty.documents.map((doc: any, i: number) => (
                        <a key={i} href={doc.url || '#'} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity">
                          <FileText className={\`h-5 w-5 \${doc.status === 'verified' ? 'text-[#004733]' : 'text-gray-300'}\`} />
                          <span className="text-[9px] font-semibold text-gray-700">{doc.title || doc.type || 'Document'}</span>
                          <span className={\`text-[8px] font-bold \${doc.status === 'verified' ? 'text-[#1e8e3e]' : 'text-[#f29900]'}\`}>{doc.status === 'verified' ? 'Verified' : 'Pending'}</span>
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
          )}`;

let newFile = content.replace(/\{\/\* Quick Actions \*\/\}[\s\S]*?<\/>\s*\)}/, newContent);
fs.writeFileSync('components/admin/properties-tab/PropertySidebar.tsx', newFile);
