const fs = require('fs');
const path = require('path');

const adminDir = path.join(__dirname, '../components/admin');
const userDir = path.join(__dirname, '../components/dashboard/user');
const teamDir = path.join(__dirname, '../components/team');

function processDir(directory) {
  if (!fs.existsSync(directory)) return;
  const files = fs.readdirSync(directory).filter(f => f.endsWith('.tsx'));
  
  for (const file of files) {
    const filePath = path.join(directory, file);
    let content = fs.readFileSync(filePath, 'utf8');
    let changed = false;

    // 1. Desktop Table Skeleton
    const tableRegex = /<TableRow>\s*<TableCell\s+colSpan={(\d+)}\s+className="h-32 text-center text-gray-500">\s*Loading[^<]*\s*<\/TableCell>\s*<\/TableRow>/g;
    if (tableRegex.test(content)) {
      content = content.replace(tableRegex, '<TableSkeleton columns={$1} />');
      changed = true;
    }

    // 2. Mobile Card Skeleton
    const mobileRegex = /<div\s+className="p-4 text-center text-gray-500">\s*Loading[^<]*\s*<\/div>/g;
    if (mobileRegex.test(content)) {
      content = content.replace(mobileRegex, '<CardSkeleton />');
      changed = true;
    }

    // 3. User Dashboard Specific simple loaders
    const userDashRegex = /<div\s+className="text-center py-8 text-gray-500">\s*Loading[^<]*\s*<\/div>/g;
    if (userDashRegex.test(content)) {
      content = content.replace(userDashRegex, '<CardSkeleton />');
      changed = true;
    }

    // 4. Import insertion
    if (changed) {
      if (!content.includes('TableSkeleton') && !content.includes('CardSkeleton')) {
        // Find last import
        const imports = content.match(/^import .*$/gm);
        if (imports) {
          const lastImport = imports[imports.length - 1];
          content = content.replace(lastImport, `${lastImport}\nimport { TableSkeleton, CardSkeleton } from '@/components/ui/skeleton-loaders';`);
        } else {
          content = `import { TableSkeleton, CardSkeleton } from '@/components/ui/skeleton-loaders';\n` + content;
        }
      } else if (content.includes('TableSkeleton') && !content.includes('import { TableSkeleton')) {
        const imports = content.match(/^import .*$/gm);
        if (imports) {
          const lastImport = imports[imports.length - 1];
          content = content.replace(lastImport, `${lastImport}\nimport { TableSkeleton, CardSkeleton } from '@/components/ui/skeleton-loaders';`);
        }
      }
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Updated ${file}`);
    }
  }
}

processDir(adminDir);
processDir(userDir);
processDir(teamDir);
