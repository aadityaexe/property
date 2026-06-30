const fs = require('fs');
const path = require('path');

const srcFile = path.join(process.cwd(), 'components/admin/PropertiesTab.tsx');
const content = fs.readFileSync(srcFile, 'utf8');

const outDir = path.join(process.cwd(), 'components/admin/properties-tab');
if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir);
}

// 1. Extract Sidebar
const sidebarMatch = content.match(/\{\/\* ─── Right Sidebar: Property Overview ─── \*\/\}([\s\S]*?)<\/div>\s*<\/div>\s*<PropertyFormModal/);
if (sidebarMatch) {
    const sidebarCode = sidebarMatch[1] + '</div>\n</div>';
    const sidebarModule = `import React from 'react';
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
  setShowNoteModal
}: any) {
  const router = useRouter();
  
  if (!selectedProperty) {
    return (
      <div className="absolute right-0 top-0 bottom-0 w-full sm:w-[340px] bg-white border-l border-gray-100 transition-transform duration-300 transform translate-x-full flex flex-col z-10"></div>
    );
  }
  
  return (
    ${sidebarCode}
  );
}
`;
    fs.writeFileSync(path.join(outDir, 'PropertySidebar.tsx'), sidebarModule);
    console.log('Created PropertySidebar.tsx');
} else {
    console.log('Sidebar not matched');
}

// 2. Extract Modals
const modalsMatch = content.match(/<PropertyFormModal[\s\S]*?<\/Dialog>\s*<\/div>\s*\);\s*\}/);
if (modalsMatch) {
    const modalsCode = modalsMatch[0].replace(/<\/div>\s*\);\s*\}/, '');
    const modalsModule = `import React from 'react';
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
  handleScheduleVisit
}: any) {
  return (
    <>
      ${modalsCode}
    </>
  );
}
`;
    fs.writeFileSync(path.join(outDir, 'PropertiesModals.tsx'), modalsModule);
    console.log('Created PropertiesModals.tsx');
} else {
    console.log('Modals not matched');
}

// 3. Extract Desktop Table & Mobile View & Pagination
const tableMatch = content.match(/\{\/\* Desktop Table \*\/\}([\s\S]*?)\{\/\* ─── Right Sidebar:/);
if (tableMatch) {
    const tableCode = tableMatch[1].trim();
    const tableModule = `import React from 'react';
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
  typeCls
}: any) {
  const router = useRouter();

  return (
    <>
      {/* Desktop Table */}
      ${tableCode}
    </>
  );
}
`;
    fs.writeFileSync(path.join(outDir, 'PropertiesTable.tsx'), tableModule);
    console.log('Created PropertiesTable.tsx');
} else {
    console.log('Table not matched');
}

console.log('Done refactoring steps');
