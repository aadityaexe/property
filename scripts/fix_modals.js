const fs = require('fs');
let content = fs.readFileSync('components/admin/properties-tab/PropertiesModals.tsx', 'utf8');

// The replacement deleted the doc modal, so let's put it back right above showVisitModal
const docModalCode = `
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
`;

content = content.replace('<Dialog open={showVisitModal}', docModalCode + '\n      <Dialog open={showVisitModal}');

// Update Visit Modal Inputs
content = content.replace(
  '<Input type="date" />',
  '<Input type="date" value={visitDate} onChange={(e) => setVisitDate(e.target.value)} />'
);
content = content.replace(
  '<Input type="time" />',
  '<Input type="time" value={visitTime} onChange={(e) => setVisitTime(e.target.value)} />'
);

fs.writeFileSync('components/admin/properties-tab/PropertiesModals.tsx', content);
