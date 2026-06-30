const fs = require('fs');
const path = require('path');

const files = [
  'AdminGovtRequestsTab.tsx',
  'AssignmentsTab.tsx',
  'AuditLogsTab.tsx',
  'BlogTab.tsx',
  'ContactsTab.tsx',
  'DocumentsTab.tsx',
  'GovtServiceRequestsTab.tsx',
  'GovtServicesTab.tsx',
  'HowItWorksTab.tsx',
  'LeadsTab.tsx',
  'PerformanceTab.tsx',
  'PermissionsTab.tsx',
  'PropertiesTab.tsx',
  'ServicesTab.tsx',
  'SurveysTab.tsx',
  'TestimonialsTab.tsx',
  'UsersTab.tsx'
];

files.forEach(filename => {
  const file = path.join('components/admin', filename);
  if (!fs.existsSync(file)) return;
  
  let content = fs.readFileSync(file, 'utf8');
  
  if (content.includes('const debouncedSearch')) {
    console.log(`Skipping ${filename}, already has debouncedSearch`);
    return;
  }
  
  if (!content.includes('const [search, setSearch] = useState')) {
    console.log(`Skipping ${filename}, no search state`);
    return;
  }

  console.log(`Processing ${filename}...`);

  // 1. Add import
  if (!content.includes('useDebounce')) {
    content = content.replace(/(import .* from 'react';?)/, "$1\nimport { useDebounce } from '@/hooks/use-debounce';");
  }

  // 2. Add debouncedSearch
  content = content.replace(/const \[search, setSearch\] = useState\((.*?)\);?/, "const [search, setSearch] = useState($1);\n  const debouncedSearch = useDebounce(search, 500);");

  // 3. Replace in dependency arrays (useEffect or useCallback)
  // Be careful not to replace `search` in the dependency if it's not a hook dependency array.
  // We can look for `],` or `])` at the end of hooks.
  content = content.replace(/\[(.*?\b)search(\b.*?)\]/g, (match, p1, p2) => {
    return `[${p1}debouncedSearch${p2}]`;
  });

  // 4. Replace search usages in URLSearchParams or query strings
  content = content.replace(/if\s*\(\s*search\s*\)/g, 'if (debouncedSearch)');
  content = content.replace(/p\.set\('search',\s*search\)/g, "p.set('search', debouncedSearch)");
  content = content.replace(/search=\$\{search\}/g, "search=${debouncedSearch}");
  content = content.replace(/search:\s*search/g, "search: debouncedSearch");
  
  // also watch out for `if (search) { ... p.set('search', search) }` which might not match precisely, but the above covers the common cases in this project.
  
  fs.writeFileSync(file, content);
});
