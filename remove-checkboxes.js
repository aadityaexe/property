const fs = require('fs');
const path = require('path');
const dir = path.join(process.cwd(), 'components', 'admin');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  // For the header checkbox
  content = content.replace(/<TableHead[^>]*>\s*<Checkbox[^>]*toggleSelectAll[\s\S]*?<\/TableHead>/g, '');
  
  // For the body checkbox in the table row
  content = content.replace(/<TableCell[^>]*onClick={\(e\) => e\.stopPropagation\(\)}[^>]*>\s*<Checkbox[^>]*toggleSelect\([^)]+\)[\s\S]*?<\/TableCell>/g, '');
  
  // For the mobile view checkbox
  content = content.replace(/<div[^>]*onClick={\(e\) => e\.stopPropagation\(\)}[^>]*>\s*<Checkbox[^>]*toggleSelect\([^)]+\)[\s\S]*?<\/div>/g, '');
  
  // Remove selectedIds state (clean up some unused vars where possible, if easy - let's skip for now because we might break stuff if not careful, unused vars are just warnings in nextjs mostly)

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content);
    console.log('Modified', file);
  }
});
