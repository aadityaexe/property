const fs = require('fs');
const path = require('path');

const srcFile = path.join(process.cwd(), 'components/admin/PropertiesTab.tsx');
const topFile = path.join(process.cwd(), 'scripts/PropertiesTabTop.tsx');

let content = fs.readFileSync(topFile, 'utf8');

// Add the imports for the new modular components
content = content.replace("import { TableSkeleton, CardSkeleton } from '@/components/ui/skeleton-loaders';",
`import { TableSkeleton, CardSkeleton } from '@/components/ui/skeleton-loaders';
import { PropertySidebar } from './properties-tab/PropertySidebar';
import { PropertiesModals } from './properties-tab/PropertiesModals';
import { PropertiesTable } from './properties-tab/PropertiesTable';
import { PropertiesTabHeader } from './properties-tab/PropertiesTabHeader';`);

// Define the new JSX return block
const newJSX = `  return (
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

fs.writeFileSync(srcFile, content + newJSX);
console.log('Successfully completed rewriting PropertiesTab.tsx!');
