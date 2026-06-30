const fs = require('fs');
const file = 'components/admin/UsersTab.tsx';
let content = fs.readFileSync(file, 'utf8');

if (!content.includes('useDebounce')) {
  content = content.replace(/(import .* from 'react';?)/, "$1\nimport { useDebounce } from '@/hooks/use-debounce';");
}

if (!content.includes('debouncedUserSearch')) {
  content = content.replace("const [userSearch, setUserSearch] = useState('');", "const [userSearch, setUserSearch] = useState('');\n  const debouncedUserSearch = useDebounce(userSearch, 500);");
  content = content.replace('[userPage, pageSize, userSearch, userRole, userStatus]', '[userPage, pageSize, debouncedUserSearch, userRole, userStatus]');
  content = content.replace("if (userSearch) p.set('search', userSearch)", "if (debouncedUserSearch) p.set('search', debouncedUserSearch)");
}

fs.writeFileSync(file, content);
