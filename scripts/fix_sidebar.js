const fs = require('fs');
let content = fs.readFileSync('components/admin/properties-tab/PropertySidebar.tsx', 'utf8');

// Replace Documents UI
const docsRegex = /<div className="flex justify-between items-center px-2">[\s\S]*?(?=<\/div>\n                <\/div>\n\n                {\/\* Recent Activity \*\/})/;
const docsReplacement = `<div className="flex flex-wrap gap-4 px-2">
                    {selectedProperty.documents && selectedProperty.documents.length > 0 ? (
                      selectedProperty.documents.map((doc: any, i: number) => (
                        <div key={i} className="flex flex-col items-center gap-1">
                          <FileText className={\`h-5 w-5 \${doc.status === 'verified' ? 'text-[#004733]' : 'text-gray-300'}\`} />
                          <span className="text-[9px] font-semibold text-gray-700">{doc.title || doc.type || 'Document'}</span>
                          <span className={\`text-[8px] font-bold \${doc.status === 'verified' ? 'text-[#1e8e3e]' : 'text-[#f29900]'}\`}>{doc.status === 'verified' ? 'Verified' : 'Pending'}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-gray-500">No documents uploaded yet.</p>
                    )}
                  </div>\n`;
content = content.replace(docsRegex, docsReplacement);

// Replace Recent Activity with Notes
const activityRegex = /<div className="flex items-start gap-3">[\s\S]*?(?=<\/div>\n                <\/div>\n\n              <\/div>)/;
const activityReplacement = `<div className="flex flex-col gap-3">
                    {selectedProperty.notes && selectedProperty.notes.length > 0 ? (
                      selectedProperty.notes.map((note: any, i: number) => (
                        <div key={i} className="flex items-start gap-3">
                          <div className="mt-0.5 h-6 w-6 rounded-full bg-[#e6f4ea] flex items-center justify-center shrink-0">
                            <CheckCircle className="h-3 w-3 text-[#1e8e3e]" />
                          </div>
                          <div className="flex-1">
                            <p className="text-xs font-semibold text-gray-900 leading-tight">{note.content}</p>
                            <p className="text-[10px] text-gray-500 mt-0.5">by {note.author?.firstName || ''} {note.author?.lastName || ''}</p>
                          </div>
                          <span className="text-[10px] text-gray-400 shrink-0">{new Date(note.createdAt).toLocaleDateString()}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-gray-500">No notes added yet.</p>
                    )}
                  </div>\n`;
content = content.replace(activityRegex, activityReplacement);

// Also replace the header for 'Documents (3/6 Verified)' with dynamic one
content = content.replace(
  '<h4 className="text-sm font-bold text-gray-900">Documents (3/6 Verified)</h4>',
  '<h4 className="text-sm font-bold text-gray-900">Documents ({selectedProperty.documents?.length || 0})</h4>'
);

// Also replace the header for 'Recent Activity' to 'Notes & Activity'
content = content.replace(
  '<h4 className="text-sm font-bold text-gray-900">Recent Activity</h4>',
  '<h4 className="text-sm font-bold text-gray-900">Notes & Activity</h4>'
);

fs.writeFileSync('components/admin/properties-tab/PropertySidebar.tsx', content);
