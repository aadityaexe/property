const fs = require('fs');
const path = require('path');

const srcFile = path.join(process.cwd(), 'components/admin/PropertiesTab.tsx');
const content = fs.readFileSync(srcFile, 'utf8');

const sidebarStartStr = '{/* ─── Right Sidebar: Property Overview ─── */}';
const modalsStartStr = '{/* ─── Modals ─── */}';

const sidebarStart = content.indexOf(sidebarStartStr);
const modalsStart = content.indexOf(modalsStartStr);

if (sidebarStart > -1 && modalsStart > -1) {
    let sidebarCode = content.substring(sidebarStart, modalsStart);
    sidebarCode = sidebarCode.trim();
    
    // Add imports and wrapping
    const finalSidebar = `
import React from 'react';
import { X, MapPin, User, CalendarClock, Eye, Edit, Trash2, CheckCircle, UploadCloud, FileText, Calendar, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';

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
  setShowNoteModal
}: any) {
  if (!selectedProperty) return null;
  return (
    ${sidebarCode}
  );
}
`;

    const outDir = path.join(process.cwd(), 'components/admin/properties');
    if (!fs.existsSync(outDir)) {
        fs.mkdirSync(outDir);
    }
    fs.writeFileSync(path.join(outDir, 'PropertySidebar.tsx'), finalSidebar.trim());
    console.log('Successfully created PropertySidebar.tsx');
} else {
    console.log('Sidebar or Modals start not found');
}
