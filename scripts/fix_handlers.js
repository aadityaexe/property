const fs = require('fs');
let content = fs.readFileSync('components/admin/PropertiesTab.tsx', 'utf8');

const handlersCode = `  const handleAddNote = async () => {
    if (!noteContent || !selectedProperty) return;
    try {
      const res = await fetch(\`/api/v1/admin/properties/\${selectedProperty.id}/notes\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: noteContent })
      });
      if (res.ok) {
        toast.success('Note added successfully');
        setNoteContent('');
        setShowNoteModal(false);
        loadProperties(); // Refresh to get the new note
        // Wait a bit, then refresh selected property
        setTimeout(() => {
           // We re-select the property to update the sidebar
           setSelectedProperty(null);
           setTimeout(() => loadProperties(), 500);
        }, 500);
      } else {
        toast.error('Failed to add note');
      }
    } catch (err) {
      toast.error('Error adding note');
    }
  };

  const handleUploadDoc = async () => {
    if (!docFile || !docTitle || !selectedProperty) {
       toast.error('Document title and file are required');
       return;
    }
    try {
      const formData = new FormData();
      formData.append('title', docTitle);
      formData.append('file', docFile);
      
      const res = await fetch(\`/api/v1/admin/properties/\${selectedProperty.id}/documents\`, {
        method: 'POST',
        body: formData
      });
      
      if (res.ok) {
        toast.success('Document uploaded successfully');
        setShowDocModal(false);
        setDocFile(null);
        setDocTitle('');
        setSelectedProperty(null);
        loadProperties();
      } else {
        toast.error('Failed to upload document');
      }
    } catch (err) {
      toast.error('Error uploading document');
    }
  };

  const handleScheduleVisit = async () => {
    if (!visitDate || !visitTime || !selectedProperty) {
       toast.error('Date and time are required');
       return;
    }
    try {
      const res = await fetch(\`/api/v1/admin/properties/\${selectedProperty.id}/visits\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: visitDate, time: visitTime })
      });
      if (res.ok) {
        toast.success('Visit scheduled successfully');
        setShowVisitModal(false);
        setVisitDate('');
        setVisitTime('');
        setSelectedProperty(null);
        loadProperties();
      } else {
        toast.error('Failed to schedule visit');
      }
    } catch (err) {
      toast.error('Error scheduling visit');
    }
  };`;

content = content.replace(/const handleAddNote = [\s\S]*?(?=const exportCSV =)/, handlersCode + '\n\n  ');
fs.writeFileSync('components/admin/PropertiesTab.tsx', content);
