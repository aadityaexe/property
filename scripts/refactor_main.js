const fs = require('fs');
const path = require('path');

const srcFile = path.join(process.cwd(), 'components/admin/PropertiesTab.tsx');
const content = fs.readFileSync(srcFile, 'utf8');

const returnMatch = content.match(/return \([\s\S]*?<div className="flex h-full/);
const lastClosingBracket = content.lastIndexOf('  );\n}');

if (returnMatch && lastClosingBracket > -1) {
    const jsxStart = returnMatch.index;
    const beforeJSX = content.substring(0, jsxStart);

    let newBeforeJSX = beforeJSX;
    newBeforeJSX = newBeforeJSX.replace("import { TableSkeleton, CardSkeleton } from '@/components/ui/skeleton-loaders';",
    `import { TableSkeleton, CardSkeleton } from '@/components/ui/skeleton-loaders';
import { PropertySidebar } from './properties-tab/PropertySidebar';
import { PropertiesModals } from './properties-tab/PropertiesModals';
import { PropertiesTable } from './properties-tab/PropertiesTable';
import { PropertiesTabHeader } from './properties-tab/PropertiesTabHeader';`);
    
    const headerStart = content.indexOf('{/* ─── Top Header ─── */}');
    const tableStart = content.indexOf('{/* ─── Table Section ─── */}');
    
    if (headerStart > -1 && tableStart > -1) {
        const filtersEnd = content.indexOf('{/* Desktop Table */}');
        const headerCode = content.substring(headerStart, filtersEnd);
        
        const headerModule = `import React from 'react';
import { Plus, Download, List, Grid, Search, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function PropertiesTabHeader({
  setEditingProperty,
  setShowModal,
  statCards,
  status,
  setStatus,
  setPage,
  exportCSV,
  search,
  setSearch,
  typeFilter,
  setTypeFilter,
  locationFilter,
  setLocationFilter,
  statusLabel
}: any) {
  return (
    <>
      ${headerCode}
    </>
  );
}
`;
        fs.writeFileSync(path.join(process.cwd(), 'components/admin/properties-tab/PropertiesTabHeader.tsx'), headerModule);
        console.log('Created PropertiesTabHeader.tsx');
    }

    const newJSX = `return (
    <div className="flex h-full w-full max-w-full flex-col gap-6 p-1 pb-10 min-w-0 ">
      
      <PropertiesTabHeader 
        setEditingProperty={setEditingProperty}
        setShowModal={setShowModal}
        statCards={statCards}
        status={status}
        setStatus={setStatus}
        setPage={setPage}
        exportCSV={exportCSV}
        search={search}
        setSearch={setSearch}
        typeFilter={typeFilter}
        setTypeFilter={setTypeFilter}
        locationFilter={locationFilter}
        setLocationFilter={setLocationFilter}
        statusLabel={statusLabel}
      />

      <div className="flex flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden relative min-w-0 max-w-full">
        
        <div className={\`flex flex-col flex-1 min-w-0 transition-all duration-300 \${selectedProperty ? 'lg:mr-[340px]' : ''}\`}>
          <PropertiesTable 
            properties={properties}
            loading={loading}
            page={page}
            setPage={setPage}
            pageSize={pageSize}
            setPageSize={setPageSize}
            total={total}
            selectedIds={selectedIds}
            selectedProperty={selectedProperty}
            setSelectedProperty={setSelectedProperty}
            setEditingProperty={setEditingProperty}
            setShowModal={setShowModal}
            handleStatusChange={handleStatusChange}
            handleDelete={handleDelete}
            formatINR={formatINR}
            statusCls={statusCls}
            statusLabel={statusLabel}
            typeCls={typeCls}
          />
        </div>

        <PropertySidebar 
          selectedProperty={selectedProperty}
          setSelectedProperty={setSelectedProperty}
          statusLabel={statusLabel}
          statusCls={statusCls}
          formatINR={formatINR}
          setEditingProperty={setEditingProperty}
          setShowModal={setShowModal}
          handleStatusChange={handleStatusChange}
          handleDelete={handleDelete}
          setShowVisitModal={setShowVisitModal}
          setShowDocModal={setShowDocModal}
          setShowNoteModal={setShowNoteModal}
        />
      </div>
      
      <PropertiesModals 
        showModal={showModal}
        setShowModal={setShowModal}
        editingProperty={editingProperty}
        selectedProperty={selectedProperty}
        setSelectedProperty={setSelectedProperty}
        loadProperties={loadProperties}
        showNoteModal={showNoteModal}
        setShowNoteModal={setShowNoteModal}
        noteContent={noteContent}
        setNoteContent={setNoteContent}
        handleAddNote={handleAddNote}
        showDocModal={showDocModal}
        setShowDocModal={setShowDocModal}
        setDocFile={setDocFile}
        handleUploadDoc={handleUploadDoc}
        showVisitModal={showVisitModal}
        setShowVisitModal={setShowVisitModal}
        handleScheduleVisit={handleScheduleVisit}
      />
    </div>
  );
}`;

    const finalContent = newBeforeJSX + newJSX + '\n}\n';
    fs.writeFileSync(srcFile, finalContent);
    console.log('Successfully rewrote PropertiesTab.tsx');
} else {
    console.log('Could not find JSX boundaries');
}
