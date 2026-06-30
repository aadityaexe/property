const fs = require('fs');
const file = 'components/admin/PropertiesTab.tsx';
let content = fs.readFileSync(file, 'utf8');

const missing = `export function PropertiesTab() {
  const [properties, setProperties] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all'); // This maps to tabs: all, active, pending, sold, suspended, draft
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);
  const [typeFilter, setTypeFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [stats, setStats] = useState<any>(null);
  
  const [showModal, setShowModal] = useState(false);
`;

content = content.replace('  const [editingProperty, setEditingProperty] = useState<any>(null);', missing + '  const [editingProperty, setEditingProperty] = useState<any>(null);');

if (!content.includes('useDebounce')) {
  content = content.replace("import { useEffect, useState, useCallback } from 'react';", "import { useEffect, useState, useCallback } from 'react';\nimport { useDebounce } from '@/hooks/use-debounce';");
}

fs.writeFileSync(file, content);
