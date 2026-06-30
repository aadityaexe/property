const fs = require('fs');
let content = fs.readFileSync('components/admin/PropertiesTab.tsx', 'utf8');

const typeClsRegex = /const typeCls = [\s\S]*?(?=const statCards =)/;

const fixedBlock = `const typeCls = (t: string) => {
    const m: Record<string, string> = {
      plot: 'bg-[#e6f4ea] text-[#1e8e3e]',
      apartment: 'bg-[#e8f0fe] text-[#1a73e8]',
      land: 'bg-[#f3e8fd] text-[#9333ea]',
      villa: 'bg-[#fef7e0] text-[#f29900]',
      commercial: 'bg-[#e8f0fe] text-[#1a73e8]',
    };
    return m[t] || 'bg-gray-100 text-gray-700';
  };

  // Stats Data
  const getTrendStr = (val: number | undefined) => {
    if (val === undefined) return '0% vs last month';
    return \`\${val >= 0 ? '+' : ''}\${val}% vs last month\`;
  };

  `;

content = content.replace(typeClsRegex, fixedBlock);
fs.writeFileSync('components/admin/PropertiesTab.tsx', content);
